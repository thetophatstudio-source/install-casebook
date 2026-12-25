#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const check = require('./check');
const examples = require('./replays.json');

let count = 0;
for (const {repo, scope, links, versions} of examples) {
  console.log('\n' + repo + ' — ' + scope);
  for (const {tag, files, verdicts} of versions) {
    assert.equal(files.length, new Set(files).size);
    assert.equal(links.length, verdicts.length);
    links.forEach((link,i) => {
      // The complete inventory here is the named historical list only.
      const input = {link, repo, files, complete: true};
      const {verdict, name} = check(input);
      console.log('  ' + tag + '  ' + verdict.padEnd(9) + '  ' + name);
      assert.equal(verdict, verdicts[i], tag + '  ' + name);
      assert.equal(check({...input, complete:false}).verdict, 'unknown');
      count++;
    });
  }
}
console.log('\n' + count + ' comparisons passed. These are offline historical examples.');
