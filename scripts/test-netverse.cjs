'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const base='public/nscs/smue-02/';
const code=fs.readFileSync(base+'app.js','utf8'),data=fs.readFileSync(base+'data.js','utf8');
new vm.Script(code);new vm.Script(data);
const ctx={window:{}};vm.runInNewContext(data,ctx);const D=ctx.window.NETVERSE;
assert.equal(D.lessons.length,15);assert.equal(D.teacher.length,19);assert.equal(D.questions.length,33);assert.equal(D.diagrams.length,5);
assert.equal(new Set(D.questions.map(q=>q.id)).size,D.questions.length);
assert(D.questions.every(q=>!/(?:\bports?\b|\budp-port\b|standardport|ip-protokollnummer)/i.test(q.prompt)),'No port or IP protocol number recall questions');
for(const group of ['E-Mail','VPN Basics','VPN Details'])assert(D.questions.filter(q=>q.group===group).length>=6,'Boss must retain six questions per group');
for(const id of ['q6','q7','q8','q9','q29','q30','q31','q32','q34','q37'])assert(!D.questions.some(q=>q.id===id),'Removed question IDs must not be reused');
for(const q of D.questions){assert.equal(q.options.length,4);assert(q.options.includes(q.answer));assert.equal(new Set(q.options).size,4)}
for(const d of D.diagrams){assert(d.nodes.every(n=>d.options.includes(n)));assert(d.extra.every(e=>d.options.includes(e[1])))}
const {JSDOM}=require('jsdom');
const dom=new JSDOM(fs.readFileSync(base+'index.html','utf8'),{url:'https://example.com/studyverse/nscs/smue-02/index.html',runScripts:'outside-only'});
const w=dom.window;w.confirm=()=>true;w.eval(data);w.eval(code);
const doc=w.document, read=()=>JSON.parse(w.localStorage.getItem('netverse_smue02_v1')),click=(a,v)=>{const b=[...doc.querySelectorAll('button[data-action="'+a+'"]')].find(b=>v===undefined||b.dataset.value===v);assert(b,'missing button '+a+' '+v);b.click()},nav=p=>doc.querySelector('button[data-nav="'+p+'"]').click();
assert(doc.querySelector('#main').textContent.includes('NetVerse'));
nav('academy');click('learn','mail-system');click('learn','mail-system');assert.equal(read().xp,35);assert.equal(read().coins,50);
nav('quiz');click('pick',D.questions[0].answer);click('check');click('check');assert.equal(read().xp,55);assert.equal(read().solved.q1,true);
nav('builder');assert(doc.querySelector('svg.net-sketch'));click('practice','1');const d=D.diagrams[0];for(const [i,n] of d.nodes.entries()){const s=doc.querySelector('[data-answer="n'+i+'"]');s.value=n;s.dispatchEvent(new w.Event('change',{bubbles:true}))}
for(const [i,e] of d.extra.entries()){const s=doc.querySelector('[data-answer="e'+i+'"]');s.value=e[1];s.dispatchEvent(new w.Event('change',{bubbles:true}))}
click('diagramCheck');click('diagramCheck');assert.equal(read().solved.d0,true);assert.equal(read().xp,95);
nav('boss');click('bossStart');for(let i=0;i<18;i++){const prompt=doc.querySelector('#main .page-body h2').textContent;const q=D.questions.find(q=>q.prompt===prompt);assert(q);click('bossPick',q.answer);if(i<17)click('bossNext')}
click('bossFinish');assert.equal(read().bestBoss,100);assert.equal(read().earned.boss100,true);
nav('sources');assert(doc.querySelector('#main').textContent.includes('VPN Basics'));
const avatar=fs.readFileSync('public/cosmetics/avatars/net_professor_fuxreiter.png');assert.equal(avatar.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert(avatar.readUInt32BE(16)>=512&&avatar.readUInt32BE(20)>=512,'Professor avatar must retain high resolution for large profile previews');
dom.window.close();
console.log('PASS NetVerse: source coverage, quiz, idempotent rewards, diagram labeling, perfect boss and PNG asset.');
