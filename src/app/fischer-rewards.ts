import type { ShopItem } from './shop-items';
import type { AchievementDef } from './trainer-registry';

export const FISCHER_HINT = 'Manche Erinnerungen an Professor Fischer verbergen sich nicht in seinen Folien, sondern in deinem Spind. Vielleicht solltest du einmal alles zusammenbringen, was dich an ihn erinnert.';
export const FISCHER_ACHIEVEMENT: AchievementDef = {
  id: 'fischer-underestimated', icon: '♛',
  title: 'Unterschätze niemals, jemals jemand. Unterschätze den Mann.',
  description: 'Das Geheimnis von Professor Fischer entdeckt.',
  metric: 'boss', target: 1, reward: 200
};
const claimId = 'nawi-test-02:' + FISCHER_ACHIEVEMENT.id;
const titleId = 'chem_title_underestimated';
export function sharedFischerProgress(saves: Record<string, unknown>[]): number {
  return Math.max(0, ...saves.map(s => typeof s['bestBoss'] === 'number' && Number.isFinite(s['bestBoss']) && s['bestBoss'] >= 0 && s['bestBoss'] <= 100 ? s['bestBoss'] : 0));
}
export function itemInChemDrop(item: Pick<ShopItem,'id'|'drop'>, drop: string): boolean {
  return item.drop === drop || (item.id === 'title_chaos' && /^nawi-test-0[1-4]$/.test(drop));
}
interface FischerProfile {
  inventory: string[];
  equipped: Record<string,string>;
  tokens: number;
  activity: {label:string;date:string;amount?:number}[];
  achievementTokenClaims?: Record<string,boolean>;
  fischerEasterEggUnlocked?: boolean;
  fischerEasterEggCompleted?: boolean;
}
export function advanceFischer(profile: FischerProfile, test2: Record<string,unknown>) {
  const unlocked = profile.fischerEasterEggUnlocked !== true && sharedFischerProgress([test2]) === 100;
  if (unlocked) profile.fischerEasterEggUnlocked = true;
  if (profile.fischerEasterEggUnlocked !== true || profile.fischerEasterEggCompleted === true ||
      !profile.inventory.includes('pizza') || !profile.inventory.includes('title_chaos') ||
      profile.equipped['theme'] !== 'pizza' || profile.equipped['title'] !== 'title_chaos') {
    return {unlocked, completed:false, paid:0};
  }
  profile.fischerEasterEggCompleted = true;
  profile.inventory = [...new Set([...profile.inventory,titleId])];
  const ledger = profile.achievementTokenClaims ??= {};
  const paid = ledger[claimId] ? 0 : FISCHER_ACHIEVEMENT.reward;
  ledger[claimId] = true;
  if (paid) {
    profile.tokens += paid;
    profile.activity = [{label:'🏆 '+FISCHER_ACHIEVEMENT.title+' · ChemVerse 2. Test',date:new Date().toISOString(),amount:paid},...profile.activity].slice(0,30);
  }
  return {unlocked, completed:true, paid};
}
