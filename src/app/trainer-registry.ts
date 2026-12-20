/** Stable question IDs for the original Erdölaufbereitung PowerPoint. Later categories do not count. */
export const FOSSIL_QUIZ_IDS = Array.from({length:37},(_,i)=>'q-erdoel-'+String(i+1).padStart(2,'0'));
export function fossilQuizProgress(save:unknown):number{
 const solved=object(object(save)['solved']);
 return FOSSIL_QUIZ_IDS.filter(id=>solved[id]===true).length;
}
export interface AchievementDef {
  id: string; icon: string; title: string; description: string;
  metric: 'academy'|'book'|'descriptor'|'quiz'|'draw'|'reaction'|'flash'|'learn'|'combo'|'boss'|'purchase'|'sorter'|'pipeline'|'forecast';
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
  {id:'wmc-pa-01',subjectId:'wmc',lessonTotal:4,title:'WebVerse · 1. PA',subtitle:'Angular · Signal Forms, Code-Werkstatt, Signal-Labor & PA-Simulation',path:'wmc/pa-01/index.html',saveKey:'webverse_pa01_v1',examDate:'2026-12-02',achievements:[{"id":"hello","icon":"⌘","title":"Hello, WebVerse!","description":"Erste Code-Lücke gelöst","metric":"draw","target":1,"reward":100},{"id":"code10","icon":"⌨","title":"Syntax-Tamer","description":"10 Code-Aufgaben gelöst","metric":"draw","target":10,"reward":200},{"id":"code25","icon":"⚡","title":"Signal Architect","description":"25 Code-Aufgaben gelöst","metric":"draw","target":25,"reward":300},{"id":"code46","icon":"✓","title":"Build successful","description":"Alle 46 Code-Aufgaben gelöst","metric":"draw","target":46,"reward":400},{"id":"learn4","icon":"▤","title":"Angular Scholar","description":"Alle vier Lernlektionen abgeschlossen","metric":"academy","target":4,"reward":200},{"id":"boss80","icon":"♜","title":"PA ready","description":"Mindestens 80 % im Bosskampf","metric":"boss","target":80,"reward":300},{"id":"boss100","icon":"♛","title":"Professor Pilhar","description":"100 % im Bosskampf","metric":"boss","target":100,"reward":800}]},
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
    achievements:[]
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
