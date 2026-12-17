export interface AssessmentSummary {version:1;tasksDone:number;tasksTotal:number;boss:number|null}
export interface AssessmentCourse {id:string;done:number;total:number;percent:number;assessment?:AssessmentSummary}
export interface ShowcaseAssessment {id:string;done:number;total:number;tasksDone:number;tasksTotal:number;boss:number|null;published:boolean;percent:number}
export function assessmentPercent(done:number,total:number,tasksDone:number,tasksTotal:number,boss:number|null):number;
export function assessmentProgress(id:string,snapshot:unknown):AssessmentCourse|null;
export function collectAssessmentProgress<T extends {id:string;path:string}>(trainers:readonly T[],snapshot:(t:T)=>unknown):AssessmentCourse[];
export function validateAssessment(id:string,done:number,total:number,raw:unknown):AssessmentSummary|undefined;
export function showcaseAssessments(trainers:readonly {id:string;path:string}[],published:readonly AssessmentCourse[],completedOnly:boolean):ShowcaseAssessment[];
export function currentAssessmentCatalog(courses:unknown):boolean;
export function assessmentsFromSnapshot(snapshot:unknown):AssessmentCourse[];
