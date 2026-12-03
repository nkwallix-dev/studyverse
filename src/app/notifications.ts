export interface NoticeEvent { id:string; date:string; title:string; detail:string; group:string; importance:'special'|'normal'; target:'profile'|'shop'|'locker'|'designer'|'companions'|'season'|'skill'|'none'; item:string; icon:string; read:boolean; }
export type NoticeInput=Pick<NoticeEvent,'id'|'title'|'importance'|'target'> & Partial<Omit<NoticeEvent,'id'|'title'|'importance'|'target'>>;
interface NoticeModel {merge(...lists:unknown[]):NoticeEvent[];add(list:unknown,event:NoticeInput):NoticeEvent[];mark(list:unknown,id:string|null):NoticeEvent[];fit<T extends {profile:Record<string,unknown>}>(snapshot:T,max?:number):T;}
export const notices=(globalThis as unknown as {STUDYVERSE_NOTIFICATIONS:NoticeModel}).STUDYVERSE_NOTIFICATIONS;
