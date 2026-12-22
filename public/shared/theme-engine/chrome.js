// One chrome rule per design, derived from the registry; no layout or equipment changes.
const progressPatterns={
 plain:'linear-gradient(transparent,transparent)',
 scale:'repeating-linear-gradient(90deg,transparent 0 9px,#102b244d 9px 10px)',
 crystal:'repeating-linear-gradient(135deg,#ffffff33 0 5px,transparent 5px 12px,#ffffff55 12px 13px)',
 ruler:'repeating-linear-gradient(90deg,transparent 0 11px,#173b6299 11px 12px)',
 packets:'repeating-linear-gradient(90deg,transparent 0 13px,#10262d 13px 15px)',
 chalk:'repeating-linear-gradient(176deg,transparent 0 2px,#234b363d 2px 3px)',
 stars:'radial-gradient(circle at 5px 4px,#ffffffaa 0 1px,transparent 1.5px)',
 pearls:'radial-gradient(circle at 7px 50%,#fff8 0 4px,transparent 4.5px)',
 oven:'repeating-linear-gradient(0deg,#ffffff22 0 1px,transparent 1px 5px)',
 code:'repeating-linear-gradient(90deg,transparent 0 5px,#031508 5px 7px)',
 nodes:'radial-gradient(circle at 7px 50%,#ffedcd 0 2.8px,#332d52 3px 4px,transparent 4.5px)',
 ink:'repeating-linear-gradient(175deg,transparent 0 4px,#513a2826 4px 5px)',
 lava:'repeating-linear-gradient(125deg,#78230d66 0 2px,transparent 2px 14px)',
 blocks:'repeating-linear-gradient(90deg,transparent 0 6px,#090b0a 6px 9px)',
 hazard:'repeating-linear-gradient(125deg,transparent 0 7px,#170d20aa 7px 11px)',
 boost:'repeating-linear-gradient(120deg,transparent 0 12px,#160a28aa 12px 16px)',
 pixels:'repeating-linear-gradient(90deg,transparent 0 8px,#190c24 8px 10px)',
 sunset:'repeating-linear-gradient(0deg,#1b0e244d 0 1px,transparent 1px 3px)',
 editor:'repeating-linear-gradient(90deg,transparent 0 15px,#14172288 15px 17px)',
 peppermint:'repeating-linear-gradient(130deg,#d52243 0 5px,transparent 5px 10px)',
 diagonal:'repeating-linear-gradient(120deg,transparent 0 7px,#1c1d2299 7px 10px)'
};
export function chromeRules(themes){
 const defaults={
 base:{bg:'#080d1c',sidebar:'#0d1123',card:'#151b30',card2:'#101629',border:'#29314c',text:'#eef0ff',muted:'#a1a6c3',accent:'#ac90ff',accent2:'#7cf0e6',glow:'#6040dc'},
 gold:{bg:'#11100c',sidebar:'#1a160d',card:'#29231a',card2:'#1c1710',border:'#64512e',text:'#fff6db',muted:'#c3cbe0',accent:'#ffda76',accent2:'#e8bd5e',glow:'#b49342'},
 ocean:{bg:'#071b29',sidebar:'#0a2332',card:'#123047',card2:'#0d2738',border:'#2e6074',text:'#e8faff',muted:'#c3cbe0',accent:'#71f0ce',accent2:'#71c0f9',glow:'#2cabc2'},
 chem_reactor:{bg:'#041910',sidebar:'#062116',card:'#103126',card2:'#09271b',border:'#326b4a',text:'#effff1',muted:'#a8cfb9',accent:'#77f8a6',accent2:'#e1ff93',glow:'#1cc07a'}
 };
 const tokens=p=>Object.entries(p).map(([k,v])=>'--'+k+':'+v).join(';');
 const fallback=`[data-sv-context]{${tokens(defaults.base)};color:var(--text);background:var(--card)}`;
 const contexts=Object.entries(themes).map(([id,t])=>{
  const p=t.palette||defaults[id];if(!p)return '';
  const own=`[data-sv-context][data-theme="${id}"]{${tokens(p)};color:var(--text);background:var(--card)}`;
  if(!t.palette)return own;
  const glow=p.glow||p.accent, hero=`radial-gradient(ellipse at 82% 24%,${glow}45,transparent 58%),linear-gradient(120deg,${p.sidebar},${p.card} 60%,${p.bg})`;
  const aliases={bg2:p.sidebar,side:p.sidebar,'sidebar-bg':p.sidebar,panel:p.card,panel2:p.card2,surface:p.card,surface2:p.card2,surface3:p.border,ink:p.text,aqua:p.accent2,mint:p.accent2,violet:p.accent,pink:p.accent,white:p.text};
  // --sidebar is a width in Chemverse; never override it in trainers.
  const verse={...p,...aliases};delete verse.sidebar;
  return own+`\n.universe.universe[data-theme="${id}"]{${tokens(p)};--theme-hero:${hero}}\nbody.studyverse-cosmetics[data-theme="${id}"]{${tokens(verse)};--theme-hero:${hero}}\nbody.sv-kenny-theme[data-theme="${id}"]{${tokens(verse)}}`;
 }).join('\n');
 return fallback+'\n'+contexts+'\n'+Object.entries(themes).filter(([,t])=>t.material!=='palette').map(([id,t])=>{
  const p=t.palette,light=['sakura','paper'].includes(id),ink=t.buttonInk||'#111114';
  const fill=light?p.accent2:p.accent;
  const pattern=progressPatterns[t.progress];
  const size=['stars','pearls','nodes'].includes(t.progress)?'14px 100%,100% 100%':'auto';
  const radius=t.buttonRadius??3;
  const selector=`[data-sv-chrome="${id}"],[data-sv-design="${id}"]`;
  return `${selector}{--sv-ink:${ink};--sv-button:${fill};--sv-accent:${p.accent};--sv-track:${p.card2};--sv-edge:${p.border};--sv-text:${p.text};--sv-radius:${radius}px;--sv-progress:${pattern},linear-gradient(90deg,${p.accent},${p.accent2});--sv-progress-size:${size};--sv-scroll:${p.accent};--sv-scroll-track:${p.card2}}`;
 }).join('\n');
}
