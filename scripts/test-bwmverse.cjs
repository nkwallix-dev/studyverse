'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const dir='public/bwm/test-02/';
const dom=new JSDOM(fs.readFileSync(dir+'index.html','utf8'),{url:'https://example.com/studyverse/bwm/test-02/',runScripts:'outside-only'});
const w=dom.window,d=w.document;w.eval(fs.readFileSync(dir+'data.js','utf8'));w.eval(fs.readFileSync(dir+'app.js','utf8'));
const D=w.BWMVERSE;assert.equal(D.lessons.length,10);assert.equal(D.questions.length,22);assert.deepEqual(Array.from(D.examples,e=>e.calc.amount),[2000,5000,300,6800]);assert.equal(D.examples[1].steps[0].date,'01.12.');
const click=(a,v)=>{const b=[...d.querySelectorAll('[data-action="'+a+'"]')].find(x=>v===undefined||x.dataset.value===v);assert(b,a);b.click()};
const nav=p=>d.querySelector('[data-nav="'+p+'"]').click();const read=()=>JSON.parse(w.localStorage.getItem('bwmverse_test02_v1'));
function set(k,v){const el=d.querySelector('[data-field="'+k+'"]');assert(el,k);el.value=String(v);el.dispatchEvent(new w.Event('input',{bubbles:true}))}
nav('practice');for(const e of D.examples){click('example',e.id);assert(d.querySelector('.bwm-split').textContent.includes(e.title));for(const k of ['months','next','net','amount'])set(k,e.calc[k]);e.steps.forEach((s,i)=>{let n=0,m=s.soll.length+s.haben.length>2;for(const side of ['soll','haben'])s[side].forEach((a,j)=>{set('s'+i+side+j,a);if(m)set('s'+i+'a'+n,s.amounts[n++]);else set('s'+i+'a0',s.amounts[0])})});click('check');assert.equal(read().solved[e.id],true,e.id);const xp=read().xp;click('check');assert.equal(read().xp,xp);click('reset');click('check');assert(d.querySelector('.feedback.bad'))}
nav('questions');const a=d.querySelector('textarea');a.value='Eigene Antwort';a.dispatchEvent(new w.Event('input',{bubbles:true}));click('reveal');assert(d.querySelector('.feedback').textContent.includes('Musterlösung'));click('qdone');assert(read().solved.q1);
nav('academy');click('learn','v1');assert(read().courseDone.v1);
click('group','Rückstände');nav('questions');assert(d.querySelector('.bwm-split section.card').textContent.includes('Was versteht man unter einem Rückstand?'));nav('boss');click('boss-start');assert(d.querySelectorAll('[data-boss-answer]').length>=3&&d.querySelectorAll('[data-boss-answer]').length<=5);click('boss-practice');assert(!d.querySelector('[data-action="solution"]'));click('boss-submit');click('boss-finish');assert(d.querySelector('#main').textContent.includes('0 %'));
assert(fs.readFileSync(dir+'style.css','utf8').includes('overflow:hidden'));dom.window.close();console.log('PASS: BWMVerse full examples, single rewards, open questions, boss and viewport structure');
