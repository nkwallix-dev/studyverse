import type { TrainerDef } from '../../trainer-registry';
export interface LearningWorld { id:string; short:string; name:string; icon:string; group:string; color:string; desc:string; }
export type Subject=LearningWorld;
export const WORLD_NAMES:Readonly<Record<string,string>>={nawi:'ChemVerse',dsai:'DsaiVerse',pos:'SharpVerse',mat:'MathsVerse',wmc:'WebVerse',nscs:'NetVerse',bwm:'BWMVerse'};
export function worldName(world:LearningWorld):string{return WORLD_NAMES[world.id]||world.name;}
export const SUBJECTS:Subject[]=[
  {id:'wmc',short:'WMC',name:'Website Design & Mobile Computing',icon:'🌐',group:'Informatik',color:'#ffad66',desc:'WebVerse · Angular-Theorie, Forms, HTTP, Routing, Testing und Code Smells.'},
  {id:'bwm',short:'BWM',name:'Betriebswirtschaft',icon:'📊',group:'Wirtschaft',color:'#ffd18d',desc:'BWMVerse · Rechnungsabgrenzung, Vorauszahlungen und Rückstände.'},
  {id:'ggp',short:'GGP',name:'Geschichte',icon:'🏛️',group:'Gesellschaft',color:'#ffbca9',desc:'Geschichte, Politik und Gesellschaft.'},
  {id:'pos',short:'POS',name:'C# Programmieren',icon:'💻',group:'Informatik',color:'#9dc3ff',desc:'C#, WPF, Algorithmen und Softwareentwicklung.'},
  {id:'mat',short:'AM',name:'Mathematik',icon:'🧮',group:'Naturwissenschaften',color:'#51b879',desc:'Differential- und Integralrechnung, Graphen, Handrechnen und Prüfungsvorbereitung.'},
  {id:'dbi',short:'DBI',name:'Datenbanken',icon:'🗄️',group:'Informatik',color:'#88e4eb',desc:'SQL, T-SQL, Datenmodelle und Abfragen.'},
  {id:'nscs',short:'NSCS',name:'Netzwerktechnik',icon:'🌐',group:'Informatik',color:'#a9dcff',desc:'NetVerse · E-Mail, VPN, Netzwerke und Security.'},
  {id:'dsai',short:'DSAI',name:'Data Science & AI',icon:'🤖',group:'Informatik',color:'#c5a2ff',desc:'Data Science, künstliche Intelligenz und Machine Learning.'},
  {id:'nawi',short:'NAWI',name:'Chemie',icon:'🧪',group:'Naturwissenschaften',color:'#8bffc7',desc:'Kohlenwasserstoffe, Formeln, Reaktionen und mehr.'},
  {id:'syp',short:'SYP',name:'Systemplanung & Projektentwicklung',icon:'🖥️',group:'Informatik',color:'#8fe9ff',desc:'Systemarchitektur, Cloud, Planung und Projekte.'}
];

// Fachwelten are permanent. A trainer is a learning package with an optional exam date;
// a past exam date does not expire its content or change its identity/save key.
export type LearningPackageKind='test'|'practical'|'schoolwork'|'smue';
export interface LearningPackageMetadata {kind:LearningPackageKind;topic:string;}
const PACKAGE_METADATA:Readonly<Record<string,LearningPackageMetadata>>={
 'nawi-test-01':{kind:'test',topic:'Kohlenwasserstoffe, Formeln und Reaktionen'},
 'nawi-test-02':{kind:'test',topic:'Erdöl, Aromaten und funktionelle Gruppen'},
 'dsai-test-01':{kind:'test',topic:'Data Science & AI'},
 'pos-pa-01':{kind:'practical',topic:'C# und Threading'},
 'maths-sa-01':{kind:'schoolwork',topic:'Differential- und Integralrechnung'},
 'wmc-pa-01':{kind:'test',topic:'Angular-Theorie aus fünf Themenblöcken'},
 'bwm-test-02':{kind:'test',topic:'Rechnungsabgrenzung'},
 'nscs-smue-02':{kind:'smue',topic:'E-Mail und VPN'}
};
export function learningPackageMetadata(trainer:TrainerDef):LearningPackageMetadata{
 return PACKAGE_METADATA[trainer.id]??{kind:trainer.id.includes('-pa-')?'practical':trainer.id.includes('-sa-')?'schoolwork':'test',topic:trainer.subtitle};
}
export function packageKindLabel(kind:LearningPackageKind):string{
 return kind==='smue'?'SMÜ':kind==='practical'?'Praktische Arbeit':kind==='schoolwork'?'Schularbeit':'Test';
}
export function packagesForWorld(trainers:readonly TrainerDef[],id:string):TrainerDef[]{
 return trainers.filter(t=>t.subjectId===id&&!!t.path);
}

