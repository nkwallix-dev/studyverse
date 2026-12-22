/** Stable question IDs for the original Erdölaufbereitung PowerPoint. Later categories do not count. */
export const FOSSIL_QUIZ_IDS = Array.from({length:37},(_,i)=>'q-erdoel-'+String(i+1).padStart(2,'0'));
export function fossilQuizProgress(save:unknown):number{
 const solved=object(object(save)['solved']);
 return FOSSIL_QUIZ_IDS.filter(id=>solved[id]===true).length;
}
// Stable IDs from the Test 2 lesson, quiz and mission catalog; only real solved tasks count.
export const CHEM2_ACHIEVEMENT_IDS = {
  chemLesson: "erdoel-01 erdoel-02 erdoel-03 erdoel-04 erdoel-05 erdoel-06 erdoel-07 erdoel-08 erdoel-09 erdoel-10 erdoel-11 erdoel-12 basis-01 basis-02 arom-01 arom-02 arom-03 fg-01 fg-02 fg-03 fg-04 prop-01 prop-02".split(' '),
  chemQuiz: "q-erdoel-01 q-erdoel-02 q-erdoel-03 q-erdoel-04 q-erdoel-05 q-erdoel-06 q-erdoel-07 q-erdoel-08 q-erdoel-09 q-erdoel-10 q-erdoel-11 q-erdoel-12 q-erdoel-13 q-erdoel-14 q-erdoel-15 q-erdoel-16 q-erdoel-17 q-erdoel-18 q-erdoel-19 q-erdoel-20 q-erdoel-21 q-erdoel-22 q-erdoel-23 q-erdoel-24 q-erdoel-25 q-erdoel-26 q-erdoel-27 q-erdoel-28 q-erdoel-29 q-erdoel-30 q-erdoel-31 q-erdoel-32 q-erdoel-33 q-erdoel-34 q-erdoel-35 q-erdoel-36 q-erdoel-37 q-basis-01 q-basis-02 q-basis-03 q-basis-04 q-basis-05 q-basis-06 q-basis-07 q-arom-01 q-arom-02 q-arom-03 q-arom-04 q-arom-05 q-arom-06 q-arom-07 q-arom-08 q-arom-09 q-arom-10 q-arom-11 q-arom-12 q-arom-13 q-arom-14 q-oil-01 q-oil-02 q-oil-03 q-oil-04 q-oil-05 q-oil-06 q-oil-07 q-oil-08 q-oil-09 q-oil-10 q-fg-01 q-fg-02 q-fg-03 q-fg-04 q-fg-05 q-fg-06 q-fg-07 q-fg-08 q-fg-09 q-fg-10 q-fg-11 q-fg-12 q-fg-13 q-prop-01 q-prop-02 q-prop-03 q-prop-04 q-prop-05 q-prop-06 q-prop-07 q-prop-08 q-prop-09 q-prop-10 q-prop-11 q-prop-12".split(' '),
  chemWorkshop: "m-fg-01 m-fg-02 m-fg-03 m-fg-04 m-fg-05 m-fg-06 m-fg-07 m-fg-08 m-fg-09 m-fg-10 m-fg-11 m-fg-12 m-fg-13 m-fg-14 m-arom-05 name-01 name-02 name-03 name-04 name-05 name-06 name-07 name-08 name-09 name-10 det-01 det-02 det-03 det-04 det-05 det-06 det-07".split(' '),
  chemLab: "m-arom-01 m-arom-02 m-arom-03 m-arom-04 m-iso-01 m-iso-02 m-iso-03 m-iso-04 m-iso-05 m-iso-06 m-iso-07 tower-01 tower-02 tower-03 tower-04 tower-05 oil-origin-01 oil-origin-02 oil-search-01 oil-motor-01 oil-motor-02 rx-crack-01 rx-crack-02 rx-crack-03 rx-sulfur-01 rx-combustion-01 roz-01 roz-02 roz-03 roz-03b roz-04 roz-05 roz-06 roz-07 roz-08 roz-09 roz-10 roz-11 reform-01 reform-02 reform-03 reform-04 reform-05 orb-01 orb-02 orb-03 rx-arom-01 rx-arom-02 arom-name-01 prop-force-01 prop-force-02 prop-boil-01 prop-boil-02 prop-sol-01 prop-sol-02 prop-brom-01 prop-toll-01 prop-toll-02 prop-synth-01 prop-synth-02".split(' ')
};
export type ChemMetric=keyof typeof CHEM2_ACHIEVEMENT_IDS;
export function chemProgress(save:unknown,metric:ChemMetric):number{
 const s=object(save),values=object(s[metric==='chemLesson'?'courseDone':'solved']);
 return CHEM2_ACHIEVEMENT_IDS[metric].filter(id=>values[id]===true).length;
}
export interface AchievementDef {
  id: string; icon: string; title: string; description: string;
  metric: 'academy'|'book'|'descriptor'|'quiz'|'draw'|'reaction'|'flash'|'learn'|'combo'|'boss'|'purchase'|'sorter'|'pipeline'|'forecast'|'chemLesson'|'chemQuiz'|'chemWorkshop'|'chemLab'|'webFix'|'webPlus';
  target: number; reward: number;
}
export interface TrainerDef {
  id: string; subjectId: string; title: string; subtitle: string;
  path: string; saveKey: string; examDate?: string; lessonTotal: number;
  achievements: AchievementDef[];
}
/** Add one entry for each new test. XP/coins are synced per trainer, not per subject. */
export const TRAINERS: TrainerDef[] = [
  {id:'bwm-test-02',subjectId:'bwm',lessonTotal:10,title:'BWMVerse · 2. Test',subtitle:'Rechnungsabgrenzung · Vorauszahlungen und Rückstände · 10 Lektionen, offene Fragen und 4 Buchbeispiele',path:'bwm/test-02/index.html',saveKey:'bwmverse_test02_v1',achievements:[{id:'learn10',icon:'▤',title:'Bilanzprofi',description:'Alle zehn Lernlektionen abgeschlossen',metric:'academy',target:10,reward:300},{id:'theory22',icon:'?',title:'Theorie gemeistert',description:'22 offene Theoriefragen als richtig bewertet',metric:'quiz',target:22,reward:300},{id:'boss100',icon:'♛',title:'Vorauszahlungsmaus',description:'100 % im BWM-Bosskampf',metric:'boss',target:100,reward:500}]},
  {id:'nscs-smue-02',subjectId:'nscs',lessonTotal:15,title:'NetVerse · 2. SMÜ',subtitle:'E-Mail & VPN · 15 Lektionen, 19 Lehrerfragen, Quiz, Baukasten und Bosskampf',path:'nscs/smue-02/index.html',saveKey:'netverse_smue02_v1',examDate:'2026-12-09',achievements:[
    {id:'learn1',icon:'▤',title:'Erstes Datenpaket',description:'Erste Lernlektion abgeschlossen',metric:'academy',target:1,reward:100},
    {id:'learn15',icon:'⌘',title:'NetVerse Scholar',description:'Alle 15 Lernlektionen abgeschlossen',metric:'academy',target:15,reward:400},
    {id:'quiz10',icon:'✉',title:'Mail & Tunnel',description:'10 Quizfragen gemeistert',metric:'quiz',target:10,reward:200},
    {id:'draw5',icon:'▦',title:'Netzwerkarchitekt',description:'Alle fünf Lernskizzen beschriftet',metric:'draw',target:5,reward:300},
    {id:'boss80',icon:'♜',title:'SMÜ bereit',description:'80 % im Bosskampf',metric:'boss',target:80,reward:300},
    {id:'boss100',icon:'♛',title:'Professor Fuxreiter',description:'100 % im Bosskampf',metric:'boss',target:100,reward:800}
  ]},
  {id:'wmc-pa-01',subjectId:'wmc',lessonTotal:17,title:'WebVerse · Angular Theorie',subtitle:'5 Themenblöcke · 17 Lernlektionen · 2 Quiz-Arenen · Theorie-Bosskampf',path:'wmc/ta-01/index.html',saveKey:'webverse_pa01_v1',examDate:'2026-12-22',achievements:[{"id":"hello","icon":"⌘","title":"Hello, WebVerse!","description":"Erste Frage in Fix positiv richtig beantwortet","metric":"webFix","target":1,"reward":100},{"id":"code10","icon":"⌨","title":"Angular-Grundlagen","description":"10 Fragen in Fix positiv gemeistert","metric":"webFix","target":10,"reward":200},{"id":"code25","icon":"⚡","title":"Signal Architect","description":"25 Fragen in Fix positiv gemeistert","metric":"webFix","target":25,"reward":300},{"id":"code46","icon":"✓","title":"Fix positiv komplett","description":"Alle 40 Fragen in Fix positiv gemeistert","metric":"webFix","target":40,"reward":400},{"id":"learn4","icon":"▤","title":"Angular Scholar","description":"Alle 17 Theorie-Lernlektionen abgeschlossen","metric":"academy","target":17,"reward":200},{"id":"boss80","icon":"♜","title":"Theorie fit","description":"Mindestens 80 % im neuen Bosskampf","metric":"boss","target":80,"reward":300},{"id":"boss100","icon":"♛","title":"Professor Pilhar","description":"100 % im Theorie-Bosskampf","metric":"boss","target":100,"reward":800},{"id":"plus1","icon":"✦","title":"Mehr als positiv","description":"Erste Bonusfrage richtig beantwortet","metric":"webPlus","target":1,"reward":100},{"id":"plus10","icon":"✦","title":"Detail-Profi","description":"10 Bonusfragen richtig beantwortet","metric":"webPlus","target":10,"reward":200},{"id":"plus40","icon":"★","title":"Theorie-Legende","description":"Alle 40 Bonusfragen gemeistert","metric":"webPlus","target":40,"reward":400},{"id":"learn8","icon":"📚","title":"Durchblick","description":"Acht Theorie-Lernlektionen abgeschlossen","metric":"academy","target":8,"reward":150}]},
  {
    id:'maths-sa-01',subjectId:'mat',lessonTotal:11,title:'MathsVerse · 1. Schularbeit',
    subtitle:'AM · Differential- & Integralrechnung · 11 Lernlektionen, Buchbeispiele, 4. Deskriptor & Boss',
    path:'maths/sa-01/index.html',saveKey:'mathsverse_sa01_v1',examDate:'2026-11-26',
    achievements:[
      {id:'start',icon:'∫',title:'Mathe gestartet',description:'Erste Lernlektion abgeschlossen',metric:'academy',target:1,reward:100},
      {id:'half',icon:'π',title:'Ableitungs-Analyst',description:'Fünf Lernlektionen abgeschlossen',metric:'academy',target:5,reward:200},
      {id:'complete',icon:'∑',title:'Alle Kapitel gemeistert',description:'Alle elf Lernlektionen abgeschlossen',metric:'academy',target:11,reward:400},
      {id:'firstquiz',icon:'✎',title:'Buchstarter',description:'Erstes vollständiges Buchbeispiel richtig gelöst',metric:'book',target:1,reward:100},
      {id:'quiz15',icon:'∂',title:'Handrechner',description:'Vier vollständige Buchbeispiele richtig gelöst',metric:'book',target:4,reward:200},
      {id:'quiz40',icon:'ƒ',title:'Mathe-Maschine',description:'Zehn vollständige Buchbeispiele richtig gelöst',metric:'book',target:10,reward:400},
      {id:'numeric1',icon:'▦',title:'Deskriptor-Debüt',description:'Erste offizielle Deskriptor-Aufgabe richtig gelöst',metric:'descriptor',target:1,reward:200},
      {id:'numeric10',icon:'▧',title:'Anwendungsprofi',description:'Fünf offizielle Deskriptor-Aufgaben richtig gelöst',metric:'descriptor',target:5,reward:300},
      {id:'boss80',icon:'∫',title:'SA bereit',description:'80 % im Mathe-Bosskampf',metric:'boss',target:80,reward:500},
      {id:'boss100',icon:'♛',title:'Professor Filipp',description:'100 % im Mathe-Bosskampf',metric:'boss',target:100,reward:900}
    ]
  },
  {
    id:'nawi-test-01',subjectId:'nawi',lessonTotal:13,title:'ChemVerse 1. Test',
    subtitle:'Chemie · Lernakademie, Quiz, Formeln & Bosskampf',
    path:'nawi/test-01/index.html',saveKey:'chemverse_niklas_v1',examDate:'2026-11-10',
    achievements:[
      {id:'first',icon:'🧪',title:'Erste Reaktion',description:'Erste richtige Quizantwort',metric:'quiz',target:1,reward:100},
      {id:'quiz10',icon:'🧠',title:'Neuronendetonation',description:'10 verschiedene Quizfragen gemeistert',metric:'quiz',target:10,reward:200},
      {id:'quiz30',icon:'⚡',title:'Wissensmaschine',description:'30 verschiedene Quizfragen gemeistert',metric:'quiz',target:30,reward:300},
      {id:'combo5',icon:'🔥',title:'Auf einem Lauf',description:'5 Antworten hintereinander korrekt',metric:'combo',target:5,reward:200},
      {id:'draw1',icon:'✍️',title:'Kohlenstoffartist',description:'Erste Zeichenaufgabe gelöst',metric:'draw',target:1,reward:200},
      {id:'draw5',icon:'🎨',title:'Struktur-Zauberer',description:'5 Zeichenaufgaben gelöst',metric:'draw',target:5,reward:300},
      {id:'react5',icon:'💥',title:'Reaktionsmeister',description:'5 Reaktionsaufgaben gelöst',metric:'reaction',target:5,reward:300},
      {id:'flash10',icon:'📇',title:'Kartei-King',description:'10 Karten gewusst',metric:'flash',target:10,reward:300},
      {id:'learn7',icon:'📘',title:'Halbzeit',description:'7 Stoffkapitel abgeschlossen',metric:'learn',target:7,reward:400},
      {id:'learn14',icon:'🎓',title:'Alles gesehen',description:'13 Pflichtkapitel abgeschlossen',metric:'learn',target:13,reward:700},
      {id:'boss',icon:'👑',title:'Boss zerlegt',description:'Mindestens 80 % im Bosskampf',metric:'boss',target:80,reward:1200}
    ]
  },
  {
    id:'nawi-test-02',subjectId:'nawi',lessonTotal:23,title:'ChemVerse 2. Test',
    subtitle:'Organische Chemie · Erdöl, Aromaten, funktionelle Gruppen, Stoffeigenschaften und Prüfungssimulation',
    path:'nawi/test-02/index.html',saveKey:'chemverse_test02_v1',examDate:'2026-12-21',
    achievements:[
      {"id":"lesson1","icon":"📘","title":"Kohlenstoff-Kickoff","description":"Erste Lernlektion abgeschlossen","metric":"chemLesson","target":1,"reward":100},
      {"id":"lesson12","icon":"🧪","title":"Organischer Durchblick","description":"12 Lernlektionen abgeschlossen","metric":"chemLesson","target":12,"reward":200},
      {"id":"lesson23","icon":"🎓","title":"Chemie-Kompendium","description":"Alle 23 Lernlektionen abgeschlossen","metric":"chemLesson","target":23,"reward":400},
      {"id":"quiz10","icon":"⚡","title":"Zündfunke","description":"10 verschiedene Quizfragen richtig beantwortet","metric":"chemQuiz","target":10,"reward":100},
      {"id":"quiz40","icon":"🛢️","title":"Raffinierter Kopf","description":"40 verschiedene Quizfragen richtig beantwortet","metric":"chemQuiz","target":40,"reward":200},
      {"id":"quiz80","icon":"🧠","title":"Reaktionsmaschine","description":"80 verschiedene Quizfragen richtig beantwortet","metric":"chemQuiz","target":80,"reward":400},
      {"id":"workshop5","icon":"🧬","title":"Bindungsbegabt","description":"5 Missionen in der Molekülwerkstatt gelöst","metric":"chemWorkshop","target":5,"reward":200},
      {"id":"workshop20","icon":"⬡","title":"Molekülarchitekt","description":"20 Missionen in der Molekülwerkstatt gelöst","metric":"chemWorkshop","target":20,"reward":350},
      {"id":"lab10","icon":"⚗️","title":"Laborlehrling","description":"10 Missionen in den übrigen Laboren gelöst","metric":"chemLab","target":10,"reward":200},
      {"id":"lab35","icon":"🔬","title":"Laborlegende","description":"35 Missionen in den übrigen Laboren gelöst","metric":"chemLab","target":35,"reward":450},
      {"id":"boss80","icon":"♜","title":"Reaktionsbereit","description":"Mindestens 80 % im Bosskampf","metric":"boss","target":80,"reward":400},
      {"id":"boss100","icon":"♛","title":"Organische Elite","description":"100 % im Bosskampf","metric":"boss","target":100,"reward":800}
    ]
  },
  {
    id:'dsai-test-01',subjectId:'dsai',lessonTotal:16,title:'DsaiVerse 1. Test',
    subtitle:'Data Science & AI · 16 Lektionen, 106 Fragen, Code-Detective, Data-Sorter & Boss',
    path:'dsai/test-01/index.html',saveKey:'dsai_studyverse_v1',
    achievements:[
      {id:'first',icon:'🤖',title:'Boot Sequence',description:'Erste Quizfrage richtig beantwortet',metric:'quiz',target:1,reward:100},
      {id:'quiz20',icon:'⚡',title:'Data Explorer',description:'20 Quizfragen gemeistert',metric:'quiz',target:20,reward:200},
      {id:'quiz60',icon:'🧠',title:'Neural Overdrive',description:'60 Quizfragen gemeistert',metric:'quiz',target:60,reward:300},
      {id:'code1',icon:'🧩',title:'Hello, Output!',description:'Ersten Code-Schnipsel verstanden',metric:'draw',target:1,reward:100},
      {id:'code12',icon:'🐍',title:'Python Whisperer',description:'12 Code-Schnipsel verstanden',metric:'draw',target:12,reward:300},
      {id:'sorter12',icon:'🗂️',title:'Data Curator',description:'12 Datensortierungen gemeistert',metric:'sorter',target:12,reward:200},
      {id:'pipeline3',icon:'🧭',title:'Process Architect',description:'Alle Prozess-Puzzles abgeschlossen',metric:'pipeline',target:3,reward:200},
      {id:'forecast6',icon:'📈',title:'Predictive Mind',description:'6 Festival-Prognosen gelöst',metric:'forecast',target:6,reward:200},
      {id:'learn8',icon:'📚',title:'Halfway to AI',description:'8 Lektionen abgeschlossen',metric:'learn',target:8,reward:200},
      {id:'learn16',icon:'🎓',title:'DSAI Scholar',description:'Alle 16 Lektionen abgeschlossen',metric:'learn',target:16,reward:500},
      {id:'combo8',icon:'🔥',title:'No Miss Streak',description:'8 richtige Antworten in Folge',metric:'combo',target:8,reward:200},
      {id:'boss',icon:'👑',title:'Artificial Legend',description:'Mindestens 80 % im AI-Bosskampf',metric:'boss',target:80,reward:800}
    ]
  },
  {
    id:'pos-pa-01',subjectId:'pos',lessonTotal:20,title:'SharpVerse 1. PA',
    subtitle:'C# · 20 Lektionen · 44 Code- und Transferfragen · 8 Schreibaufgaben · Threading-Labor & Boss',
    path:'pos/pa-01/index.html',saveKey:'sharpverse_pa01_v1',
    achievements:[
      {id:'hello',icon:'♯',title:'Hello, SharpVerse!',description:'Erste praktische Codefrage gemeistert',metric:'draw',target:1,reward:100},
      {id:'code10',icon:'🧩',title:'Syntax-Tamer',description:'10 Code-/Transferaufgaben gemeistert',metric:'draw',target:10,reward:200},
      {id:'code25',icon:'🧠',title:'Concurrency Mind',description:'25 Code-/Transferaufgaben gemeistert',metric:'draw',target:25,reward:300},
      {id:'code44',icon:'🚀',title:'PA-Vorbereitungsmaschine',description:'Alle 44 Code-/Transferaufgaben gemeistert',metric:'draw',target:44,reward:500},
      {id:'write1',icon:'✍️',title:'Erster echter C#-Satz',description:'Erste C#-Schreibübung geschafft',metric:'pipeline',target:1,reward:100},
      {id:'write8',icon:'⌨️',title:'Schreibmaschinen-Modus',description:'Alle acht C#-Schreibaufgaben gemeistert',metric:'pipeline',target:8,reward:300},
      {id:'learn5',icon:'📘',title:'Fundament gegossen',description:'Fünf Grundlagenlektionen abgeschlossen',metric:'learn',target:5,reward:200},
      {id:'learn12',icon:'🧵',title:'Thread-Flüsterer',description:'Zwölf Lektionen abgeschlossen',metric:'learn',target:12,reward:300},
      {id:'learn20',icon:'🎓',title:'Sharp Scholar',description:'Alle 20 Lernlektionen abgeschlossen',metric:'learn',target:20,reward:500},
      {id:'combo6',icon:'🔥',title:'No Data Race',description:'Sechs richtige Antworten in Folge',metric:'combo',target:6,reward:200},
      {id:'boss80',icon:'👾',title:'PA überlebt',description:'Mindestens 80 % im PA-Bosskampf',metric:'boss',target:80,reward:600},
      {id:'boss100',icon:'👑',title:'Spermanns Albtraum',description:'100 % im PA-Bosskampf',metric:'boss',target:100,reward:1400}
    ]
  }
];

