/* Guided tasks from Unterricht, Teststoff 4CHIF and worksheets.
   Stable IDs, data-only for the shared assessment catalog. */
(function(w){
'use strict';
const tasks=[];
const mission=(id,lab,title,type,fields,source,explanation,scope='core')=>tasks.push({id,lab,title,type,source,explanation,scope,...fields});
const pick=(id,lab,title,question,choices,correct,source,explanation,scope)=>mission(id,lab,title,'pick',{question,choices,correct},source,explanation,scope);
const match=(id,lab,title,question,pairs,source,explanation,scope,extra={})=>mission(id,lab,title,'match',{question,pairs,...extra},source,explanation,scope);
const sort=(id,lab,title,question,items,source,explanation,scope,extra={})=>mission(id,lab,title,'sort',{question,items,...extra},source,explanation,scope);
const graph=(id,title,smiles,formula,half,hint,source,lab='workshop',starter)=>mission(id,lab,title,'molecule',{question:'Zeichne '+title+'.',smiles,formula,half,hint,starter},source,'Lösung: '+half+' · '+formula+'.');
const F='Funktionelle Gruppen · Arbeitsblatt',T='Teststoff 4CHIF',P='Erdölaufbereitung · Folie ',A='Aromatische Verbindungen · Arbeitsblatt',H='HÜ Löslichkeit/Bromierung';
graph('m-fg-01','Propan-1-ol','CCCO','C3H8O','CH₃–CH₂–CH₂–OH','Setze O ans erste C der Propankette.',F+' 2a');
graph('m-fg-02','Butan-2-ol','CC(O)CC','C4H10O','CH₃–CH(OH)–CH₂–CH₃','Vier C, OH am zweiten C.',F+' 2b');
graph('m-fg-03','Butan-2-on','CC(=O)CC','C4H8O','CH₃–CO–CH₂–CH₃','C=O am zweiten C; keine endständige CHO-Gruppe.',F+' 2a');
graph('m-fg-04','Methansäure','C(=O)O','CH2O2','H–C(=O)–OH','Ein C trägt zwei O, eines mit Doppelbindung.',F+' 2a');
graph('m-fg-05','Propanal','CCC=O','C3H6O','CH₃–CH₂–CHO','Doppel-O am endständigen C, dort bleibt ein H.',F+' 2a');
graph('m-fg-06','Propansäure','CCC(=O)O','C3H6O2','CH₃–CH₂–COOH','Drei C, –COOH am Ende.',F+' 2b');
graph('m-fg-07','Ethansäuremethylester','CC(=O)OC','C3H6O2','CH₃–C(=O)–O–CH₃','Säurerest zwei C, am einfach gebundenen O ein C.',F+' 2b');
graph('m-fg-08','Ethansäure','CC(=O)O','C2H4O2','CH₃–COOH','Zwei C, ein O doppelt und ein O einfach am End-C.',T);
graph('m-fg-09','Ethansäurepropylester','CC(=O)OCCC','C5H10O2','CH₃–COO–CH₂–CH₂–CH₃','Propyl = drei C hinter dem einfach gebundenen O.',T);
graph('m-fg-10','Propanon (Aceton)','CC(=O)C','C3H6O','CH₃–CO–CH₃','C=O am mittleren C.',F+' 1');
graph('m-fg-11','Diethylether','CCOCC','C4H10O','CH₃–CH₂–O–CH₂–CH₃','O zwischen zwei Ethylresten.',F+' 1');
graph('m-fg-12','Ethanol','CCO','C2H6O','CH₃–CH₂–OH','Zwei C, ein endständiges O.',F+' 1');
graph('m-fg-13','MTBE (Methyl-tert-butylether)','CC(C)(C)OC','C5H12O','(CH₃)₃C–O–CH₃','Drei Methylreste an einem zentralen C; O verbindet den vierten Ast mit einem CH₃.',P+'15');
graph('m-fg-14','Milchsäure','CC(O)C(=O)O','C3H6O3','CH₃–CH(OH)–COOH','OH am mittleren C; –COOH am Ende.',F+' 4a');
graph('m-arom-01','Cyclohexan','C1CCCCC1','C6H12','Sechserring; nur Einfachbindungen','Verbinde sechs C im Ring.',P+'17','aromatics');
graph('m-arom-02','Benzen (Benzol)','C1=CC=CC=C1','C6H6','Sechserring; 3 alternierende Doppelbindungen','Sechs C im Ring und drei alternierende Doppelbindungen.',A+' 3–6','aromatics');
graph('m-arom-03','Brombenzen','C1(Br)=CC=CC=C1','C6H5Br','Benzenring mit einem Br','Br einfach an einen aromatischen Ring-C binden.',A+' 9','aromatics','aromatic');
graph('m-arom-04','Toluol (Methylbenzen)','C1(C)=CC=CC=C1','C7H8','Benzenring mit einem CH₃','Ein zusätzliches C an den Ring.',P+'16','aromatics','aromatic');
graph('m-arom-05','Vanillin','C1(C=O)=CC(OC)=C(O)C=C1','C8H8O3','Benzenring: 1–CHO, 3–OCH₃, 4–OH','Beginne mit dem Benzenring; setze die drei Gruppen an Position 1, 3 und 4.',F+' 4b','workshop','aromatic');
graph('m-iso-01','n-Hexan','CCCCCC','C6H14','CH₃(CH₂)₄CH₃','Sechs C in unverzweigter Kette.',P+'16','graph');
graph('m-iso-02','2-Methylpentan','CC(C)CCC','C6H14','CH₃CH(CH₃)CH₂CH₂CH₃','Hauptkette 5, ein Methyl am zweiten C.',P+'16','graph');
graph('m-iso-03','3-Methylpentan','CCC(C)CC','C6H14','CH₃CH₂CH(CH₃)CH₂CH₃','Hauptkette 5, Methyl am mittleren C.',P+'16','graph');
graph('m-iso-04','2,2-Dimethylbutan','CC(C)(C)CC','C6H14','CH₃C(CH₃)₂CH₂CH₃','Vier C Hauptkette, zwei Methylreste am selben C.',P+'16','graph');
graph('m-iso-05','2,3-Dimethylbutan','CC(C)C(C)C','C6H14','CH₃CH(CH₃)CH(CH₃)CH₃','Zwei Methylreste an benachbarten C.',P+'16','graph');
graph('m-iso-06','2,3-Dimethylpentan','CC(C)C(C)CC','C7H16','CH₃CH(CH₃)CH(CH₃)CH₂CH₃','Fünf C Hauptkette, Methyl an C2 und C3.',P+'17','graph');
graph('m-iso-07','Isooktan (2,2,4-Trimethylpentan)','CC(C)(C)CC(C)C','C8H18','CH₃C(CH₃)₂CH₂CH(CH₃)CH₃','Hauptkette 5, zwei Methyl an C2, eines an C4.',P+'14/16','graph');

// Name ↔ Formel, Stoffklasse und bildgestützte Detektiv-Missionen.
const namePairs=[
['name-01','CH₃CH₂CH₂OH','Propan-1-ol','Alkohol'],
['name-02','CH₃COCH₂CH₃','Butan-2-on','Keton'],
['name-03','HCOOH','Methansäure','Carbonsäure'],
['name-04','CH₃CH₂CHO','Propanal','Aldehyd']
];
for(const [id,form,name,klass] of namePairs)mission(id,'workshop','Namen-Duell','name',{question:'Benenne die Verbindung und wähle ihre Stoffklasse.',form,name,klass,aliases:({'Propan-1-ol':['1-Propanol','Propanol-1'],'Butan-2-on':['2-Butanon','Butanon'],'Methansäure':['Ameisensäure']})[name]||[]},F+' 2a',name+' · '+klass+'.');
pick('name-05','workshop','Essigsäure','Welche Verbindung entspricht Ethansäure?',['CH₃COOH','CH₃OH','CH₃CHO','CH₃COOCH₃'],[0],T,'Ethansäure = Essigsäure, –COOH.');
pick('name-06','workshop','Estername vorgegeben','Welche Formel gehört zu Ethansäurepropylester?',['CH₃COOCH₂CH₂CH₃','CH₃COOCH₂CH₃','CH₃CH₂COOCH₃','CH₃CH₂CH₂OH'],[0],T,'Propyl bedeutet 3 C am einfach gebundenen O.');
pick('name-07','workshop','Aldehyd lesen','Welche Formel gehört zu Propanal?',['CH₃CH₂CHO','CH₃COCH₃','CH₃CH₂OH','CH₃COOH'],[0],T,'Propanal besitzt 3 C und –CHO.');
pick('name-08','workshop','Ketonschema','Welche Stoffklasse zeigt R–C(=O)–R′?',['Keton','Aldehyd','Carbonsäure','Alkohol'],[0],T,'C=O sitzt zwischen zwei Kohlenstoffresten.');
pick('name-09','workshop','Benzenderivat','Toluol heißt auch …',['Methylbenzen','Cyclohexan','Brombenzen','Benzen'],[0],A,'Toluol = Methylbenzen.');
pick('name-10','workshop','Benzen','Welcher Name ist synonym zu Benzen?',['Benzol','Benzin','Cyclohexan','Benzyl'],[0],T,'Benzen und Benzol bezeichnen C₆H₆.');
const detect=(id,title,image,count,regions,explanation)=>mission(id,'workshop',title,'detect',{question:'Zähle die C-Atome und ordne die markierten Bereiche einer funktionellen Gruppe zu.',image,count,regions},T+' / '+F+' 4',explanation);
detect('det-01','Ethansäure','ethansaeure.png','2',[{x:60,y:47,label:'A',answer:'Carbonsäure'},{x:12,y:68,label:'B',answer:'Keine'}],'Zwei C. COOH ist eine Carbonsäuregruppe; das darin enthaltene OH nicht separat zählen.');
detect('det-02','Ethansäurepropylester','ethansaeurepropylester.png','5',[{x:32,y:36,label:'A',answer:'Ester'},{x:85,y:47,label:'B',answer:'Keine'}],'5 C; –C(=O)–O– ist gemeinsam die Estergruppe.');
detect('det-03','Propanal','propanal.png','3',[{x:76,y:31,label:'A',answer:'Aldehyd'},{x:22,y:63,label:'B',answer:'Keine'}],'3 C, endständiges –CHO.');
detect('det-04','Allgemeines Ketonschema','keton-schema.png','unbekannt',[{x:51,y:33,label:'A',answer:'Keton'},{x:16,y:70,label:'B',answer:'Keine'}],'C=O zwischen zwei R-Resten; Gesamtzahl der C nicht bestimmbar.');
detect('det-05','Milchsäure','milchsaeure-arbeitsblatt.png','3',[{x:49,y:82,label:'A',answer:'Hydroxy'},{x:79,y:27,label:'B',answer:'Carbonsäure'},{x:15,y:35,label:'C',answer:'Keine'}],'3 C; separate Hydroxygruppe und COOH.');
detect('det-06','Vanillin','vanillin-arbeitsblatt.png','8',[{x:23,y:12,label:'A',answer:'Aldehyd'},{x:76,y:66,label:'B',answer:'Ether'},{x:27,y:90,label:'C',answer:'Hydroxy'},{x:28,y:47,label:'D',answer:'Keine'}],'8 C, CHO, Methoxy (Ether), phenolisches OH; kein Keton oder Ester.');
pick('det-07','workshop','C₆-Isomere zählen','Welche Struktur hat NICHT sechs C?',['CH₃CH(CH₃)CH₂CH₂CH₃','CH₃CH₂CH(CH₃)CH₂CH₃','CH₃C(CH₃)₂CH₂CH₃','CH₃CH₂CH₂CH₃'],[3],P+'16','Die ersten drei haben 6 C; die letzte nur 4.');

// Oil refinery: unlabeled diagram with clickable outlets, not the solved reference.
const fractions=['Flüssiggas','Leichtbenzine','Kerosin / Petroleum','Diesel / Heizöl','Schweröle','Rückstand → Vakuum'];
mission('tower-01','refinery','Fraktionen im Turm','tower',{question:'Ordne jede Fraktion dem passenden Auslass zu.',labels:fractions,answers:fractions},P+'7–8','Von oben nach unten: Flüssiggas, Leichtbenzine, Kerosin, Diesel/Heizöl, Schweröl, Rückstand.');
mission('tower-02','refinery','Anwendungen im Turm','tower',{question:'Welche Stelle liefert die zu dieser Nutzung passende Fraktion?',labels:['Campinggas','Ottomotor-Treibstoff','Flugturbine','Dieselmotor / Heizung','Industrieller Brennstoff','Bitumen / Teer laut Grafik'],answers:['Campinggas','Ottomotor-Treibstoff','Flugturbine','Dieselmotor / Heizung','Industrieller Brennstoff','Bitumen / Teer laut Grafik']},T+' / '+P+'7–8','Niedrig siedende Fraktionen oben, schwere unten. Bitumen und Teer sind fachlich unterschiedliche Stoffe, im Unterricht dem Rückstand zugeordnet.');
match('tower-03','refinery','Wofür verwendet man welche Fraktion?','Verbinde Stoffe mit Anwendungen.',[['Flüssiggas','Campingkocher'],['Benzin','Ottomotor'],['Kerosin','Flugturbinentriebwerk'],['Diesel','Dieselmotor'],['Bitumen','Straßenbelag'],['Schmieröl','Lager schmieren']],T+' / '+P+'7–8','Leichte Brennstoffe oben, schwere Stoffe bzw. Vakuumprodukte unten.');
match('tower-04','refinery','Rektifikation verstehen','Ordne die Funktion der jeweiligen Station zu.',[['Röhrenofen','Rohöl auf ca. 400 °C erhitzen'],['Glockenboden','Dampf kontaktiert Flüssigkeit'],['Rücklauf','Flüssigkeit zurück, bessere Trennung'],['Turmkopf','Kühlere, leicht siedende Fraktionen'],['Turmboden','Schwerer flüssiger Rückstand']],P+'6–7','Rektifikation = wiederholte Verdampfung und Kondensation mit Rücklauf.');
sort('tower-05','refinery','Vakuumdestillation','Setze die Ursache-Wirkungs-Kette zusammen.',['Druck wird gesenkt','Siedetemperatur sinkt','Schwere Stoffe werden bei geringerer Hitze getrennt','Unerwünschtes Cracken wird vermieden'],P+'8','Unterdruck senkt die Siedetemperatur; Trennung statt Zersetzung.');
sort('oil-origin-01','refinery','Entstehung von Erdöl','Bringe die vier geologischen Schritte in Reihenfolge.',['Abgestorbenes Plankton → Faulschlamm','Überdeckung unter Sauerstoffabschluss, Druck und Wärme','Bildung und Wanderung in Speichergestein','Ansammlung unter Deckschicht / Suche und Bohrung'],P+'3–4','Faulschlamm → Diagenese → Mutter-/Speichergestein → Lagerstätte.',undefined,{image:'erdoel-entstehung.png'});
match('oil-origin-02','refinery','Lagerstätte beschriften','Ordne die Begriffe und Schichten zu.',[['Muttergestein','Bildet Erdöl'],['Speichergestein','Porös, nimmt Öl auf'],['Deckgestein','Undurchlässige Schicht'],['Oberste Phase','Erdgas'],['Mittlere Phase','Erdöl'],['Unterste Phase','Wasser']],P+'3–4','In der dargestellten Lagerstätte: Gas, Öl, Wasser; eine undurchlässige Schicht hält Kohlenwasserstoffe zurück.');
sort('oil-search-01','refinery','Erdölsuche','Ordne Erkundungsschritte.',['Oberfläche / Luftaufnahmen','Seismische Reflexionen auswerten','Probebohrung bestätigt Vorkommen'],P+'5','Oberfläche → Seismik → Probebohrung.');
sort('oil-motor-01','refinery','Otto-Motor: vier Takte','Ordne die vier Takte.',['Ansaugen','Verdichten','Arbeiten / Zündung','Ausstoßen'],P+'13','Klassischer Ottomotor: Gemisch wird fremdgezündet.',undefined,{image:'otto-vier-takte.png'});
match('oil-motor-02','refinery','Otto oder Diesel?','Ordne jedem Merkmal den Motor zu.',[['Benzin-Luft-Gemisch ansaugen','Otto'],['Reine Luft ansaugen','Diesel'],['Zündkerze','Otto'],['Einspritzen in heiße Luft','Diesel'],['Klopffestigkeit (ROZ)','Otto'],['Zündwilligkeit (CZ)','Diesel']],P+'13–20','Otto: Fremdzündung. Diesel: Selbstzündung durch Kompressionshitze.');
mission('rx-crack-01','refinery','Thermisches Cracken: Heptan','reaction',{question:'Vervollständige die Produktbilanz. Gesucht: Propan und But-1-en.',reactant:'C₇H₁₆',left:'C₃H₈',choices:['C₄H₈','C₄H₁₀','C₃H₆','C₅H₁₀'],correct:[0],before:[7,16],parts:[[3,8],[4,8]]},P+'10–11','7 C und 16 H bleiben erhalten. Alkane + Alkene entstehen häufig durch Radikalreaktionen.');
mission('rx-crack-02','refinery','Thermisches Cracken: Decan','reaction',{question:'Vervollständige die Bilanz, wenn Hexan entsteht.',reactant:'C₁₀H₂₂',left:'C₆H₁₄',choices:['C₄H₈','C₄H₁₀','C₅H₈','C₆H₁₂'],correct:[0],before:[10,22],parts:[[6,14],[4,8]]},T,'10 C, 22 H vor und nach.');
mission('rx-crack-03','refinery','Cracken: fehlendes Alken','reaction',{question:'Oktan wird unter Bildung von Propan gespalten. Welche Summenformel besitzt das andere Produkt?',reactant:'C₈H₁₈',left:'C₃H₈',choices:['C₅H₁₀','C₅H₁₂','C₄H₈','C₅H₈'],correct:[0],before:[8,18],parts:[[3,8],[5,10]]},T,'C₅H₁₀ ist bilanziell passend; das genaue Alken-Isomer ist nicht vorgegeben. Radikale besitzen ungepaarte Elektronen.');
match('rx-sulfur-01','refinery','Entschwefelung','Ordne die Wirkungen zu.',[['S + O₂','SO₂'],['SO₂ + H₂O','H₂SO₃ (Schulmodell)'],['Katalysatorgift','Schädigt Katalysatoren'],['Entschwefelung','Weniger schwefelhaltige Abgase']],P+'9','Umwelt und Katalysatoren schützen, Schwefel gewinnen.');
mission('rx-combustion-01','refinery','Oktan vollständig verbrennen','numbers',{question:'Setze die kleinsten ganzzahligen Koeffizienten vor die vier Stoffe.',fields:[{label:'C₈H₁₈',value:2,tolerance:0},{label:'O₂',value:25,tolerance:0},{label:'CO₂',value:16,tolerance:0},{label:'H₂O',value:18,tolerance:0}]},P+'13','2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O.');

// ROZ graph & reforming
const points=[['n-Heptan',136,586,215,0],['n-Hexan',166,491,240,25],['3-Methylhexan',215,388,280,52],['n-Pentan',253,350,310,62],['Cyclohexan',192,292,260,77],['2,3-Dimethylpentan',287,238,338,91],['n-Butan',371,228,405,94],['Isooktan',377,204,410,100],['Ethanol',396,150,425,114],['MTBE',439,139,460,117],['Toluol',531,166,535,110],['Benzol',556,208,555,99],['Methan',606,89,595,130]];
const rozTable=[['n-Heptan','0'],['n-Hexan','24,8'],['2-Methylpentan','73,4'],['3-Methylpentan','74'],['Cyclohexan','83'],['2,2-Dimethylbutan','94'],['Benzol','99'],['Isooktan','100'],['2,3-Dimethylbutan','102'],['MTBE','118'],['Ethanol','130']];
match('roz-01','graph','Achsen des Originaldiagramms','Beschrifte die Achsen.',[['X-Achse','Zündtemperatur (°C)'],['Y-Achse','Research-Oktanzahl (ROZ)']],P+'16','Die x-Achse zeigt nicht Kettenlänge oder Verzweigung.',undefined,{image:'../roz-original.png'});
mission('roz-02','graph','Referenzpunkte finden','chartpoints',{question:'Markiere beide ROZ-Referenzstoffe direkt auf der gegebenen Grafik.',points,correct:[0,7]},P+'14/16','n-Heptan = 0, Isooktan = 100.');
mission('roz-03','graph','Diagrammwerte ablesen','numbers',{question:'Lies die Zündtemperatur und ROZ von n-Hexan ab (ca.-Werte).',image:'../roz-original.png',fields:[{label:'Zündtemperatur (°C)',value:240,tolerance:15},{label:'ROZ',value:25,tolerance:5}]},P+'16','Diagramm: n-Hexan ca. 240 °C und ROZ 25.');
mission('roz-03b','graph','Diagrammwerte ablesen: Cyclohexan','numbers',{question:'Lies beide Werte von Cyclohexan aus dem Diagramm ab, nicht aus der Tabelle.',image:'../roz-original.png',fields:[{label:'Zündtemperatur (°C)',value:260,tolerance:15},{label:'ROZ',value:77,tolerance:5}]},P+'16','Diagramm ca. 260 °C/ROZ 77; Tabelle ROZ 83.');
mission('roz-04','graph','Trend und Abweichung','pick',{question:'Welche Aussagen passen zum gegebenen Diagramm? Wähle alle richtigen.',image:'../roz-original.png',choices:['Die eingezeichnete Trendlinie steigt.','Jeder Punkt folgt exakt einer linearen Formel.','Benzol hat trotz höherer Zündtemperatur eine niedrigere ROZ als Toluol.','ROZ ist die Kohlenstoffanzahl.'],correct:[0,2]},P+'16','Steigender Trend, aber einzelne Abweichungen; keine exakte Funktion.');
sort('roz-05','graph','Unverzweigte Alkane','Ordne nach steigender ROZ. n-Oktan ist hypothetisch außerhalb der Grafik.',['n-Oktan','n-Heptan','n-Hexan','n-Pentan'],P+'16 / Mitschrift','Längere unverzweigte Kette → tendenziell niedrigere ROZ.',undefined,{image:'../roz-original.png'});
sort('roz-06','graph','C₆H₁₄-Isomere und ROZ','Ordne die fünf Isomere nach steigender ROZ aus der Folientabelle.',['n-Hexan','2-Methylpentan','3-Methylpentan','2,2-Dimethylbutan','2,3-Dimethylbutan'],P+'16','24,8 → 73,4 → 74 → 94 → 102. Cyclohexan ist kein Isomer (C₆H₁₂).',undefined,{table:rozTable});
match('roz-07','graph','Isomer-Struktur lesen','Ordne die Halbstrukturformeln den Stoffnamen zu.',[['CH₃(CH₂)₄CH₃','n-Hexan'],['CH₃CH(CH₃)CH₂CH₂CH₃','2-Methylpentan'],['CH₃CH₂CH(CH₃)CH₂CH₃','3-Methylpentan'],['CH₃C(CH₃)₂CH₂CH₃','2,2-Dimethylbutan'],['CH₃CH(CH₃)CH(CH₃)CH₃','2,3-Dimethylbutan']],P+'16','Alle fünf besitzen C₆H₁₄, aber verschiedene Verknüpfungen.');
mission('roz-08','graph','Tabelle ≠ Diagramm','match',{question:'Ordne die vier Werte der richtigen Darstellung zu.',image:'../roz-original.png',table:rozTable,pairs:[['Ethanol: 130','Tabelle'],['Ethanol: ca. 114','Diagramm'],['Cyclohexan: 83','Tabelle'],['Cyclohexan: ca. 77','Diagramm']]},P+'16','Die Unterrichtstabelle und Grafik liefern leicht abweichende Werte. Nicht vermischen.');
mission('roz-09','graph','ROZ-Referenzgemisch','numbers',{question:'Welche Vol.-% Isooktan und n-Heptan ergeben ROZ 95 im Referenzmodell?',fields:[{label:'Isooktan (%)',value:95,tolerance:0},{label:'n-Heptan (%)',value:5,tolerance:0}]},P+'14','Referenz 95:5, keine Aussage über die reale Kraftstoffzusammensetzung.');
mission('roz-10','graph','Stoff anhand seiner Struktur einordnen','chartpoints',{question:'Welcher Punkt passt zu CH₃–CH(CH₃)–CH(CH₃)–CH₂–CH₃? Markiere ihn.',points,correct:[5]},P+'16','Die längste Kette besitzt 5 C; zwei Methylreste an C2 und C3 ergeben 2,3-Dimethylpentan (ca. ROZ 91).');
mission('roz-11','graph','Messwerte einem Stoff zuordnen','chartpoints',{question:'Ein Stoff hat eine Zündtemperatur von ca. 460 °C und ROZ 117. Markiere seinen Punkt.',points,correct:[9]},P+'16','Der Punkt bei ca. 460 °C und ROZ 117 gehört zu MTBE.');
graph('reform-01','Produkt der Isomerisierung von n-Heptan: 2,3-Dimethylpentan','CC(C)C(C)CC','C7H16','CH₃CH(CH₃)CH(CH₃)CH₂CH₃','Reformieren verändert die Struktur, nicht die Summenformel.',P+'17','graph');
graph('reform-02','Produkt der Cyclisierung von n-Hexan: Cyclohexan','C1CCCCC1','C6H12','C₆H₁₄ → C₆H₁₂ + H₂','Ring schließen; formal wird ein H₂ abgespalten.',P+'17','graph');
graph('reform-03','Produkt der Dehydrierung von Cyclohexan: Benzen','C1=CC=CC=C1','C6H6','C₆H₁₂ → C₆H₆ + 3 H₂','Drei alternierende Doppelbindungen, insgesamt 3 H₂ abgespalten.',P+'17','graph','ring');
match('reform-04','graph','Reformierprozesse','Ordne die Stoffumwandlungen zu.',[['n-Heptan → 2,3-Dimethylpentan','Isomerisierung'],['n-Hexan → Cyclohexan + H₂','Cyclisierung'],['Cyclohexan → Benzen + 3 H₂','Dehydrierung']],P+'17','Isomerisieren = umordnen; cyclisieren = Ring bilden; dehydrieren = H₂ abspalten.');
match('reform-05','graph','Drei verschiedene Verfahren','Ordne Zweck und Prozess zu.',[['Klopffestigkeit erhöhen','Reformieren'],['Lange KW spalten','Cracken'],['Nach Siedebereich trennen','Rektifikation']],T+' / '+P+'6–17','Reformieren/Cracken chemisch; Rektifikation physikalisch.');

// Benzene orbitals and reactions. Labels intentionally not on the solution controls.
mission('orb-01','aromatics','Benzol-Orbitale erkennen','match',{question:'Ordne den beiden prüfungsrelevanten Panels die korrekten Beschreibungen zu.',image:'benzol-orbitale-original.png',pairs:[['Mittlere Darstellung','6 nicht hybridisierte p-Orbitale'],['Rechte Darstellung','Gemeinsame delokalisierte π-Wolke']]},T+' / Mitschrift','Die p-Orbitale überlappen oberhalb und unterhalb des Rings. Linkes σ-sp²-Panel ist Zusatz.');
sort('orb-02','aromatics','Warum ist Benzol stabil?','Setze die Ursache-Wirkungs-Kette zusammen.',['6 nicht hybridisierte p-Orbitale','6 π-Elektronen werden delokalisiert','Alle C–C-Bindungen sind gleichwertig (≈ 1,5)','Besondere aromatische Stabilität'],A+' 4–5','Die π-Elektronendichte ist auf beiden Seiten des Rings verteilt.');
mission('orb-03','aromatics','Mesomerie','pick',{question:'Was bedeuten die zwei Kekulé-Grenzstrukturen und die Kreisnotation?',diagram:'resonance',choices:['Zwei Darstellungen derselben delokalisierten Struktur','Zwei Verbindungen, die sich zeitlich abwechseln','Der Kreis ist ein zusätzliches siebtes C','Die Bindungen sind real dauerhaft abwechselnd lang/kurz'],correct:[0]},A+' 4–6','Beide Grenzstrukturen beschreiben dieselbe delokalisierte Elektronenverteilung.');
match('rx-arom-01','aromatics','Benzen vs. Hex-1-en','Ordne Reaktionstyp und Produkte zu.',[['Benzen + Br₂ (FeBr₃)','C₆H₅Br + HBr, Substitution'],['Hex-1-en + Br₂ (Modell)','C₆H₁₂Br₂, Addition']],A+' 9 / Teststoff','Substitution erhält beim Benzol Aromatizität; Addition öffnet die Doppelbindung des Alkens.');
pick('rx-arom-02','aromatics','Hydrierung','Was entsteht bei C₆H₆ + 3 H₂ (vollständige Hydrierung)?',['Cyclohexan C₆H₁₂; Aromatizität geht verloren','n-Hexan C₆H₁₄','Benzen bleibt unverändert aromatisch','Cyclopropan C₃H₆'],[0],A+' 10','Hydrierung sättigt die Ringbindung; Cyclohexan ist nicht aromatisch.');
match('arom-name-01','aromatics','Phenyl oder Benzyl?','Ordne Strukturbezeichnung und Namen zu.',[['C₆H₅–','Phenyl'],['C₆H₅–CH₂–','Benzyl'],['C₆H₅–CH₃','Toluol']],A+' 8','Benzyl hat CH₂ zwischen Ring und Anschluss.');

// Properties lab
match('prop-force-01','properties','Kräfte zuordnen','Welche Kräfte wirken bei den jeweiligen reinen Stoffen?', [['Pentan','VdW'],['Propanal','VdW + Dipol-Dipol'],['Propanon','VdW + Dipol-Dipol'],['Diethylether','VdW + Dipol-Dipol'],['Ethanol','VdW + Dipol + H-Brücken'],['Propansäure','VdW + Dipol + H-Brücken (Dimere)']],F+' 3','London bei allen; polare Stoffe zusätzlich Dipol; O–H als H-Brücken-Donor.');
mission('prop-force-02','properties','Wasserstoffbrücke finden','pick',{question:'Welche gestrichelte Verbindung zwischen zwei Ethanol-Molekülen zeigt eine H-Brücke?',diagram:'hbond',choices:['A: O–H···O','B: C–H···C','C: O···C'],correct:[0]},F+' 3','O–H als Donor, freies Elektronenpaar am anderen O als Akzeptor.');
mission('prop-boil-01','properties','Siedepunkt-Labor: Arbeitsblatt','boil',{question:'Ordne nach steigendem Siedepunkt und begründe die Reihenfolge.',items:['Pentan (72 g/mol)','Butanal (72 g/mol)','Butan-1-ol (74 g/mol)','Propansäure (74 g/mol)'],reasons:['Nur VdW','Zusätzlich Dipol-Dipol','Zusätzlich H-Brücken','Säuredimere, zwei H-Brücken']},F+' 3','Bei ähnlicher Masse: Pentan < Butanal < Butan-1-ol < Propansäure.');
mission('prop-boil-02','properties','Siedepunkt-Transfer','boil',{question:'Ordne die ähnlich schweren Stoffe nach steigendem Siedepunkt.',items:['Propan (44 g/mol)','Ethanal (44 g/mol)','Ethanol (46 g/mol)'],reasons:['Nur VdW','Zusätzlich Dipol-Dipol','Zusätzlich H-Brücken']},F+' 3 · Übungsvariante','Bei vergleichbarer Masse: VdW → Dipol → H-Brücke.');
match('prop-sol-01','properties','Löslichkeit sortieren','Ordne alle Begriffe nach der typischen Tendenz.',[['polar','Wasserliebend / polar'],['Dipolmolekül','Wasserliebend / polar'],['hydrophil','Wasserliebend / polar'],['lipophob','Wasserliebend / polar'],['unpolar','Fettliebend / unpolar'],['hydrophob','Fettliebend / unpolar'],['lipophil','Fettliebend / unpolar']],H,'Ähnliches löst sich tendenziell in Ähnlichem. Amphiphile Ausnahmen möglich.');
mission('prop-sol-02','properties','Zwei Phasen','match',{question:'Ordne den Stoffen ihre typische Eigenschaft im Modell zu.',diagram:'layers',pairs:[['Wasser','Polar, untere Phase'],['Heptan/Hex-1-en','Unpolar, organische obere Phase'],['Brom (Br₂)','Bevorzugt organische Phase']]},H,'Beide KW sind gewöhnlich leichter als Wasser; Brom verteilt sich bevorzugt organisch.');
mission('prop-brom-01','properties','Virtueller Bromwasser-Versuch','experiment',{question:'Stelle das Modell auf mit/ohne Licht und ordne die Reaktionen zu.',experiment:'brom',pairs:[['Hex-1-en ohne Licht','Addition; Bromfarbe nimmt ab'],['Heptan ohne Licht','Keine schnelle Addition; Bromverteilung'],['Heptan mit Licht','Radikalische Substitution möglich']]},H,'Addition am Alken; bei Heptan ist Licht für radikalische Substitution eine mögliche Bedingung. Qualitatives Schulmodell, keine exakte Video-Beobachtung.');
mission('prop-toll-01','properties','Virtuelle Tollens-Probe','experiment',{question:'Welches Röhrchen zeigt den Silberspiegel? Ordne den Redoxvorgang zu.',experiment:'toll',pairs:[['Propanal (–CHO)','Typisch positiver Silberspiegel'],['Propanon (–CO–)','Normalerweise negativ'],['Ag⁺ → Ag','Reduktion'],['Aldehyd → Carboxylat','Oxidation']]},T,'Aldehyd wird oxidiert, Silberionen werden reduziert. Keine reale Laboranleitung.');
pick('prop-toll-02','properties','Tollens-Transfer','Welche Gruppe in Vanillin kann im Unterrichtsmodell für einen positiven Tollens-Nachweis sorgen?',['–CHO','–OCH₃','Phenolisches –OH','Methylgruppe'],[0],T,'Vanillin besitzt eine Aldehydgruppe –CHO.');
pick('prop-synth-01','properties','Gärung (Transfer)','Glucose → ?',['2 Ethanol + 2 CO₂','2 Methanol + 2 H₂O','Ester + H₂','6 O₂'],[0],F+' 5','Glucose wird im Modell zu Ethanol und Kohlenstoffdioxid umgesetzt.','bonus');
pick('prop-synth-02','properties','Veresterung (Transfer)','Ethansäure + Ethanol ⇌ ?',['Ethansäureethylester + H₂O','Propansäure + H₂','Ethansäuremethylester + O₂','Propanon + H₂O'],[0],F+' 5','Die Esterbildung setzt Wasser frei.','bonus');

const bossSlots=[
 ['q-basis-02','q-basis-04','det-01','det-03'],
 ['q-basis-05','q-basis-07','prop-sol-01'],
 ['orb-01'],['orb-03','q-arom-05','q-arom-06','q-arom-07'],
 ['rx-arom-01','rx-arom-02','q-arom-08','q-arom-09'],
 ['tower-01','tower-02'],['tower-05','oil-origin-02','oil-search-01'],
 ['roz-03','roz-03b','roz-04','roz-05','roz-10','roz-11'],['rx-crack-01','rx-crack-02','reform-01','reform-02','reform-03'],
 ['q-oil-06','q-oil-07','q-oil-10','oil-motor-02'],
 ['m-fg-02','m-fg-03','m-fg-05','m-fg-06','m-fg-07','m-fg-09'],
 ['name-01','name-02','name-03','name-04','name-05','name-06','name-07','name-08'],
 ['det-05','det-06'],['q-fg-01','q-fg-02','q-fg-03','q-fg-04','q-fg-05','q-fg-07','q-fg-08'],
 ['prop-boil-01','prop-boil-02'],['prop-toll-01','prop-brom-01']
];
w.CHEM2_MISSIONS={tasks,points,rozTable,bossSlots,fractions};
})(window);
