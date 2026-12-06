import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { normalizeLegacyHash } from './app/layout/page-routes';
if(!new URLSearchParams(window.location.search).has('kenny-panel')){
 const hash=window.location.hash;
 if(hash&&!hash.startsWith('#/'))window.history.replaceState(null,'',window.location.pathname+window.location.search+'#'+normalizeLegacyHash(hash));
}
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
