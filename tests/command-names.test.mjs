import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { PLUGIN_ROOT } from './helpers.mjs';

// Claude Code has a built-in /ship, so the plugin's command is /aifactory-code:submit. The old
// pointer command was removed in 0.11.0; only the changelogs name the old command.
const OLD = 'aifactory-code:ship';
const NEW = 'aifactory-code:submit';

const text = (rel) => readFileSync(join(PLUGIN_ROOT, ...rel.split('/')), 'utf8').replace(/\r\n/g, '\n');

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// The `/` menu shows the commands a person types. Skills are knowledge Claude uses on its own, so
// they stay out of the menu. security-audit is shipped unchanged under its pin, so it stays visible.
describe('slash menu', () => {
  const fm = (rel) => /^---\n([\s\S]*?)\n---\n/.exec(text(rel))?.[1] ?? '';
  const skills = readdirSync(join(PLUGIN_ROOT, 'skills'));

  it('every skill except the unchanged vendored one is hidden from the / menu', () => {
    for (const dir of skills) {
      const hidden = /^user-invocable: false$/m.test(fm(`skills/${dir}/SKILL.md`));
      assert.equal(hidden, dir !== 'security-audit', `skills/${dir}/SKILL.md`);
    }
  });

  it('no skill is switched off for Claude', () => {
    for (const dir of skills) {
      assert.doesNotMatch(fm(`skills/${dir}/SKILL.md`), /^disable-model-invocation: true$/m, `skills/${dir}`);
    }
  });

  it('every command stays typeable', () => {
    for (const file of readdirSync(join(PLUGIN_ROOT, 'commands'))) {
      assert.doesNotMatch(fm(`commands/${file}`), /^user-invocable: false$/m, `commands/${file}`);
    }
  });
});

describe('submit command (was ship)', () => {
  it('submit is the working command and still never merges or deploys', () => {
    const body = text('commands/submit.md');
    assert.match(body, /gh pr create/);
    assert.match(body, /build-check\.mjs/);
    assert.match(body, /Never merge, approve, deploy/);
  });

  it('there is no ship command any more', () => {
    assert.ok(!readdirSync(join(PLUGIN_ROOT, 'commands')).includes('ship.md'));
  });

  it('the docs that send people to open a pull request name submit', () => {
    for (const rel of ['commands/gate.md', 'skills/aifactory-code/SKILL.md', 'README.md']) {
      assert.ok(text(rel).includes(NEW), `${rel} names ${NEW}`);
    }
  });

  it('nothing else names the old command', () => {
    const roots = ['commands', 'skills', 'templates', 'presets', 'scripts', 'hooks', 'lib'];
    const files = [...roots.flatMap((dir) => walk(join(PLUGIN_ROOT, dir))), join(PLUGIN_ROOT, 'AGENTS.md'), join(PLUGIN_ROOT, 'README.md')];
    const stale = files
      .map((file) => relative(PLUGIN_ROOT, file).split(sep).join('/'))
      .filter((rel) => readFileSync(join(PLUGIN_ROOT, ...rel.split('/')), 'utf8').includes(OLD));
    assert.deepEqual(stale, []);
  });
});
