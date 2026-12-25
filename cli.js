#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const check = require('./check');
try {
  const args = process.argv.slice(2);
  if (args.length !== 1) throw Error('Usage: node cli.js input.json  (use - for standard input)');
  const source = fs.readFileSync(args[0] === '-' ? 0 : args[0], 'utf8').replace(/^\uFEFF/, '');
  const result = check(JSON.parse(source));
  console.log(JSON.stringify(result));
  process.exitCode = {match: 0, fragile: 0, mismatch: 1, unknown: 2}[result.verdict];
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
