'use strict';
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const check = require('./check');
const pairs = require('./cases.json');
const seen = new Set();
const totals = {match: 0, mismatch: 0, fragile: 0, unknown: 0};
for (const pair of pairs) {
  assert.ok(pair.id && !seen.has(pair.id));
  seen.add(pair.id);
  assert.ok(['match','fragile'].includes(pair.control.expected));
  assert.notEqual(pair.example.expected, pair.control.expected);
  for (const {input, expected} of [pair.example, pair.control]) {
    const result = check(input);
    assert.equal(result.verdict, expected, pair.id);
    const cli = spawnSync(process.execPath, [path.join(__dirname, 'cli.js'), '-'], {
      input: JSON.stringify(input), encoding: 'utf8'
    });
    assert.equal(cli.status, {match: 0, fragile: 0, mismatch: 1, unknown: 2}[expected], cli.stderr);
    assert.deepEqual(JSON.parse(cli.stdout), result);
    totals[expected]++;
  }
}
const good = pairs[0].control.input;
for (const bad of [null, [], {}, 1, {link:null}, {...good, files:[]}, {...good, complete:'true'},
  {...good,files:['folder/tool.zip']}, {...good,files:['a','...']}, {...good, files:[null]},
  {...good,link:good.link + '-...-amd64'}, {...good,files:['tool-\u2026-amd64.zip']},
  {...good,link:good.link.replace('github.com','github.com.example.org')}]) {
  assert.equal(check(bad).verdict, 'unknown');
}
assert.equal(check(require('./example.json')).verdict,'mismatch');
console.log(pairs.length + ' pairs passed for the reference checker and CLI.', totals);
require('./replay');
require('./test-demo');
