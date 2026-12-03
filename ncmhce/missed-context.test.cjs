const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const cases=html.slice(html.indexOf('const cases=['),html.indexOf('Q.push('));
const helpers=html.slice(html.indexOf('function missedCaseContext('),html.indexOf('function renderMissed('));
const ctx=vm.createContext({});
vm.runInContext(cases+helpers,ctx);
const run=code=>vm.runInContext(code,ctx);
test('all 25 case questions show exactly the stages available at that question',()=>{
 assert.equal(run('cases.flatMap(c=>c.parts.flatMap(p=>p.qs)).length'),25);
 assert.equal(run('cases.every(c=>c.parts.every((p,i)=>p.qs.every(id=>{const x=missedCaseContext(id);return x.title===c.title && x.parts.length===i+1 && x.parts.every((part,j)=>part===c.parts[j]);})))'),true);
});
test('standalone questions and unknown IDs have no case context',()=>{
 for(const id of [...Array.from({length:40},(_,i)=>i+1),999]){
  assert.equal(run('missedCaseContext('+id+')'),null);
  assert.equal(run('missedCaseHtml('+id+')'),'');
 }
});
test('first-stage review does not reveal later narrative',()=>{
 const markup=run('missedCaseHtml(41)');
 assert.match(markup,/Morgan/);
 assert.match(markup,/Initial Intake/);
 assert.doesNotMatch(markup,/corticosteroid|Session 1|Session 2/);
});
test('last-stage review includes prior narrative in order',()=>{
 const markup=run('missedCaseHtml(45)');
 assert.ok(markup.indexOf('Initial Intake')<markup.indexOf('Session 1'));
 assert.ok(markup.indexOf('Session 1')<markup.indexOf('Session 2'));
 assert.match(markup,/corticosteroid/);
});
test('missed queue invokes the context renderer',()=>{
 const renderer=html.slice(html.indexOf('function renderMissed('),html.indexOf('function masterMiss('));
 assert.match(renderer,/missedCaseHtml\(id\)/);
});