// One chapter per existing trainer until finer content boundaries are defined. Both
// chapter and assessment refer to the SAME trainer; IDs, save keys and rewards remain there.
export interface LearningChapter {id:string;worldId:string;trainerId:string;title:string;modes:readonly string[];}
export interface LearningAssessment {id:string;worldId:string;trainerId:string;chapterIds:readonly string[];kind:LearningPackageKind;date?:string;}
const MODES:Readonly<Record<string,readonly string[]>>={
 'nawi-test-01':['Lernakademie','Nachschlageatlas','Karteikarten','Quiz','Molekül-Werkstatt','Namen-Duell','Reaktionslabor','Isomerie-Garage','Bosskampf','Quellen'],
 'nawi-test-02':['Lernakademie','Nachschlageatlas','Quiz','Formelwerkstatt','Aromaten-Labor','Raffinerie','Oktanzahl-Labor','Stofflabor','Stundenwiederholung','Bosskampf','Quellen'],
 'dsai-test-01':['Lernakademie','Nachschlageatlas','Quiz','Code-Detective','Data-Sorter','Pipeline-Puzzle','Festival-Forecast','Bosskampf','Quellen'],
 'pos-pa-01':['Lernlektionen','Code- und Transferfragen','Schreibaufgaben','Threading-Labor','Bosskampf','Quellen'],
 'maths-sa-01':['Lernakademie','Buchbeispiele','4. Deskriptor','Cheat Sheet','Bosskampf','Quellen'],
 'wmc-pa-01':['Theorie-Lernlektionen','QuizArena – Fix positiv','QuizArena – Positiv und mehr','Bosskampf','Quellen'],
 'bwm-test-02':['Lernakademie','Offene Fragen','Buchbeispiele','Cheat Sheet','Bosskampf','Quellen'],
 'nscs-smue-02':['Lernakademie','Lehrerfragen','Quiz','Baukasten','Cheat Sheet','Bosskampf','Quellen']
};
export function learningChapter(trainer:TrainerDef):LearningChapter{
 return {id:trainer.id,worldId:trainer.subjectId,trainerId:trainer.id,title:learningPackageMetadata(trainer).topic,modes:MODES[trainer.id]||[]};
}
export function learningAssessment(trainer:TrainerDef):LearningAssessment{
 return {id:trainer.id,worldId:trainer.subjectId,trainerId:trainer.id,chapterIds:[learningChapter(trainer).id],kind:learningPackageMetadata(trainer).kind,date:trainer.examDate};
}
export function chapterRoute(trainer:TrainerDef):string{return '/learning/'+trainer.subjectId+'/'+learningChapter(trainer).id;}
export function assessmentRoute(trainer:TrainerDef):string{return '/learning/'+trainer.subjectId+'/assessment/'+learningAssessment(trainer).id;}
export function findLearningTrainer(trainers:readonly TrainerDef[],id:string):TrainerDef|undefined{return trainers.find(t=>t.id===id&&!!t.path);}

// One catalog rule for the route guard and directory. No persisted state is changed.
export function hasLearningWorld(trainers:readonly TrainerDef[],id:string):boolean{
 return trainers.some(t=>t.subjectId===id&&!!t.path);
}
export function orderLearningWorlds(worlds:readonly LearningWorld[],trainers:readonly TrainerDef[]):LearningWorld[]{
 const pinned:Record<string,number>={nawi:0,dsai:1,pos:2,mat:3,wmc:4,nscs:5,bwm:6};
 const position=(s:LearningWorld)=>pinned[s.id]??(100+worlds.indexOf(s));
 return [...worlds].sort((a,b)=>Number(hasLearningWorld(trainers,b.id))-Number(hasLearningWorld(trainers,a.id))||position(a)-position(b));
}
export function filterLearningWorlds(worlds:readonly LearningWorld[],group:string,search:string):LearningWorld[]{
 const term=search.toLowerCase().trim();
 return worlds.filter(s=>(group==='Alle'||s.group===group)&&
  (s.name+' '+s.short+' '+s.desc+' '+worldName(s)).toLowerCase().includes(term));
}
