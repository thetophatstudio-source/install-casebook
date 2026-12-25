'use strict';

const fs = require('node:fs');
const path = require('node:path');
const check = require('./check');
const env = process.env;
const unknown = reason => ({verdict: 'unknown', reason});

// Inspect directory entries only. Never follow links or open release files.
function filenames(directory) {
  if (!env.GITHUB_WORKSPACE || path.win32.isAbsolute(directory) || directory.includes(':')) return null;
  const root = fs.realpathSync(env.GITHUB_WORKSPACE);
  let folder = root;
  for (const part of directory.split(/[\\/]/)) {
    if (!part || part === '.') continue;
    if (part === '..') return null;
    folder = path.join(folder, part);
    if (!fs.lstatSync(folder).isDirectory()) return null;
  }
  const relative = path.relative(root, fs.realpathSync(folder));
  if (path.isAbsolute(relative) || relative.split(path.sep)[0] === '..') return null;
  const entries = fs.readdirSync(folder, {withFileTypes: true});
  return entries.every(entry => entry.isFile()) ? entries.map(entry => entry.name) : null;
}

function evaluate() {
  const {INPUT_DIRECTORY: directory, INPUT_FILES: list} = env;
  if (Boolean(directory) === Boolean(list)) return unknown('Supply exactly one of directory or files.');
  if (env.INPUT_COMPLETE !== 'true') return unknown('Confirm the full list of published names with complete set to true.');
  let files;
  if (directory) {
    try { files = filenames(directory); }
    catch { return unknown('Cannot read the release directory in the workspace.'); }
    if (!files) return unknown('Use a flat workspace directory containing only regular files, without symlinks.');
  } else {
    files = list.replace(/\r?\n$/, '').split(/\r?\n/);
  }
  return check({repo: env.INPUT_REPO || env.GITHUB_REPOSITORY, link: env.INPUT_LINK, files, complete: true});
}

const {verdict, reason} = evaluate();
const failed = verdict === 'mismatch' || (verdict === 'unknown' && env['INPUT_FAIL-ON-UNKNOWN'] === 'true');
// Only fixed verdicts and checker messages go into the runner log.
const annotation = failed ? '::error::' : verdict === 'match' ? '' : '::warning::';
console.log(annotation + 'Install Casebook (' + verdict + ') ' + reason);
if (failed) process.exitCode = 1;
if (env.GITHUB_OUTPUT) {
  try { fs.appendFileSync(env.GITHUB_OUTPUT, 'verdict=' + verdict + '\n'); }
  catch {
    console.log('::error::Install Casebook could not write the verdict output.');
    process.exitCode = 1;
  }
}