function object(v:unknown):Record<string,unknown>{return v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};}
const number=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,v):0;
/** Shared MathsVerse metric counters for achievements and shop.
 * Only completed printed book groups and confirmed official tasks qualify. */
export function mathsProgress(save:unknown,metric:'academy'|'book'|'descriptor'|'boss'):number{
 const s=object(save);
 if(metric==='boss')return number(s['bestBoss']);
 const field=metric==='academy'?'courseDone':metric==='book'?'bookCompleted':'descriptorCompleted';
 return Object.values(object(s[field])).filter(Boolean).length;
}
export function achievementValue(a:AchievementDef,save:unknown):number{
 const s=object(save),solved=object(s['solved']);
 switch(a.metric){
  case 'chemLesson':case 'chemQuiz':case 'chemWorkshop':case 'chemLab':return chemProgress(s,a.metric);
  case 'webFix':return Object.keys(solved).filter(id=>/^qf\d{2}$/.test(id)&&solved[id]===true).length;
  case 'webPlus':return Object.keys(solved).filter(id=>/^qp\d{2}$/.test(id)&&solved[id]===true).length;
  case 'academy':return mathsProgress(s,'academy');
  case 'book':return mathsProgress(s,'book');
  case 'descriptor':return mathsProgress(s,'descriptor');
  case 'quiz':return Object.keys(solved).filter(k=>k.startsWith('q')&&!!solved[k]).length;
  case 'draw':return Object.keys(solved).filter(k=>(k.startsWith('d')||k.startsWith('n'))&&!!solved[k]).length;
  case 'reaction':return Object.keys(solved).filter(k=>k.startsWith('r')).length;
  case 'sorter':return Object.keys(solved).filter(k=>k.startsWith('s')).length;
  case 'pipeline':return Object.keys(solved).filter(k=>k.startsWith('p')).length;
  case 'forecast':return Object.keys(solved).filter(k=>k.startsWith('f')).length;
  case 'flash':return Object.values(object(s['cards'])).filter(v=>number(v)>=1).length;
  case 'learn':return Object.keys(object(s['learned'])).filter(k=>k!=='orb'&&!!object(s['learned'])[k]).length;
  case 'combo':return number(s['maxCombo']);
  case 'boss':return number(s['bestBoss']);
  case 'purchase':return Object.keys(object(s['purchased'])).length;
 }
}
