#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { DIRECT_AI, OTHER_IAC, STORED_CREDENTIAL, findUnsafeCode } from '../../lib/code-guard.mjs';

const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|py)$/;

const denial = (reason) =>
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `[aifactory-code code guard] ${reason} Fix the cause; never work around the guard. If you are sure it is wrong, say so to the person.`,
    },
  });

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

function contentOf(input) {
  const t = input.tool_input ?? {};
  if (typeof t.content === 'string') return [t.content];
  if (typeof t.new_string === 'string') return [t.new_string];
  if (Array.isArray(t.edits)) return t.edits.map((e) => e?.new_string).filter((s) => typeof s === 'string');
  return [];
}

export function projectRoot(file) {
  let dir = dirname(file);
  for (;;) {
    if (existsSync(join(dir, '.aifactory', 'build-profile.json')) || existsSync(join(dir, '.aifactory', 'replatform-plan.json'))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function decide(input) {
  if (!['Write', 'Edit', 'MultiEdit'].includes(input?.tool_name)) return null;
  const raw = String(input.tool_input?.file_path ?? '');
  if (!raw) return null;
  const file = isAbsolute(raw) ? raw : resolve(input.cwd ?? process.cwd(), raw);
  const root = projectRoot(file);
  if (!root) return null;
  const rel = relative(root, file).replace(/\\/g, '/');

  if (OTHER_IAC.test(rel)) {
    return denial(`Blocked: ${rel} (AF-09). Infrastructure is Bicep in infra/, deployed by one workflow that signs in with OIDC; no Terraform or azd.`);
  }
  for (const text of contentOf(input)) {
    const lines = text.split('\n');
    if (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(rel)) {
      const i = lines.findIndex((l) => STORED_CREDENTIAL.test(l));
      if (i >= 0) return denial(`Blocked: a stored Azure credential in ${rel} (line ${i + 1} of the new text, AF-09). Sign in with azure/login and OIDC: client-id, tenant-id and subscription-id from variables, and permissions id-token: write.`);
    }
    if (CODE.test(rel) || /(^|\/)\.env\.example$/.test(rel)) {
      const i = lines.findIndex((l) => DIRECT_AI.test(l));
      if (i >= 0) return denial(`Blocked: a direct AI provider in ${rel} (line ${i + 1} of the new text, AF-19). Call Azure AI Foundry with the managed identity, through the one AI module.`);
    }
    const hit = findUnsafeCode(rel, text);
    if (hit) return denial(`Blocked: ${hit.what} in ${rel} (line ${hit.line} of the new text, AF-31 ${hit.id}). ${hit.fix}`);
  }
  return null;
}

async function main() {
  if ((process.env.AIFACTORY_CODE_GUARD ?? '').toLowerCase() === 'off') return;
  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    return;
  }
  const out = decide(input);
  if (out) process.stdout.write(out);
}

main().catch(() => {});
