'use strict';
const {readFileSync,writeFileSync,mkdirSync} = require('node:fs');
const path = require('node:path');
const read = file => readFileSync(path.join(__dirname, file), 'utf8');
const template = read('demo.template.html');
const data = JSON.stringify(JSON.parse(read('cases.json'))).replace(/</g, '\\u003c');
const history = JSON.stringify(JSON.parse(read('replays.json'))).replace(/</g, '\\u003c');
const page = template.replace('/*CHECKER*/', () => read('check.js'))
                     .replace('/*REPLAYS*/', () => history)
                     .replace('/*PAIRS*/', () => data);
writeFileSync(path.join(__dirname, 'Install-Casebook.html'), page);
mkdirSync(path.join(__dirname, 'docs'), {recursive:true});
writeFileSync(path.join(__dirname, 'docs', 'index.html'), page);
