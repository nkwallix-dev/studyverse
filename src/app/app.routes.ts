import { Routes } from '@angular/router';
import { LEGACY_HASHES } from './layout/page-routes';
// Lazy URL anchors; existing feature views are projected through page-routes.ts.
const surface=()=>import('./layout/route-surface.component').then(m=>m.RouteSurfaceComponent);
export const routes:Routes=[
 {path:'',pathMatch:'full',loadComponent:surface},
 {path:'learning/:worldId/assessment/:assessmentId',loadComponent:surface},
 {path:'learning/:worldId/:chapterId',loadComponent:surface},
 {path:'learning/:worldId',loadComponent:surface},
 {path:'learning',loadComponent:surface},
 {path:'shop',loadComponent:surface},
 {path:'locker/:category',loadComponent:surface},
 {path:'locker',loadComponent:surface},
 {path:'season/:seasonId',loadComponent:surface},
 {path:'season',loadComponent:surface},
 {path:'companions/:companionId/:section',loadComponent:surface},
 {path:'companions/:companionId',loadComponent:surface},
 {path:'companions',loadComponent:surface},
 {path:'play/:companionId/:section',loadComponent:surface},
 {path:'play/:companionId',loadComponent:surface},
 {path:'profile/:section',loadComponent:surface},
 {path:'profile',loadComponent:surface},
 {path:'community',loadComponent:surface},
 // Hash-only navigation in the already-running app also resolves old links.
 ...Object.entries(LEGACY_HASHES).filter(([alias,target])=>alias!==target.slice(1)).map(([path,redirectTo])=>({path,redirectTo,pathMatch:'full' as const})),
 {path:'**',redirectTo:''}
];
