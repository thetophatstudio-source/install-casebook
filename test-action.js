'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const pairs = require('./cases.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casebook-'));
const workspace = path.join(tmp, 'workspace');
const output = path.join(tmp, 'output');
const dist = path.join(workspace, 'build', 'dist');
const base = {
  GITHUB_WORKSPACE: workspace, GITHUB_OUTPUT: output, GITHUB_REPOSITORY: 'example/widget',
  INPUT_LINK: 'https://github.com/example/widget/releases/latest/download/widget.zip',
  INPUT_COMPLETE: 'true', INPUT_REPO: '', INPUT_FILES: '', INPUT_DIRECTORY: '',
  'INPUT_FAIL-ON-UNKNOWN': 'false'
};
let count = 0;

function run(overrides, expected) {
  const env = {...process.env, ...base, ...overrides};
  fs.writeFileSync(output, '');
  const result = spawnSync(process.execPath, [path.join(__dirname, 'action.js')], {env, encoding: 'utf8'});
  const fails = expected === 'mismatch' || (expected === 'unknown' && env['INPUT_FAIL-ON-UNKNOWN'] === 'true');
  assert.equal(result.status, fails ? 1 : 0, result.stderr || result.stdout);
  assert.equal(fs.readFileSync(output, 'utf8'), 'verdict=' + expected + '\n');
  const prefix = fails ? '::error::' : expected === 'match' ? '' : '::warning::';
  assert.ok(result.stdout.startsWith(prefix + 'Install Casebook (' + expected + ')'), result.stdout);
  assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE_MARKER|https:\/\/github\.com\//);
  count++;
}

try {
  for (const pair of pairs) {
    for (const {input, expected} of [pair.example, pair.control]) {
      run({INPUT_REPO: input.repo, INPUT_LINK: input.link, INPUT_FILES: input.files.join('\n'),
        INPUT_COMPLETE: String(input.complete)}, expected);
    }
  }
  const folder = {INPUT_DIRECTORY: 'build/dist'};
  const strict = {'INPUT_FAIL-ON-UNKNOWN': 'true'};
  const files = {INPUT_FILES: 'widget.zip\r\nnotes.txt\r\n'};
  run(files, 'match');
  run({}, 'unknown');
  run({...files, ...folder}, 'unknown');
  run({...files, INPUT_COMPLETE: ''}, 'unknown');
  run({...files, INPUT_COMPLETE: 'false', ...strict}, 'unknown');
  run({...files, INPUT_LINK: ''}, 'unknown');
  run({INPUT_FILES: 'widget.zip\n\nother.zip'}, 'unknown');
  run({INPUT_FILES: ' \n'}, 'unknown');
  run({INPUT_FILES: 'PRIVATE_MARKER', INPUT_LINK: base.INPUT_LINK + '?token=PRIVATE_MARKER'}, 'mismatch');
  run({...folder, ...strict}, 'unknown');
  fs.mkdirSync(dist, {recursive: true});
  run(folder, 'unknown');
  fs.writeFileSync(path.join(dist, 'widget.zip'), '');
  run(folder, 'match');
  run({...folder, INPUT_LINK: base.INPUT_LINK + '.sha256'}, 'mismatch');
  run({INPUT_DIRECTORY: dist}, 'unknown');
  run({INPUT_DIRECTORY: '../PRIVATE_MARKER'}, 'unknown');
  run({INPUT_DIRECTORY: 'build'}, 'unknown');
  run({INPUT_DIRECTORY: 'build/dist/widget.zip'}, 'unknown');
  run({INPUT_DIRECTORY: 'build/../build/dist'}, 'unknown');
  run({INPUT_DIRECTORY: 'missing-PRIVATE_MARKER'}, 'unknown');
  const link = path.join(workspace, 'alias');
  try {
    fs.symlinkSync(path.dirname(dist), link, process.platform === 'win32' ? 'junction' : 'dir');
    run({INPUT_DIRECTORY: 'alias/dist'}, 'unknown');
    fs.symlinkSync(path.dirname(dist), path.join(dist, 'alias'), process.platform === 'win32' ? 'junction' : 'dir');
    run(folder, 'unknown');
  } catch (error) {
    if (!['EPERM', 'EACCES', 'ENOSYS', 'ENOTSUP'].includes(error.code)) throw error;
    console.log('Skipped unsupported link creation on this filesystem.');
  }
  console.log(count + ' action checks passed, including ' + pairs.length * 2 + ' shared cases.');
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
