/** Each trainer contributes a drop; the global catalog contains only general STUDYVERSE cosmetics. */
export type ShopMetric = 'academy' | 'book' | 'descriptor' | 'quiz' | 'draw' | 'reaction' | 'boss' | 'sorter' | 'pipeline' | 'forecast' | 'fossilQuiz' | 'chemLesson' | 'chemQuiz' | 'chemWorkshop' | 'chemLab' | 'webFix' | 'webPlus';
export interface ShopRequirement { metric: ShopMetric; value: number }
export interface ShopDrop {id:string;icon:string;title:string;subtitle:string;description:string;status:'live'|'upcoming'}
export interface ShopItem {
  id:string;kind:string;icon:string;name:string;cost:number;desc:string;group:string;
  level?:number;bg?:string;equip?:string;
  drop:'global'|string;requirement?:ShopRequirement;
}
type UnpricedItem=Omit<ShopItem,'cost'>;
/** Shared price rules; adding a new Verse item needs no hand-picked TT amount. */
export function itemPrice(item:UnpricedItem):number {
  if(item.drop==='christmas-2026')return 0;
  if(item.id==='chem_fossil_title'||item.id==='net_professor'||item.id==='chem_title_underestimated'||item.id==='web_title_pilhar')return 0;
  if(item.id==='cosmic')return 1000;
  if(item.drop==='community')return 500;
  if(item.drop==='global'){
    const base:Record<string,number>={theme:400,atm:200,frame:200,avatar:200,title:300,font:200,banner:300,fx:200};
    const level=item.level||1;
    return (base[item.group]||200)+(level>=17?400:level>=12?300:level>=7?100:0);
  }
  if(item.group==='title'&&item.requirement?.metric==='boss')return item.requirement.value>=100?1200:800;
  if(item.group==='theme'&&item.requirement?.metric==='draw'&&item.requirement.value>=5)return 900;
  if(item.group==='frame'&&item.requirement?.metric==='draw'&&item.requirement.value>=40)return 500;
  const price:Record<string,number>={theme:800,atm:300,frame:300,avatar:200,title:300,font:300,banner:300,fx:200};
  return price[item.group]||300;
}
export const SHOP_DROPS:ShopDrop[]=[
  {id:'bwm-test-02',icon:'📊',title:'BWMVerse · 2. Test',subtitle:'BWM · Rechnungsabgrenzung',description:'Cosmetics für kleine Bilanzprofis.',status:'live'},
  {id:'nscs-smue-02',icon:'⌘',title:'NetVerse · 2. SMÜ',subtitle:'NSCS · E-Mail & VPN',description:'Cosmetics für Netzwerkprofis.',status:'live'},
  {id:'wmc-pa-01',icon:'🌐',title:'WebVerse · Angular Theorie',subtitle:'WMC · 2 Quiz-Arenen',description:'Belohnungen für Theorie-Lektionen, Quiz und Bosskampf.',status:'live'},
  {id:'global',icon:'🌐',title:'STUDYVERSE Essentials',subtitle:'Profil-Level',description:'Globale Cosmetics, freigeschaltet durch dein Profil-Level.',status:'live'},
  {id:'community',icon:'🤝',title:'Community',subtitle:'Themes aus der Community',description:'Cosmetics aus der STUDYVERSE-Community.',status:'live'},
  {id:'nawi-test-01',icon:'🧪',title:'ChemVerse 1. Test',subtitle:'Lernfortschritt',description:'ChemVerse-Cosmetics durch Lernziele freischalten.',status:'live'},
  {id:'nawi-test-02',icon:'🛢️',title:'ChemVerse 2. Test',subtitle:'Organische Chemie',description:'Belohnungen aus Quiz, Lernakademie, Werkstatt und Laboren.',status:'live'},
  {id:'nawi-test-03',icon:'🧪',title:'ChemVerse 3. Test',subtitle:'Archiv',description:'Für einen zukünftigen Test reserviert.',status:'upcoming'},
  {id:'nawi-test-04',icon:'🧪',title:'ChemVerse 4. Test',subtitle:'Archiv',description:'Für einen zukünftigen Test reserviert.',status:'upcoming'},
  {id:'dsai-test-01',icon:'🤖',title:'DsaiVerse · 1. Test',subtitle:'Lernfortschritt',description:'DsaiVerse-Cosmetics durch Lernziele freischalten.',status:'live'},
  {id:'pos-pa-01',icon:'♯',title:'SharpVerse · 1. PA',subtitle:'C# · Threads · WPF',description:'SharpVerse-Cosmetics durch Lernziele freischalten.',status:'live'},
  {id:'maths-sa-01',icon:'∫',title:'MathsVerse · 1. SA',subtitle:'AM · Ableitungen & Integrale',description:'MathsVerse-Cosmetics mit Mathematik statt Galaxy: grüne Designs und händische Aufgaben.',status:'live'}
];
export const SHOP_ITEMS:ShopItem[]=([
{id:'bwm_mouse',kind:'avatar',icon:'🐭',name:'Bilanzmaus',desc:'Eine kleine Buchhaltungsmaus mit runder Brille, goldenem Schal und Rechnungsbuch.',group:'avatar',drop:'bwm-test-02',requirement:{metric:'academy',value:2}},
{id:'bwm_balance_banner',kind:'banner',icon:'📊',name:'Goldene Bilanz',desc:'Ein gemütliches Rechnungswesen-Studio in Smaragdgrün und Gold.',group:'banner',equip:'bwm_balance',drop:'bwm-test-02',requirement:{metric:'academy',value:10}},
{id:'bwm_head_title',kind:'title',icon:'♛',name:'Abteilungsvorständin',desc:'100 % im BWMVerse-Bosskampf. Die Abteilung gehört dir.',group:'title',drop:'bwm-test-02',requirement:{metric:'boss',value:100}},
{id:'net_professor',kind:'avatar',icon:'🦊',name:'Professor Fuxreiter',desc:'Der Professor reitet auf einem Fuchs. Belohnung für 100 % im Bosskampf.',group:'avatar',drop:'nscs-smue-02',requirement:{metric:'boss',value:100}},
{id:'net_theme',kind:'theme',icon:'⌘',name:'Cyber Grid',desc:'Petrol, Stahlblau und Cyan für leuchtende Datenlinien.',group:'theme',bg:'linear-gradient(135deg,#10262D,#20464F 65%,#55DFE5)',drop:'nscs-smue-02',requirement:{metric:'academy',value:5}},
{id:'net_packet_frame',kind:'frame',icon:'▦',name:'Datenpaket-Rahmen',desc:'Cyanfarbene technische Ecken und Datenlinien.',group:'frame',equip:'net_packet_frame',drop:'nscs-smue-02',requirement:{metric:'draw',value:3}},
{id:'net_title_protocol',kind:'title',icon:'⌘',name:'Protokollprofi',desc:'Titel für alle, die 20 NetVerse-Quizfragen gemeistert haben.',group:'title',drop:'nscs-smue-02',requirement:{metric:'quiz',value:20}},
{"id":"web_avatar_bug","kind":"avatar","icon":"🐞","name":"Debug-Bug","desc":"Ein kleiner orangefarbener Marienkäfer mit Code-Augen und Kopfhörern.","group":"avatar","requirement":{"metric":"webFix","value":1},"drop":"wmc-pa-01"},
{"id":"web_theme","kind":"theme","icon":"⌘","name":"Amber Terminal","desc":"Dunkler Editor mit warmem Amber, korallroten und türkisen Syntax-Akzenten.","group":"theme","bg":"linear-gradient(130deg,#171822,#503123 70%,#df884d)","requirement":{"metric":"academy","value":3},"drop":"wmc-pa-01"},
{"id":"web_diff","kind":"atm","icon":"±","name":"Git Diff","desc":"Grüne und rote Diff-Zeilen nach sechs richtigen Grundfragen.","group":"atm","requirement":{"metric":"webFix","value":6},"drop":"wmc-pa-01","equip":"web_diff"},
{"id":"web_brackets","kind":"frame","icon":"[ ]","name":"Code Brackets","desc":"Editor-Klammern nach zwölf richtigen Fragen in Positiv und mehr.","group":"frame","requirement":{"metric":"webPlus","value":12},"drop":"wmc-pa-01","equip":"web_brackets"},
{"id":"web_mono","kind":"font","icon":"⌨","name":"Developer Mono","desc":"Monospace wie im Code-Editor.","group":"font","requirement":{"metric":"academy","value":2},"drop":"wmc-pa-01","equip":"web_mono"},
{"id":"web_pipeline","kind":"banner","icon":"↗","name":"Deploy successful","desc":"Leuchtende Pipeline für 25 richtige Detailfragen in Positiv und mehr.","group":"banner","requirement":{"metric":"webPlus","value":25},"drop":"wmc-pa-01","equip":"web_pipeline"},
{"id":"web_signal_fx","kind":"extra","icon":"⚡","name":"Signal Burst","desc":"Elektrische Signal-Impulse für 18 richtige Fragen in Positiv und mehr.","group":"fx","requirement":{"metric":"webPlus","value":18},"drop":"wmc-pa-01","equip":"web_signal_fx"},
{"id":"web_title_pilhar","kind":"title","icon":"♛","name":"Professor Pilhar","desc":"Prestige-Titel für 100 % im Theorie-Bosskampf. Dauerhaft und kostenlos.","group":"title","requirement":{"metric":"boss","value":100},"drop":"wmc-pa-01"},
{id:'chem_fossil_title',kind:'title',icon:'🛢️',name:'Fossiler Chemiker',desc:'Beantworte alle Quizfragen der Erdölaufbereitung mindestens einmal richtig. Gratis.',group:'title',drop:'nawi-test-02',requirement:{metric:'fossilQuiz',value:37}},
{id:'chem_refinery_font',kind:'font',icon:'Aa',name:'Refinery',desc:'Industrielle, kompakte Typografie.',group:'font',equip:'refinery',drop:'nawi-test-02',requirement:{metric:'chemQuiz',value:10}},
{id:'chem_oil_film_fx',kind:'extra',icon:'◉',name:'Ölfilm',desc:'Irisierender Flüssigkeitsfilm bei richtigen Antworten.',group:'fx',equip:'chem_oil_film',drop:'nawi-test-02',requirement:{metric:'chemLab',value:25}},
{id:'christmas_candy',kind:'theme',icon:'🍬',name:'Zuckerstange',desc:'Weihnachtsgeschenk 2026.',group:'theme',drop:'christmas-2026',bg:'linear-gradient(135deg,#a71930,#fff4ed)'},
{id:'christmas_snowflakes',kind:'atm',icon:'❄️',name:'Weihnachtliche Flocken',desc:'Filigrane, langsam fallende Schneekristalle in Weiß und Eisblau. Weihnachtsgeschenk 2026.',group:'atm',drop:'christmas-2026'},
{id:'christmas_gluhwein_title',kind:'title',icon:'☕',name:'Glühwein Enjoyer',desc:'Weihnachtsgeschenk 2026.',group:'title',drop:'christmas-2026'},
{id:'christmas_icicles',kind:'frame',icon:'❄️',name:'Eiszapfen',desc:'Frostiger Rahmen mit kleinen herabhängenden Eiszapfen. Weihnachtsgeschenk 2026.',group:'frame',drop:'christmas-2026'},
{id:'christmas_fireplace',kind:'banner',icon:'🎄',name:'Weihnachtskamin',desc:'Weihnachtsgeschenk 2026.',group:'banner',equip:'christmas_fireplace',drop:'christmas-2026'},
{id:'neon',kind:'theme',icon:'🟢',name:'Toxic Neon',desc:'Elektrischer Farbverlauf von sattem Violett bis leuchtendem Giftgrün.',group:'theme',bg:'linear-gradient(135deg,#170D20,#382047 65%,#B0F744)',drop:'nawi-test-03',requirement:{metric:'academy',value:3}},
{id:'pizza',kind:'theme',icon:'🍕',name:'Lehrer-Pizza',desc:'Goldgelbe Cheeseboard-Hölle. Wer bestellt den Stoff?',group:'theme',bg:'linear-gradient(135deg,#301C13,#5B3520 65%,#FFBD54)',drop:'nawi-test-01',requirement:{metric:'academy',value:4}},
{id:'cosmic',kind:'theme',icon:'🌌',name:'Galaxy',desc:'Legendäres galaktisches Theme. Ein teures Prestige-Upgrade für dein gesamtes STUDYVERSE.',group:'theme',bg:'linear-gradient(135deg,#140D29,#382052 65%,#C18BFF)',drop:'global',level:20},
{id:'arcade',kind:'theme',icon:'🕹️',name:'1987 Arcade',desc:'Cyberpink und Spielfeldraster aus dem Automaten.',group:'theme',bg:'linear-gradient(125deg,#4d125f,#ff32c1,#00dabe)',drop:'global',level:19},
{id:'lava',kind:'theme',icon:'🌋',name:'Reaktor-Kern',desc:'Vulkanischer Reaktor voller Glut und Flammen. Jetzt als globales Level-13-Theme.',group:'theme',bg:'linear-gradient(135deg,#210D09,#502116 65%,#FF7730)',drop:'global',level:13},
{id:'graphite',kind:'theme',icon:'◻️',name:'Graphit',desc:'Ruhiges Schwarz, klare Flächen und Weiß als einziger Akzent.',group:'theme',bg:'linear-gradient(135deg,#0B0B0C,#161618 65%,#2C2C30)',drop:'community'},
{id:'frost',kind:'theme',icon:'❄️',name:'Absolute Null',desc:'Tiefes Eisblau mit frostigen, fast weißen Akzenten.',group:'theme',bg:'linear-gradient(135deg,#080F20,#172B43 65%,#A5E8FF)',drop:'global',level:12},
{id:'sakura',kind:'theme',icon:'🌸',name:'Kawaii',desc:'Helles Pastellrosa, Erdbeermilch und Cremeweiß.',group:'theme',bg:'linear-gradient(135deg,#FCE7F1,#FFF3F8 65%,#C84282)',drop:'community'},
{id:'matrix',kind:'theme',icon:'💾',name:'Matrix.EXE',desc:'Tiefschwarz, Giftgrün, laufende Code-Atmosphäre.',group:'theme',bg:'linear-gradient(135deg,#031508,#103A1C 65%,#46FF68)',drop:'global',level:16},
{id:'sunset',kind:'theme',icon:'🌅',name:'Vaporwave Sunset',desc:'Sonnenuntergang mit Neon-Himmel und Retro-Energie.',group:'theme',bg:'linear-gradient(125deg,#47115e,#e56d77,#ffbd64)',drop:'global',level:18},
{id:'paper',kind:'theme',icon:'📜',name:'Professor Papier',desc:'Komplett anderes Design: helles Papier, Tinte und Notizbuch.',group:'theme',bg:'linear-gradient(135deg,#EFE0C1,#FAEED6 65%,#934F32)',drop:'nawi-test-04',requirement:{metric:'academy',value:5}},
{id:'hologram',kind:'theme',icon:'🧬',name:'Holo-Labor',desc:'Türkis glasige Terminals, wissenschaftliches Zukunftslabor.',group:'theme',bg:'linear-gradient(135deg,#10132B,#252F52 65%,#37E5EE)',drop:'nawi-test-02',requirement:{metric:'boss',value:80}},
{id:'blueprint',kind:'theme',icon:'📐',name:'Blaupausen-Design',desc:'Helleres technisches Blau mit eisblauen Linien wie ein klassischer Bauplan.',group:'theme',bg:'linear-gradient(135deg,#173B62,#2B5B8A 65%,#8CD5FF)',drop:'global',level:8},
{id:'ionstorm',kind:'atm',icon:'⚡',name:'Ionengewitter',desc:'Geladene Ionenbahnen aus dem ChemVerse-Drop. Freischaltung durch Lernlektionen.',group:'atm',drop:'nawi-test-04',requirement:{metric:'academy',value:4}},
{id:'stars',kind:'atm',icon:'✨',name:'Sternenhimmel',desc:'Funkelnde Sternpunkte über deiner gesamten App.',group:'atm',drop:'global',level:2},
{id:'grid',kind:'atm',icon:'📊',name:'Laser-Gitter',desc:'Transparentes Sci-Fi-Gitter hinter allen Seiten.',group:'atm',drop:'global',level:4},
{id:'snow',kind:'atm',icon:'🌨️',name:'Chemie-Schnee',desc:'Langsam gleitende Schneeflocken, auch im November.',group:'atm',drop:'nawi-test-01',requirement:{metric:'academy',value:8}},
{id:'bubbles',kind:'atm',icon:'🫧',name:'Reagenzglas-Blasen',desc:'Aufsteigende, halbtransparente Bläschen.',group:'atm',drop:'nawi-test-03',requirement:{metric:'academy',value:2}},
{id:'laser',kind:'atm',icon:'🔦',name:'Laserkäfig',desc:'Bewegliche schräge Lichtbahnen durchs Labor.',group:'atm',drop:'global',level:9},
{id:'sparkles',kind:'atm',icon:'💫',name:'Zauberpartikel',desc:'Sternstaub im gesamten Hintergrund.',group:'atm',drop:'global',level:12},
{id:'confetti',kind:'atm',icon:'🎊',name:'Partyraum',desc:'Konfetti als permanente Bildschirmkulisse.',group:'atm',drop:'global',level:2},
{id:'glow',kind:'frame',icon:'💡',name:'Neon-Rahmen',desc:'Leuchtende Kanten an allen Karten.',group:'frame',drop:'global',level:5},
{id:'goldframe',kind:'frame',icon:'🏆',name:'Goldrand',desc:'Vergoldete Premium-Rahmen für ALLE 44 Code- und Transferaufgaben im SharpVerse.',group:'frame',equip:'gold',drop:'pos-pa-01',requirement:{metric:'draw',value:44}},
{id:'pixel',kind:'frame',icon:'👾',name:'Pixel-Ecken',desc:'Pixelige Retro-Ecken für alle Lernwelten, freischaltbar durch 12 SharpVerse-Codeaufgaben.',group:'frame',drop:'pos-pa-01',requirement:{metric:'draw',value:12}},
{id:'dashed',kind:'frame',icon:'📝',name:'Skriptum-Style',desc:'Skriptum-Notizrahmen nach vier DsaiVerse-Lernlektionen.',group:'frame',drop:'dsai-test-01',requirement:{metric:'academy',value:4}},
{id:'prism',kind:'frame',icon:'💎',name:'Regenbogenprisma',desc:'Farbverläufe an den Kartenkanten.',group:'frame',drop:'global',level:14},
{id:'legend',kind:'frame',icon:'⚜️',name:'Legenden-Rahmen',desc:'Legendärer, komplett goldglühender Rahmen. Freischaltbar ab Profil-Level 15; früher erworbene Versionen bleiben erhalten.',group:'frame',drop:'global',level:15},
{id:'avatar_pizza',kind:'avatar',icon:'🍕',name:'Pizza-Gehirn',desc:'Pizza als Profilkopf. Wissenschaft.',group:'avatar',drop:'nawi-test-01',requirement:{metric:'academy',value:1}},
{id:'avatar_alien',kind:'avatar',icon:'👽',name:'Alien-Genie',desc:'Ein außerirdischer Begleiter für deinen Avatar.',group:'avatar',drop:'global',level:7},
{id:'avatar_frog',kind:'avatar',icon:'🐟',name:'Laborfisch',desc:'Der Fisch weiß Bescheid.',group:'avatar',drop:'nawi-test-03',requirement:{metric:'academy',value:2}},
{id:'avatar_brain',kind:'avatar',icon:'🧠',name:'Galaxy-Brain',desc:'Sichtbarer Intelligenz-Bonus (nur optisch).',group:'avatar',drop:'global',level:17},
{id:'avatar_crown',kind:'avatar',icon:'👑',name:'Goldkrone',desc:'Goldene Krone für deinen STUDYVERSE-Charakter.',group:'avatar',drop:'global',level:10},
{id:'chem_title_underestimated',kind:'title',icon:'♛',name:'Der Unterschätzte',desc:'Ein Geheimnis aus dem zweiten ChemVerse-Test.',group:'title',drop:'nawi-test-02'},
{id:'title_chaos',kind:'title',icon:'☠️',name:'Professor Fischer',desc:'Nur für einen perfekten ChemVerse-Bosskampf mit 100 %: Unterschätz niemals jemals jemand... Unterschätz den Mann.',group:'title',drop:'nawi-test-01',requirement:{metric:'boss',value:100}},
{id:'title_pizza',kind:'title',icon:'🍕',name:'Mozzarella-Magister',desc:'Pizzastudium mit Abschluss.',group:'title',drop:'nawi-test-01',requirement:{metric:'academy',value:6}},
{id:'title_orbit',kind:'title',icon:'🪐',name:'Orbit-Gott',desc:'Der Weltraum ist dein Klassenzimmer.',group:'title',drop:'global',level:11},
{id:'title_legend',kind:'title',icon:'🧪',name:'Labor-Legende',desc:'Sieht teurer aus als eine Matura.',group:'title',drop:'nawi-test-04',requirement:{metric:'boss',value:80}},
{id:'font_mono',kind:'font',icon:'⌨️',name:'Terminal-Schrift',desc:'Alles sieht aus wie ein Hackerterminal.',group:'font',equip:'mono',drop:'global',level:3},
{id:'font_serif',kind:'font',icon:'📚',name:'Akademie-Schrift',desc:'Edles Lehrbuch-Feeling.',group:'font',equip:'serif',drop:'global',level:6},
{id:'font_comic',kind:'font',icon:'😂',name:'Comic-Katastrophe',desc:'Eine komplett andere, verspielte Schriftart.',group:'font',equip:'comic',drop:'global',level:8},
{id:'font_wide',kind:'font',icon:'🖋️',name:'Designer-Typo',desc:'Klarere breite Schrift, viel Premium-Gefühl.',group:'font',equip:'wide',drop:'global',level:10},
{id:'banner_gold',kind:'banner',icon:'🎖️',name:'Gold-Command',desc:'Vergoldetes Dashboard für dein STUDYVERSE.',group:'banner',equip:'gold',drop:'global',level:15},
{id:'banner_warning',kind:'banner',icon:'⚠️',name:'Gefahrenlabor',desc:'Labor-Warnstreifen im Dashboard.',group:'banner',equip:'warning',drop:'nawi-test-02',requirement:{metric:'chemLab',value:10}},
{id:'banner_galaxy',kind:'banner',icon:'🌠',name:'Galaxie-Portal',desc:'Space-Portal als riesiges Dashboard-Banner.',group:'banner',equip:'galaxy',drop:'global',level:19},
{id:'effects',kind:'extra',icon:'🎉',name:'Confetti Overdrive',desc:'Buntes Konfetti bei richtigen Aufgaben.',group:'fx',drop:'global',level:3},
{id:'effect_coinrain',kind:'extra',icon:'🪙',name:'Coin-Regen',desc:'Münzregen als Effekt nach 20 gelösten DsaiVerse-Quizfragen.',group:'fx',drop:'dsai-test-01',requirement:{metric:'quiz',value:20}},
{id:'effect_discoin',kind:'extra',icon:'🪩',name:'Disco-Glow',desc:'Dauerhaft pulsierende Topbar-Glows.',group:'fx',drop:'global',level:18},
{id:'chem_flask',kind:'avatar',icon:'⚗️',name:'Erlenmeyer-Elite',desc:'Du hast deine erste Lektion gemeistert.',group:'avatar',drop:'nawi-test-02',requirement:{metric:'chemLesson',value:1}},
{id:'chem_atom_cloud',kind:'atm',icon:'⚛️',name:'Orbital-Aura',desc:'Kreisende Atome im Hintergrund.',group:'atm',equip:'atom_orbit',drop:'nawi-test-01',requirement:{metric:'academy',value:8}},
{id:'chem_safety',kind:'frame',icon:'☣️',name:'Gefahrenklasse X',desc:'Sicherheitsstreifen um deine Karten.',group:'frame',equip:'safety',drop:'nawi-test-02',requirement:{metric:'chemWorkshop',value:10}},
{id:'chem_link',kind:'banner',icon:'🔬',name:'Molekül-Matrix',desc:'Ein molekulares Netz über deinem Dashboard.',group:'banner',equip:'molecule',drop:'nawi-test-01',requirement:{metric:'draw',value:8}},
{id:'dsai_bot',kind:'avatar',icon:'🤖',name:'Data-Bot',desc:'Dein erster Lernfortschritt schaltet den Roboter frei.',group:'avatar',drop:'dsai-test-01',requirement:{metric:'academy',value:1}},
{id:'dsai_panda',kind:'avatar',icon:'🐼',name:'Pandas-Panda',desc:'Der kuschelige DataFrame-Experte.',group:'avatar',drop:'dsai-test-01',requirement:{metric:'academy',value:3}},
{id:'dsai_spider',kind:'avatar',icon:'🕷️',name:'DSAI-Spinne',desc:'Acht Beine, ein Plan: Daten durchschauen.',group:'avatar',drop:'dsai-test-01',requirement:{metric:'academy',value:2}},
{id:'dsai_python',kind:'avatar',icon:'🐍',name:'Python-Oracle',desc:'Wer Code lesen kann, bekommt die Schlange.',group:'avatar',drop:'dsai-test-01',requirement:{metric:'draw',value:8}},
{id:'dsai_neural',kind:'theme',icon:'🧠',name:'Neural Core',desc:'Neuronales Indigo mit elektrischen violetten und pinken Impulsen.',group:'theme',bg:'linear-gradient(135deg,#10132E,#2B2859 65%,#9388FF)',drop:'dsai-test-01',requirement:{metric:'academy',value:12}},
{id:'dsai_terminal',kind:'theme',icon:'💻',name:'Terminal Noir',desc:'Fast schwarzer Terminal-Look mit dezenten grünen Akzenten.',group:'theme',drop:'dsai-test-01',requirement:{metric:'draw',value:12},bg:'linear-gradient(135deg,#090B0A,#1C211E 65%,#79C98C)'},
{id:'dsai_dataframe',kind:'frame',icon:'📊',name:'DataFrame-Rahmen',desc:'Rasterkanten wie in einer Datenmatrix.',group:'frame',equip:'dataframe',drop:'dsai-test-01',requirement:{metric:'sorter',value:8}},
{id:'dsai_prism',kind:'frame',icon:'🔮',name:'Neural Prism',desc:'Leuchtende KI-Knoten umranden deine Panels.',group:'frame',equip:'neural',drop:'dsai-test-01',requirement:{metric:'pipeline',value:2}},
{id:'dsai_binary',kind:'atm',icon:'0️⃣',name:'Binary Rain',desc:'Ziffernrauschen im Hintergrund.',group:'atm',equip:'binary',drop:'dsai-test-01',requirement:{metric:'quiz',value:20}},
{id:'dsai_nodes',kind:'atm',icon:'🕸️',name:'Netzwerknebel',desc:'Pulsierendes neuronales Muster.',group:'atm',equip:'nodes',drop:'dsai-test-01',requirement:{metric:'academy',value:10}},
{id:'dsai_flow',kind:'banner',icon:'🧭',name:'Process Flow',desc:'Das Dashboard als Prozess-Netz.',group:'banner',equip:'flow',drop:'dsai-test-01',requirement:{metric:'pipeline',value:1}},
{id:'dsai_chart',kind:'banner',icon:'📈',name:'Prediction Curve',desc:'Regressionskurven im Banner.',group:'banner',equip:'curve',drop:'dsai-test-01',requirement:{metric:'forecast',value:6}},
{id:'dsai_title_code',kind:'title',icon:'🐍',name:'Snippet-Slayer',desc:'Code lesen statt tippen. Big Brain.',group:'title',drop:'dsai-test-01',requirement:{metric:'draw',value:10}},
{id:'dsai_title_crisp',kind:'title',icon:'🧩',name:'CRISP-DM-Guru',desc:'Sechs Phasen, null Stress.',group:'title',drop:'dsai-test-01',requirement:{metric:'pipeline',value:3}},
{id:'dsai_title_weber',kind:'title',icon:'🕷️',name:'Professorin Weber',desc:'100 % im AI-Bosskampf: Du beherrschst den ganzen Stoff und wirst selbst zur Professorin.',group:'title',drop:'dsai-test-01',requirement:{metric:'boss',value:100}},
{id:'dsai_title_boss',kind:'title',icon:'👑',name:'Artificial Legend',desc:'Für alle, die den AI-Boss besiegen.',group:'title',drop:'dsai-test-01',requirement:{metric:'boss',value:80}},
{id:'dsai_fx',kind:'extra',icon:'✨',name:'Neural Spark',desc:'Neuronenfunkeln bei deinen Panels.',group:'fx',equip:'neural_spark',drop:'dsai-test-01',requirement:{metric:'boss',value:80}},
{id:'g_soft_frame',kind:'frame',icon:'◽',name:'Soft Border',desc:'Sanfte abgerundete Rahmen für jedes Verse.',group:'frame',equip:'soft',drop:'global',level:9},
{id:'g_font_compact',kind:'font',icon:'🔠',name:'Compact UI',desc:'Platzsparender Font für lange Lernsessionen.',group:'font',equip:'compact',drop:'global',level:11},
{id:'g_cloud_banner',kind:'banner',icon:'☁️',name:'Cloudy Sky',desc:'Dein erstes entspanntes Himmel-Banner – schon ab Profil-Level 5.',group:'banner',equip:'cloud',drop:'global',level:5},
{id:'g_dotted_atm',kind:'atm',icon:'🔹',name:'Dots & Lines',desc:'Ein dezentes Punkte-Raster auf allen Seiten.',group:'atm',equip:'dots',drop:'global',level:13},


 // MATHSVERSE · GREEN MATHEMATICS. Keep the original Pi-Fuchs ID for old purchasers.
 {id:'maths_avatar_pi',kind:'avatar',icon:'🦊',name:'Pi-Fuchs',desc:'Ein schlauer Mathe-Fuchs mit grünen Akzenten und dem Symbol π auf seinem Schal.',group:'avatar',drop:'maths-sa-01',requirement:{metric:'academy',value:2}},
 {id:'maths_owl',kind:'avatar',icon:'🦉',name:'Euler-Eule',desc:'Eule mit grüner Kreidetafel und Euler-Blick – Mathe statt Roboterschrott.',group:'avatar',drop:'maths-sa-01',requirement:{metric:'book',value:2}},
 {id:'maths_chalk',kind:'theme',icon:'∫',name:'Emerald Chalk',desc:'Kreidetafelgrün, frisches Salbei, feine Formellinien. Kein Galaxy.',group:'theme',bg:'linear-gradient(135deg,#11271E,#234B36 65%,#B9E77D)',drop:'maths-sa-01',requirement:{metric:'academy',value:8}},
 {id:'maths_graph',kind:'atm',icon:'⌁',name:'Funktionspapier',desc:'Ein maßstäblich wirkendes grünes Koordinatenraster mit präzisen Kurven statt Sternen.',group:'atm',equip:'maths_graph',drop:'maths-sa-01',requirement:{metric:'academy',value:3}},
 {id:'maths_formula',kind:'atm',icon:'∑',name:'Kreideformeln',desc:'Wirkliche Integrale, Ableitungen und Funktionsgleichungen als dezente Kulisse.',group:'atm',equip:'maths_formula',drop:'maths-sa-01',requirement:{metric:'descriptor',value:3}},
 {id:'maths_axes',kind:'frame',icon:'⊞',name:'Koordinaten-Rahmen',desc:'Vier echte Koordinaten-Ecken mit X- und Y-Achsen, keine Tangenten-Behauptung.',group:'frame',equip:'maths_axes',drop:'maths-sa-01',requirement:{metric:'book',value:3}},
 {id:'maths_fibonacci',kind:'frame',icon:'φ',name:'Fibonacci-Spirale',desc:'Feine goldgrüne Fibonacci-Eckbögen am Profil und an Karten.',group:'frame',equip:'maths_fibonacci',drop:'maths-sa-01',requirement:{metric:'book',value:6}},
 {id:'maths_notebook',kind:'font',icon:'ƒ',name:'Mathe-Notizbuch',desc:'Eine klare, lehrbuchartige mathematische Schrift – gut lesbar und grün akzentuiert.',group:'font',equip:'maths_notebook',drop:'maths-sa-01',requirement:{metric:'academy',value:5}},
 {id:'maths_curve_banner',kind:'banner',icon:'∿',name:'Kurvenwerkstatt',desc:'Eine grüne Tafel mit echten Ableitungskurven und Koordinatenachsen.',group:'banner',equip:'maths_curve',drop:'maths-sa-01',requirement:{metric:'descriptor',value:5}},
 {id:'maths_integral_banner',kind:'banner',icon:'∫',name:'Integral-Landschaft',desc:'Schraffierte Fläche unter einem Funktionsgraphen – ganz ohne Sternennebel.',group:'banner',equip:'maths_integral',drop:'maths-sa-01',requirement:{metric:'book',value:4}},
 {id:'maths_chalk_fx',kind:'extra',icon:'∂',name:'Kreidestaub',desc:'Kreidestaub und Mathezeichen erscheinen kurz bei richtigen Antworten.',group:'fx',equip:'maths_chalk_fx',drop:'maths-sa-01',requirement:{metric:'academy',value:4}},
 {id:'maths_delta_fx',kind:'extra',icon:'Δ',name:'Delta-Pulse',desc:'Leuchtende Δ- und ∫-Impulse bei richtigen Antworten.',group:'fx',equip:'maths_delta_fx',drop:'maths-sa-01',requirement:{metric:'descriptor',value:8}},
 {id:'maths_title_integral',kind:'title',icon:'∑',name:'Integral-Genie',desc:'Für alle, die bei Stammfunktionen und Integralen den Durchblick haben.',group:'title',drop:'maths-sa-01',requirement:{metric:'book',value:8}},
 {id:'maths_boss_title',kind:'title',icon:'♛',name:'Professor Filipp',desc:'Exklusiver Titel für einen perfekten MathsVerse-Schularbeits-Bosskampf mit 100 %.',group:'title',drop:'maths-sa-01',requirement:{metric:'boss',value:100}},

// SHARPVERSE DROP · first practical assessment
{id:'sharp_sheep',kind:'avatar',icon:'🐑',name:'Scharfes Schaf',desc:'Mäh. Das schärfste Schaf in C#.',group:'avatar',drop:'pos-pa-01',requirement:{metric:'academy',value:1}},
{id:'sharp_scissors',kind:'avatar',icon:'✂️',name:'Sharp Object',desc:'C# ist scharf – diese Schere auch. Wortspiel-Level: 100.',group:'avatar',drop:'pos-pa-01',requirement:{metric:'draw',value:4}},
{id:'sharp_ram',kind:'avatar',icon:'🐏',name:'Thread-Hirte',desc:'Wolle in vielen Threads, aber kein einziger Deadlock.',group:'avatar',drop:'pos-pa-01',requirement:{metric:'academy',value:8}},
{id:'sharp_title_thread',kind:'title',icon:'🧵',name:'Threadstarter',desc:'Ein paar Threads gestartet, ohne Visual Studio anzuzünden.',group:'title',drop:'pos-pa-01',requirement:{metric:'academy',value:5}},
{id:'sharp_title_lock',kind:'title',icon:'🔒',name:'Lockpicker',desc:'Sperrt kritische Abschnitte, nicht seine Zukunft.',group:'title',drop:'pos-pa-01',requirement:{metric:'draw',value:15}},
{id:'sharp_title_spermann',kind:'title',icon:'👑',name:'Professor Spermann',desc:'Prestige-Titel: 100 % im SharpVerse-1.-PA-Bosskampf – keine 99, kein Mitleid.',group:'title',drop:'pos-pa-01',requirement:{metric:'boss',value:100}},
{id:'sharp_solitaire',kind:'banner',icon:'🃏',name:'Solitaire Cascade',desc:'Die legendären herabfallenden Spielkarten vom Windows-Solitaire-Sieg als bewegtes Dashboard-Banner.',group:'banner',equip:'solitaire',drop:'pos-pa-01',requirement:{metric:'academy',value:2}},
{id:'sharp_pink',kind:'banner',icon:'💗',name:'Pink Paradise',desc:'Für unsere feminine Community :3',group:'banner',equip:'pink_paradise',drop:'global',level:1},
{id:'sharp_schematic',kind:'banner',icon:'🧬',name:'Parallel Pulse',desc:'Pulsierende Leiterbahnen und Datenströme auf deinem Dashboard.',group:'banner',equip:'parallel_pulse',drop:'pos-pa-01',requirement:{metric:'draw',value:10}},
{id:'sharp_font',kind:'font',icon:'🩷',name:'Velvet Voltage',desc:'Ungewöhnlich weich, prägnant und geometrisch – absichtlich weder Terminal- noch Standardschrift.',group:'font',equip:'velvet_voltage',drop:'pos-pa-01',requirement:{metric:'academy',value:6}},
{id:'sharp_theme',kind:'theme',icon:'♯',name:'Violet Overclock',desc:'Sattes Amethystviolett mit leuchtenden Neon-Kanten.',group:'theme',bg:'linear-gradient(135deg,#190A2B,#401B60 65%,#D276FF)',drop:'pos-pa-01',requirement:{metric:'draw',value:16}},
{id:'sharp_cutline',kind:'theme',icon:'⚔️',name:'Razor Syntax',desc:'Carbon-Schwarz, Graphit und Silber mit scharf gesetzten roten Akzenten.',group:'theme',bg:'linear-gradient(135deg,#111114,#292B31 65%,#FF4D58)',drop:'pos-pa-01',requirement:{metric:'academy',value:4}},
{id:'sharp_rain',kind:'atm',icon:'♯',name:'Syntax Constellation',desc:'Schwebende C#-Symbole wie eine Konstellation im Hintergrund.',group:'atm',equip:'sharp_rain',drop:'pos-pa-01',requirement:{metric:'academy',value:2}},
{id:'sharp_wool',kind:'atm',icon:'🧶',name:'Wollige Threads',desc:'Bunte wollige Thread-Linien über den Lernwelten – Mähltithreading.',group:'atm',equip:'sharp_wool',drop:'pos-pa-01',requirement:{metric:'draw',value:6}},
// Two GLOBAL VFX unlock before level 7; unlike the old Confetti-only experience.
{id:'g_thread_sparks',kind:'extra',icon:'⚡',name:'Thread Sparks',desc:'Leuchtende Thread-Funken nach drei SharpVerse-Lektionen.',group:'fx',equip:'thread_sparks',drop:'pos-pa-01',requirement:{metric:'academy',value:3}},
{id:'g_pulse_rings',kind:'extra',icon:'🟣',name:'Pulse Rings',desc:'Sanfte konzentrische Signalringe pulsieren im Dashboard – neues Effekt-Item ab Profil-Level 6.',group:'fx',equip:'pulse_rings',drop:'global',level:6},
] as UnpricedItem[]).map(item=>({...item,cost:itemPrice(item)}));
