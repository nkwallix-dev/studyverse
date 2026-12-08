import type { TrainerDef } from '../../trainer-registry';
export interface Subject { id:string; short:string; name:string; icon:string; group:string; color:string; desc:string; }
export const SUBJECTS:Subject[]=[
  {id:'wmc',short:'WMC',name:'Website Design & Mobile Computing',icon:'🌐',group:'Informatik',color:'#ffad66',desc:'Webverse · Angular, Signals, Signal Forms, HTTP und Routing.'},
  {id:'bwm',short:'BWM',name:'Betriebswirtschaft',icon:'📊',group:'Wirtschaft',color:'#ffd18d',desc:'Unternehmen, Märkte und wirtschaftliche Entscheidungen.'},
  {id:'ggp',short:'GGP',name:'Geschichte',icon:'🏛️',group:'Gesellschaft',color:'#ffbca9',desc:'Geschichte, Politik und Gesellschaft.'},
  {id:'pos',short:'POS',name:'C# Programmieren',icon:'💻',group:'Informatik',color:'#9dc3ff',desc:'C#, WPF, Algorithmen und Softwareentwicklung.'},
  {id:'mat',short:'AM',name:'Mathematik',icon:'🧮',group:'Naturwissenschaften',color:'#51b879',desc:'Differential- und Integralrechnung, Graphen, Handrechnen und Prüfungsvorbereitung.'},
  {id:'dbi',short:'DBI',name:'Datenbanken',icon:'🗄️',group:'Informatik',color:'#88e4eb',desc:'SQL, T-SQL, Datenmodelle und Abfragen.'},
  {id:'nscs',short:'NSCS',name:'Netzwerktechnik',icon:'🌐',group:'Informatik',color:'#a9dcff',desc:'Netzwerke, Routing, Firewall und Security.'},
  {id:'dsai',short:'DSAI',name:'Data Science & AI',icon:'🤖',group:'Informatik',color:'#c5a2ff',desc:'Data Science, künstliche Intelligenz und Machine Learning.'},
  {id:'nawi',short:'NAWI',name:'Chemie',icon:'🧪',group:'Naturwissenschaften',color:'#8bffc7',desc:'Kohlenwasserstoffe, Formeln, Reaktionen und mehr.'},
  {id:'syp',short:'SYP',name:'Systemplanung & Projektentwicklung',icon:'🖥️',group:'Informatik',color:'#8fe9ff',desc:'Systemarchitektur, Cloud, Planung und Projekte.'}
];

// Fachwelten are permanent. A trainer is a learning package with an optional exam date;
// a past exam date does not expire its content or change its identity/save key.
export type LearningPackageKind='test'|'practical'|'schoolwork';
export interface LearningPackageMetadata {kind:LearningPackageKind;topic:string;}
const PACKAGE_METADATA:Readonly<Record<string,LearningPackageMetadata>>={
 'nawi-test-01':{kind:'test',topic:'Kohlenwasserstoffe, Formeln und Reaktionen'},
 'nawi-test-02':{kind:'test',topic:'Fossile Rohstoffe'},
 'dsai-test-01':{kind:'test',topic:'Data Science & AI'},
 'pos-pa-01':{kind:'practical',topic:'C# und Threading'},
 'maths-sa-01':{kind:'schoolwork',topic:'Differential- und Integralrechnung'},
 'wmc-pa-01':{kind:'practical',topic:'Angular'}
};
export function learningPackageMetadata(trainer:TrainerDef):LearningPackageMetadata{
 return PACKAGE_METADATA[trainer.id]??{kind:trainer.id.includes('-pa-')?'practical':trainer.id.includes('-sa-')?'schoolwork':'test',topic:trainer.subtitle};
}
export function packageKindLabel(kind:LearningPackageKind):string{
 return kind==='practical'?'Praktische Arbeit':kind==='schoolwork'?'Schularbeit':'Test';
}
export function packagesForWorld(trainers:readonly TrainerDef[],id:string):TrainerDef[]{
 return trainers.filter(t=>t.subjectId===id&&!!t.path);
}
