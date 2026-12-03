// The CLI end to end: exit codes and error paths, not its exact output.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../reachline.ts', import.meta.url));
const EXAMPLE = fileURLToPath(new URL('../examples/model.yml', import.meta.url));

function run(...args: string[]) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

function ok(...args: string[]) {
  const r = run('--model', EXAMPLE, ...args);
  assert.equal(r.code, 0, r.err);
  assert.ok(r.out.length > 0);
  return r.out;
}

function fails(args: string[], message: RegExp) {
  const r = run(...args);
  assert.equal(r.code, 1);
  assert.equal(r.out, '');
  assert.match(r.err, message);
}

test('every form runs on the example', () => {
  ok();
  ok('house_fire');
  ok('thief_carried', 'mail');
  ok('nas_dies', 'documents'); // a thing the scenario can't reach
  ok('--todo');
  ok('--plan', 'spare_key', '--plan', 'backup');
  ok('--plan', 'spare_key', 'keys_lost');
});

test('a plan shows only what it changes', () => {
  const out = ok('--plan', 'spare_key', 'house_fire');
  assert.match(out, /→/);
});

test('errors exit 1 with a message and no output', () => {
  const m = ['--model', EXAMPLE];
  fails([...m, 'no_such_scenario'], /no_such_scenario/);
  fails([...m, 'house_fire', 'no_such_thing'], /no_such_thing/);
  fails([...m, '--plan', 'no_such_plan'], /no_such_plan/);
  fails([...m, '--plan'], /--plan needs a value/);
  fails(['--model', 'no_such_model.yml'], /no such file/);
});

test('the docs and the skill come with it, and check says a model has no errors', () => {
  for (const args of [['help'], ['docs'], ['docs', 'concepts'], ['check', EXAMPLE]]) {
    const r = run(...args);
    assert.equal(r.code, 0, r.err);
    assert.ok(r.out.length > 0);
  }
  assert.match(run('skill').out, /^---\nname: reachline\n/);
  fails(['docs', 'nothing'], /concepts/);
});

test('the docs print without the site-only syntax', () => {
  for (const topic of ['concepts', 'modelling', 'reference']) {
    const out = run('docs', topic).out;
    assert.doesNotMatch(out, /data-preview|\{#|^!!!/m, topic);
    assert.match(out, /\{kind: /, topic);
  }
});

test('a command goes first, so a scenario named like one needs --', () => {
  fails(['--model', EXAMPLE, 'check'], /--/);
});

test('a broken model exits 1 and says where', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reach-'));
  const write = (name: string, text: string) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };
  fails(['--model', write('syntax.yml', 'devices: [unclosed\n')], /syntax\.yml/);
  fails(['--model', write('list.yml', '- a\n')], /list\.yml: expected a mapping/);
  fails(['--model', write('version.yml', 'version: 2\n')], /version 2/);
  fails(['--model', write('refs.yml', 'things: {a: {kind: device, in: [nowhere]}}\n')], /nowhere/);
  fails(['--model', write('baseline.yml', 'scenarios: {baseline: {kind: lockout}}\n')], /baseline.*built in/);
  fails(['--model', write('cond.yml', 'things: {a: {kind: device, access: a and b or c}}\n')], /bracket/);
  fails(['--model', write('sections.yml', 'devices: {a: {}}\n')], /devices/);

  const broken = run('check', write('check.yml', 'things: {a: {kind: device, in: [nowhere]}}\n'));
  assert.equal(broken.code, 1);
  assert.match(broken.out, /nowhere/);
});
