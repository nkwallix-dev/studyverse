import type { DashboardNews } from './dashboard.model';
import releases from '../../../../public/shared/patch-notes.json';
// One release catalog for dashboard, Angular inbox and standalone trainers.
// Add stable IDs only for changes included in the deployed release.
export interface PatchNote extends DashboardNews {changes:string[];}
export const PATCH_NOTES:readonly PatchNote[]=releases;
export const DASHBOARD_NEWS:readonly DashboardNews[]=PATCH_NOTES;
export function publishedPatches(today:string){return PATCH_NOTES.filter(p=>p.published<=today).slice().sort((a,b)=>b.published.localeCompare(a.published)||b.id.localeCompare(a.id));}
