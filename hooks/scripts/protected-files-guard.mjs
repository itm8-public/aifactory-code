#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename, dirname, isAbsolute, resolve } from 'node:path';
import { decision, runGuard } from '../../lib/hook.mjs';
import { protectedKind } from '../../lib/protected-files.mjs';

function trackedPath(file) {
  if (!existsSync(file)) return null;
  try {
    const out = execFileSync('git', ['ls-files', '--full-name', '-z', '--error-unmatch', '--', basename(file)], {
      cwd: dirname(file),
      encoding: 'utf8',
      timeout: 3000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.split('\0')[0] || null;
  } catch {
    return null;
  }
}

function decide(input) {
  if (!['Write', 'Edit', 'MultiEdit'].includes(input?.tool_name)) return null;
  const raw = String(input.tool_input?.file_path ?? '');
  if (!raw) return null;
  const file = isAbsolute(raw) ? raw : resolve(input.cwd ?? process.cwd(), raw);
  if (!protectedKind(file)) return null;
  const tracked = trackedPath(file);
  const what = tracked && protectedKind(tracked);
  if (!what) return null;
  return decision(
    'ask',
    'protected files guard',
    `${tracked} is ${what} that is already in the repository. A change here changes what runs for everyone, so a person confirms it.`,
  );
}

runGuard('AIFACTORY_PROTECTED_FILES_GUARD', decide);
