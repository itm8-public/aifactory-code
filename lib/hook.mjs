export const decision = (permissionDecision, guard, reason) =>
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision,
      permissionDecisionReason: `[aifactory-code ${guard}] ${reason}`,
    },
  });

export async function runGuard(offSwitch, decide) {
  try {
    if ((process.env[offSwitch] ?? '').toLowerCase() === 'off') return;
    let data = '';
    for await (const chunk of process.stdin) data += chunk;
    const out = decide(JSON.parse(data));
    if (out) process.stdout.write(out);
  } catch {
    // fail open
  }
}
