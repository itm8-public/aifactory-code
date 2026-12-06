#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { findRisk } from '../../lib/command-guard.mjs';
import { decision, runGuard } from '../../lib/hook.mjs';

const SHELL_TOOLS = { Bash: 'bash', PowerShell: 'powershell' };

function currentBranch(cwd) {
  try {
    return execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], {
      cwd,
      encoding: 'utf8',
      timeout: 2000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

const MESSAGE = {
  deny: (r) =>
    r.instead
      ? `Blocked: ${r.what}. ${r.why} ${r.instead}`
      : `Blocked: ${r.what}. ${r.why} If it is really needed, a person can run it themselves in their own terminal. Do not try it another way.`,
  ask: (r) =>
    `Needs a person to confirm: ${r.what}. ${r.why} It does not run without that confirmation; a person can also run it themselves in their own terminal.`,
};

function decide(input) {
  const shell = SHELL_TOOLS[input?.tool_name];
  const command = input?.tool_input?.command;
  if (!shell || typeof command !== 'string') return null;
  const cwd = typeof input.cwd === 'string' ? input.cwd : undefined;
  const risk = findRisk(command, {
    shell,
    cwd,
    project: process.env.CLAUDE_PROJECT_DIR || cwd,
    home: homedir(),
    branch: () => currentBranch(cwd),
  });
  return risk ? decision(risk.tier, 'command guard', MESSAGE[risk.tier](risk)) : null;
}

runGuard('AIFACTORY_COMMAND_GUARD', decide);
