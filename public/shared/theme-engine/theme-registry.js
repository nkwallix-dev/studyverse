import {razor} from './themes/razor-syntax.js';
 const freezeEntries=entries=>Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,value])=>[id,Object.freeze(value)])));
 const themes=freezeEntries(Object.fromEntries(["base","gold","ocean","chem_reactor","net_theme","web_theme","christmas_candy","neon","pizza","cosmic","arcade","lava","frost","sakura","matrix","sunset","paper","hologram","blueprint","dsai_neural","dsai_terminal","maths_chalk","sharp_theme","sharp_cutline"].map(id=>[id,id==='sharp_cutline'?razor:{
  geometry:'rounded',radius:12,cut:14,material:'palette',focus:'native',
  progress:'legacy',scrollbar:'legacy'
 }])));
 const frames=freezeEntries({
  "none": {
    "kind": "none",
    "color": "",
    "width": 1
  },
  "gold": {
    "kind": "solid",
    "color": "#e3bd5a",
    "width": 2
  },
  "legend": {
    "kind": "double",
    "color": "#ffe29d",
    "width": 2,
    "glow": "#ffd969"
  },
  "glow": {
    "kind": "glow",
    "color": "#91ffec",
    "width": 2,
    "glow": "#72ffdf"
  },
  "pixel": {
    "kind": "pixel",
    "color": "#b68bff",
    "secondary": "#63d2db",
    "width": 2
  },
  "dashed": {
    "kind": "dashed",
    "color": "#c69fea",
    "width": 2
  },
  "prism": {
    "kind": "gradient",
    "color": "#f28ddd",
    "secondary": "#76eee5",
    "third": "#ffc17c",
    "width": 3
  },
  "safety": {
    "kind": "safety",
    "color": "#ffde4c",
    "secondary": "#24202b",
    "width": 4
  },
  "dataframe": {
    "kind": "ticks",
    "color": "#58d7e4",
    "width": 2
  },
  "neural": {
    "kind": "nodes",
    "color": "#bf8aff",
    "secondary": "#71e6ff",
    "width": 2,
    "glow": "#be7dff"
  },
  "soft": {
    "kind": "soft",
    "color": "#b3cafb",
    "width": 2
  },
  "glass": {
    "kind": "glass",
    "color": "#e3efff",
    "secondary": "#86e6ff",
    "width": 2
  },
  "kenny_fossil": {
    "kind": "ridge",
    "color": "#ead4ab",
    "secondary": "#897655",
    "width": 2
  },
  "maths_axes": {
    "kind": "axes",
    "color": "#8bcd9e",
    "secondary": "#397c53",
    "width": 2
  },
  "maths_fibonacci": {
    "kind": "spiral",
    "color": "#c4dc8d",
    "secondary": "#98ca75",
    "width": 2
  },
  "christmas_icicles": {
    "kind": "icicles",
    "color": "#a9e3ff",
    "secondary": "#e4faff",
    "width": 2,
    "glow": "#80cfff"
  },
  "web_brackets": {
    "kind": "brackets",
    "color": "#eea264",
    "width": 2
  },
  "net_packet_frame": {
    "kind": "packets",
    "color": "#54d9f5",
    "secondary": "#16a5d6",
    "width": 2
  }
});
 const aliases=Object.freeze({"goldframe":"gold","chem_safety":"safety","dsai_dataframe":"dataframe","dsai_prism":"neural","g_soft_frame":"soft"});
 const roles=Object.freeze(['frame-thumbnail','card','panel','profile','preview']);
 const has=(map,id)=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(map,id);
 function resolve(theme,frame){
  const themeId=has(themes,theme)?theme:'base';
  const alias=has(aliases,frame)?aliases[frame]:frame;
  const frameId=has(frames,alias)?alias:'none';
  return {themeId,frameId,theme:themes[themeId],frame:frames[frameId]};
 }

export {themes,frames,aliases,roles,resolve};
