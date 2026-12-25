const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const directory = __dirname;
const html = fs.readFileSync(path.join(directory, 'Install-Casebook.html'), 'utf8');
assert.equal(html,fs.readFileSync(path.join(directory,'docs','index.html'),'utf8'));
const source = html.match(/<script>([\s\S]+)<\/script>/)[1];
assert.ok(source.includes(fs.readFileSync(path.join(directory,'check.js'), 'utf8')));
assert.ok(source.includes(JSON.stringify(JSON.parse(fs.readFileSync(path.join(directory, 'cases.json'),'utf8')))));
assert.ok(!/fetch\(|XMLHttpRequest|innerHTML|<iframe|localStorage|eval\(|FileReader|\.arrayBuffer\(/.test(html));
assert.ok(source.includes(JSON.stringify(require('./replays.json'))));
function element(){
  return {textContent:'',children:[],dataset:{},attrs:{},events:{},classList:{
    toggle(){},remove(){},add(){}},
    setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f},focus(){},
    append(n){this.children.push(n)},replaceChildren(...items){this.children=items},
    get firstElementChild(){return this.children[0]}
  }
}
const nodes={};
for(const [,id] of html.matchAll(/\bid="([^"]*)"/g)){assert.ok(!nodes[id]); nodes[id]=element()}
const document={createElement:element,createTextNode:t=>({textContent:t}),getElementById(id){assert.ok(nodes[id],id);return nodes[id]}};
vm.runInNewContext(source,{document},{timeout:1000});
const n=nodes;
const cases = JSON.parse(fs.readFileSync(path.join(directory,'cases.json'),'utf8'));
assert.equal(n.progress.textContent,'0 of 3 cases solved');
assert.equal(n.custom.hidden,false);
assert.equal(n.verdict.textContent,'Filename missing');
assert.equal(n.repair.hidden,false);
n.repair.onclick();
assert.equal(n.verdict.textContent,'Filename matches');
assert.equal(n.repair.hidden,true);
n.start.onclick();
assert.equal(n.url.value,'');
assert.equal(n.files.value,'');
assert.equal(n.complete.checked,false);
n.load.onclick();
n.url.events.input();
assert.equal(n.complete.checked,false);
assert.equal(n.repair.hidden,true);
n.playTab.onclick();
for(const [i, correct] of [1,2,0].entries()){
  assert.equal(n.source.href,cases[i].source);
  assert.equal(n.choices.children.length,3);
  assert.equal(n.next.hidden,true);
  n.choices.children[(correct+1)%3].onclick();
  assert.equal(n.feedback.firstElementChild.textContent,'Try another file');
  n.choices.children[correct].onclick();
  assert.equal(n.progress.textContent,(i+1)+' of 3 cases solved');
  assert.equal(n.next.hidden,false);
  assert.ok(cases[i].control.input.link.endsWith('/'+n.requested.textContent));
  n.next.onclick();
}
assert.equal(n.progress.textContent,'0 of 3 cases solved');
n.counter.children[2].onclick(); n.try.onclick();
assert.ok(n.play.hidden && !n.custom.hidden);
assert.equal(n.verdict.textContent,'Filename missing');
n.reset.onclick(); n.load.onclick();
assert.equal(n.repo.value,'example/bloom');
n.complete.checked=false; n.complete.events.input(); assert.equal(n.namePanel.hidden,true);
n.run.onclick(); assert.equal(n.verdict.textContent,'Unknown');
const labels={mismatch:'Filename missing',match:'Filename matches',unknown:'Unknown',fragile:'Matches, but may change'};
for (const pair of cases) for(const {input,expected} of [pair.control,pair.example]){
  n.repo.value=input.repo;n.url.value=input.link;n.files.value=input.files.join('\n');n.complete.checked=input.complete;
  n.run.onclick();assert.equal(n.verdict.textContent,labels[expected],pair.id);
}
n.replayTab.onclick();
assert.ok(n.play.hidden && !n.replay.hidden && n.custom.hidden);
assert.equal(n.leftBlock.dataset.state,'mismatch');
assert.equal(n.rightBlock.dataset.state,'match');
assert.equal(n.versions.children.length,2);
n.versions.children[1].onclick();
assert.equal(n.leftBlock.dataset.state,'match');
assert.equal(n.rightBlock.dataset.state,'mismatch');
assert.match(n.evidence.href,/0\.10\.4$/);
n.otherReplay.onclick();
assert.equal(n.leftBlock.dataset.state,'mismatch');
assert.equal(n.rightBlock.dataset.state,'fragile');
assert.ok(n.versions.hidden);
n.otherReplay.onclick();
assert.equal(n.versions.hidden,false);
assert.equal(n.replayTitle.textContent,'Hiddify for Linux');
assert.equal(n.leftBlock.dataset.state,'mismatch');
n.versions.children[1].onclick();
assert.equal(n.leftBlock.dataset.state,'match');
n.otherReplay.onclick();
assert.equal(n.replayTitle.textContent,'Neovim for Linux');
n.checkTab.onclick();
n.load.onclick();
assert.equal(n.complete.checked,true);
n.picker.files=[{name:'bloom-0.1.0.tgz'},{name:'notes.txt'}];
n.picker.events.change();
assert.equal(n.files.value,'bloom-0.1.0.tgz\nnotes.txt');
assert.equal(n.complete.checked,false);
n.run.onclick();assert.equal(n.verdict.textContent,'Unknown');
n.complete.checked=true;
n.run.onclick();assert.equal(n.verdict.textContent,'Matches, but may change');
n.files.events.input();assert.equal(n.complete.checked,false);
assert.equal(n.verdict.textContent,'Ready to compare');
n.picker.files=[{name:'two\nnames'}];
n.picker.events.change();
assert.equal(n.files.value,'');
n.playTab.onclick();assert.equal(n.play.hidden,false);
console.log('Demo logic passed for puzzles, release changes, file selection, form reset and all input cases.');
