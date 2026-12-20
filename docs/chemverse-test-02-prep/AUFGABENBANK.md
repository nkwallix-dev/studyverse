# Konkrete Aufgabenbank / Interaktionsspezifikation · CHEMVERSE 2
**Nur Entwürfe für die spätere Implementierung**, absichtlich kein ausführbarer Runtime-Code. Kürzel T/M/P/K/A/F/H stehen in STOFFMATRIX. Neue IDs sollen für XP/Save einmalig und stabil bleiben. „Kern“ zählt zum Assessment, „Bonus“ nie. Kein Zwang, exakt jedes Beispiel als separaten Menüpunkt darzustellen; Aufgaben gemeinsam in korrespondierende Labs und Filter.

## 1. Quiz-Pool – konkrete Ergänzungen zur alten Bank
Die 37 existierenden `q-erdoel-01..37` prüfen bereits Entstehung, Suche, Rektifikation, Glockenböden, Vakuum, Entschwefelung, thermisches Cracken, Motoren, ROZ/E10, Diagramm, Reformieren und CZ. **Lücke:** kaum konkrete Fraktions-/Anwendungszuordnungen, Radikale, Dieselzusammensetzung, keine aktuellen Aromaten/Stoffklassen/etc. Bestehende Fragen/IDs aufheben; q-erdoel-19 (Hydrocracking) und q-erdoel-37 (Kälte-Zusatz) weiter für den alten Titel, aber nicht Kernprüfung. 
Jede Zeile unten ist ein konkreter Entwurf: 1 richtige Antwort + alternative falsche Auswahloptionen (Optionen beim Anzeigen mischen; bei mehrteiligen Antworten alle Teile müssen stimmen). Die Begründung aus der Antwortspalte ausformulieren; keine Frage mit mehreren faktisch wahren Distraktoren. Neue 56 Seed-Fragen; Zahlen/Counts aus tatsächlichem Content ableiten. Bei Überarbeitung Stämme/Text variieren, aber IDs und inhaltliche eindeutige Lösung beibehalten. 
| ID / Kurs | Frage | Richtige Lösung + Begründung | Drei falsche Antwortideen | Quelle |
|---|---|---|---|---|
| q-basis-01 / basis-01 | Welcher Stamm bezeichnet 8 C-Atome? | Oct-/Okt- | Hept-; Non-; Hex- | T/K1 |
| q-basis-02 / basis-01 | Wie viele C sind in CH3CH(CH3)CH2CH3? | 5, Hauptkette 4 + Seitenkette 1 | 4; 6; 3 | T/P16 |
| q-basis-03 / basis-01 | Was stellt ein unbeschrifteter Endpunkt einer Gerüstformel dar? | Ein C mit impliziten H entsprechend seinen Bindungen | ein H; O; eine Doppelbindung | T/K1 |
| q-basis-04 / basis-01 | Welche Verbindung besitzt genau 3 C? | CH3CH2CHO; das Aldehyd-C zählt mit | CH3COOH; CH3COCH2CH3; HCOOH | T/F2 |
| q-basis-05 / basis-02 | Warum mischt sich Heptan kaum mit Wasser? | Heptan unpolar, Wasser polar | gleiche Polarität; Heptan ionisch; Wasser unpolar | H |
| q-basis-06 / basis-02 | Was bedeutet hydrophil? | Wasserliebende Wechselwirkung/Tendenz zur Mischbarkeit | fettliebend; wassermeidend; immer unpolar | H/M |
| q-basis-07 / basis-02 | Welche Begriffskombination passt typischerweise zu unpolaren Kohlenwasserstoffen? | hydrophob + lipophil | hydrophil + lipophob; hydrophil + Dipolmolekül; lipophob + wasserlöslich | H/M |
| q-arom-01 / arom-01 | Welche Formel hat Benzen? | C6H6 | C6H12; C6H14; C5H6 | T/A3 |
| q-arom-02 / arom-01 | Welcher Orbitaltyp ist senkrecht zur Benzen-Ringebene ausgerichtet? | 6 nicht hybridisierte p-Orbitale | 6 reine s-Orbitale; 3 isolierte σ-Orbitale; 6 O-Orbitale | T/M/A5, Bild |
| q-arom-03 / arom-01 | Welche Elektronen sind in der gemeinsamen Wolke delokalisiert? | 6 π-Elektronen | 12 H-Kerne; nur 3 σ-Elektronen; keine | T/M/K2 |
| q-arom-04 / arom-01 | Wo liegt die gemeinsame π-Elektronendichte? | oberhalb UND unterhalb der Ringebene | nur oberhalb; nur innerhalb als Punkt; nur an einem C | T/M/Bild |
| q-arom-05 / arom-01 | Welche Bindungsordnung beschreibt die C–C-Bindungen in Benzen effektiv? | etwa 1,5, gleichwertig | abwechselnd real dauerhaft 1 und 2; 3; 0,5 | T/A4 |
| q-arom-06 / arom-02 | Was bedeuten die zwei Kekulé-Grenzstrukturen? | zwei Darstellungen einer delokalisierten Struktur | Molekül wechselt real hin und her; verschiedene Summenformeln; verschiedene Isomere in Mischung | T/A4 |
| q-arom-07 / arom-02 | Weshalb wird Benzen mit einem Kreis gezeichnet? | Symbol für delokalisierte π-Elektronen | siebtes C; ein zusätzlicher Atomring; Symbol für einen radikalen Zerfall | A6/T |
| q-arom-08 / arom-02 | Welche Reaktion bevorzugt Benzen im Gegensatz zu normalen Alkenen? | elektrophile Substitution statt Addition | nur Hydrolyse; bevorzugt Addition; radikalisches Cracken als typische Ringreaktion | T/A9/K2 |
| q-arom-09 / arom-02 | Was entsteht bei vereinfachter Benzen-Bromierung mit passendem Katalysator? | C6H5Br + HBr, aromatischer Ring erhalten | C6H6Br2 ohne HBr; C6H12; C6H5OH | T/K2 |
| q-arom-10 / arom-02 | Was passiert bei vollständiger Hydrierung von Benzen? | Cyclohexan entsteht, Aromatizität geht verloren | C6H6 bleibt aromatisch; Ring zerfällt zwingend; CO2 entsteht | A10 |
| q-arom-11 / arom-03 | Welche Verbindung ist Methylbenzen? | Toluol | Cyclohexan; Benzen ohne Substituent; Methanol | K2/P16 |
| q-arom-12 / arom-03 | Phenyl gegen Benzyl: welcher Rest hat ein zusätzliches CH2? | Benzyl, C6H5–CH2– | Phenyl; beide; keiner | A8 |
| q-arom-13 / arom-03 | Wie viele C hat Vanillin in der gegebenen Strukturformel? | 8 (6+1+1) | 6; 7; 9 | T/F4 |
| q-arom-14 / arom-02 | Warum ist Cyclopropan weniger stabil als Cyclohexan? | starke Ringspannung, ungünstige Bindungswinkel | aromatischer Dreiring; mehr C; Sauerstoff im Ring | A2 |
| q-oil-01 / erdoel-04 | Welche Fraktion verlässt den Rektifikationsturm am weitesten oben? | Flüssiggas, niedrigster Siedebereich | Diesel; Schweröl; Bitumen | T/P7 |
| q-oil-02 / erdoel-04 | Welches Produkt passt typischerweise zu Flugturbinentreibstoff? | Kerosin aus mittlerer Fraktion | Bitumen; Paraffinwachs; Koks | T/P7/K |
| q-oil-03 / erdoel-04 | Wo ordnest du den als Straßenbaustoff genutzten Bitumen-Rückstand ein? | schwere untere/Vakuumaufarbeitung | Flüssiggas-Auslass; Benzin; Kerosin | T/P7–8/K |
| q-oil-04 / erdoel-07 | Welche hochreaktiven Zwischenstufen entstehen bei thermischem Cracken? | Radikale mit ungepaartem Elektron | ausschließlich Edelgase; stabile Salze; Protonen aus Wasser | T/K3 |
| q-oil-05 / erdoel-07 | Wozu dient thermisches Cracken? | langkettige KW in kürzere KW spalten, Benzin/Alkene gewinnen | nur nach Siedepunkt trennen; Schwefel oxidieren; Wasserstoffbrücken stärken | T/P10–11 |
| q-oil-06 / erdoel-12 | Welcher Kohlenstoffzahlbereich passt nach dem Unterricht zum Diesel? | C10–C22 | C1–C3; C5–C10; nur C6 | P20/M |
| q-oil-07 / erdoel-09 | Welcher Kohlenstoffzahlbereich passt nach dem Unterricht zu den Hauptalkanen des Benzins? | C5–C10 | C10–C22; C1–C2; nur C16 | P15/M |
| q-oil-08 / erdoel-10 | Welche Summenformel besitzen n-Hexan und 2,3-Dimethylbutan? | beide C6H14, Strukturisomere | beide C6H12; C6H14 vs C8H18; C5H12 vs C6H14 | P16/M |
| q-oil-09 / erdoel-11 | Welche Bilanz passt zur Cyclisierung von n-Hexan? | C6H14 → C6H12 + H2 | C6H14 → C6H6; C6H14 → C5H12; C6H14 → C6H12 + 3 H2 | P17 |
| q-oil-10 / erdoel-12 | Welche Aussage ist richtig? | hohe ROZ heißt klopffest, hohe CZ heißt zündwillig | beide niedriger desto besser; beide messen Energie; ROZ zählt C-Atome | T/P14/19 |
| q-fg-01 / fg-01 | Welche Struktur ist Alkohol? | CH3CH2OH | CH3COCH3; CH3OCH3; CH3COOH | T/F1 |
| q-fg-02 / fg-01 | Welche Struktur ist Ether? | CH3–O–CH3 | CH3OH; CH3CHO; HCOOH | T/F1 |
| q-fg-03 / fg-01 | Welche Gruppe kennzeichnet einen gewöhnlichen Alkohol? | –OH am C, nicht als Teil von –COOH | –CHO; –COO–; –CO– | T/F1 |
| q-fg-04 / fg-02 | Welche Struktur ist Aldehyd? | CH3CH2CHO (endständiges C=O mit H) | CH3COCH3; CH3COOH; CH3CH2OH | T/F/M |
| q-fg-05 / fg-02 | Welche Struktur ist Keton? | CH3COCH2CH3 (inneres C=O) | CH3CH2CHO; CH3COOH; CH3OCH3 | T/F2 |
| q-fg-06 / fg-02 | Name CH3COCH2CH3? | Butan-2-on | Butanal; Butan-2-ol; Propanon | F2a |
| q-fg-07 / fg-02 | Was unterscheidet Aldehyd von Keton? | Aldehyd besitzt –CHO (H am C der C=O-Bindung); Keton zwei C-Reste | beide OH; nur Zahl der O; Keton immer endständig | M/T |
| q-fg-08 / fg-03 | Welche Formel ist eine Carbonsäure? | HCOOH | CH3CHO; CH3OCH3; CH3COCH3 | F2/T/M |
| q-fg-09 / fg-03 | Welche Formel ist Ethansäuremethylester? | CH3COOCH3 | CH3COOCH2CH3; CH3CH2COOH; CH3CH2OH | F2b |
| q-fg-10 / fg-03 | Welcher Name gehört zu CH3COOCH2CH2CH3? | Ethansäurepropylester | Ethansäureethylester; Propansäuremethylester; Propan-1-ol | T Bild4 (Name im Prüfungsmodus als Zuordnung vorgeben) |
| q-fg-11 / fg-01 | Welche Formel ist Butan-2-ol? | CH3CH(OH)CH2CH3 | CH3CH2CH2CH2OH; CH3COCH2CH3; (CH3)3COH | F2b |
| q-fg-12 / fg-04 | Welche Funktionen hat Milchsäure? | Hydroxygruppe außerhalb der Säure + –COOH | zwei Ester; Aldehyd und Ether; zwei getrennte OH ohne Säure | F4a |
| q-fg-13 / fg-04 | Welche Gruppen zeigt Vanillin? | CHO, Methoxy/Ether, phenolisches OH | Ester, Keton, COOH; zweimal Keton; nur CH3 | T/F4b |
| q-prop-01 / prop-01 | Welche Kräfte wirken zwischen Pentanmolekülen im Schulmodell? | VdW (London) | H-Brücken; Dipol-Dipol als dominanter zusätzlicher Effekt; Ionenbindung | F3/K4 |
| q-prop-02 / prop-01 | Was brauchen Moleküle für H-Brücken untereinander? | H direkt an O/N/F und geeigneten Akzeptor | beliebiges C-H; nur C=C; nur große Molekülmasse | T/K4 |
| q-prop-03 / prop-01 | Warum siedet Butan-1-ol bei vergleichbarer Masse höher als Butanal? | Alkohol bildet zusätzlich H-Brücken untereinander | Butanal hat kein O; Alkohol ist unpolar; Butanal ist ein Salz | F3 |
| q-prop-04 / prop-01 | Warum können Carbonsäuren besonders hohe Siedepunkte bei ähnlicher Masse haben? | Dimere mit zwei H-Brücken | COOH ist unpolar; keine intermolekularen Kräfte; immer kleiner | F3/K4 |
| q-prop-05 / prop-01 | Welche Reihung ist für diese vier ähnlichen Massen richtig? | Pentan < Butanal < Butan-1-ol < Propansäure | umgekehrt; Alkohol vor Pentan; Butanal nach Propansäure | F3/M |
| q-prop-06 / prop-02 | Was weist die Tollens-Probe im Unterricht nach? | Aldehyde (typisch), Ag-Silberspiegel | Alkane; Ketone generell; Ether | T/K/M |
| q-prop-07 / prop-02 | Was geschieht mit den Silberionen bei positiver Tollens-Probe? | Reduktion zu elementarem Silber | Oxidation zu Silberionen; Bildung nur von H2; Aldehyd wird reduziert | K4/T |
| q-prop-08 / prop-02 | Welche Reaktionsart zeigt Hex-1-en mit Brom im vereinfachten organischen Modell? | Addition an die Doppelbindung | Substitution ohne Doppelbindung; Neutralisation; Rektifikation | H |
| q-prop-09 / prop-02 | Welche Reaktionsart kann Heptan mit Brom bei Licht zeigen? | radikalische Substitution | elektrophile Addition an C=C; Veresterung; keine chemische Reaktion ist je möglich | H |
| q-prop-10 / prop-02 | Wo verteilt sich Brom bevorzugt in Wasser/Kohlenwasserstoff-Phasen? | organische, unpolare Phase (Tendenz) | nur Wasser, weil Br2 hochpolar; nur als Gas; beide Stoffe sind vollständig mischbar | H |
| q-prop-11 / prop-02 | Welche Produkte entstehen bei alkoholischer Gärung (Bonus/Transfer F5)? | 2 Ethanol + 2 CO2 pro Glucose | 2 Methanol + 2 H2O; 6 O2; Essigsäureethylester | F5 |
| q-prop-12 / prop-02 | Was entsteht aus Ethansäure und Ethanol bei modellhafter Veresterung? | Ethansäureethylester + Wasser | Propanon + H2; Ethansäuremethylester + O2; nur Ethanol | F5 |
**Hinweis:** tatsächliche Zeilenanzahl beim Einbau programmgesteuert prüfen; keine feste Zahl in UI aus dieser Einleitung übernehmen. P1-Transferfragen können regulär im Quiz/Academy vorkommen, aber im Boss nur bei passendem Prüfungsbezug; Video-spezifische Erinnerungsfragen nicht im Kernpool.

## 2. Molekül-Werkstatt: echte Bauten, konkrete Testfälle
Alle Schritte graph-validiert. Einzeilige Halbstruktur als Lösung/Anzeige, aber graphische Aufgabe. ID + erwartete Connectivity + Summenformel. Zeichenhinweis nur auf Anfrage / Lernmodus. Keine Bonus-TT. `m-` IDs eindeutig.
| ID | Aufgabe | Richtige Struktur / Summenformel | Häufiger Fehler und Diagnose | Quelle |
|---|---|---|---|---|
| m-fg-01 | Zeichne Propan-1-ol | CH3–CH2–CH2–OH, C3H8O (O am Ende) | O an mittlerem C = Propan-2-ol | F2a |
| m-fg-02 | Zeichne Butan-2-ol | CH3–CH(OH)–CH2–CH3, C4H10O | O endständig/Butan-1-ol falsch; Rotation/reverse ok | F2b |
| m-fg-03 | Zeichne Butan-2-on | CH3–C(=O)–CH2–CH3, C4H8O | endständiges C=O = Butanal, gleiches M; nicht akzeptieren | F2a |
| m-fg-04 | Zeichne Methansäure | H–C(=O)–OH, CH2O2 | nur ein O / zweifaches C falsch | F2a |
| m-fg-05 | Zeichne Propanal | CH3–CH2–C(=O)H, C3H6O | Propanon als Isomer falsch | F2a/T |
| m-fg-06 | Zeichne Propansäure | CH3–CH2–C(=O)–OH, C3H6O2 | Ester-Isomer / COOH ohne C=O falsch | F2b |
| m-fg-07 | Zeichne Ethansäuremethylester (Name gegeben) | CH3–C(=O)–O–CH3, C3H6O2 | Propansäure gleiche Formel aber andere Verbindung | F2b |
| m-fg-08 | Zeichne Ethansäure | CH3–C(=O)–OH, C2H4O2 | Alkohol+weiteres beliebiges O | T Bild3/F |
| m-fg-09 | Zeichne Ethansäurepropylester (Name gegeben) | CH3–C(=O)–O–CH2–CH2–CH3, C5H10O2 | Ethyl statt Propyl; auf O-Seite 3 C erforderlich | T Bild4 |
| m-fg-10 | Zeichne Propanon/Aceton | CH3–C(=O)–CH3, C3H6O | Propanal falsch | F1 |
| m-fg-11 | Zeichne Diethylether | CH3–CH2–O–CH2–CH3, C4H10O | Butan-1-ol gleiches M, C-Kette nicht durch O unterbrochen | F1 / Transfer |
| m-fg-12 | Zeichne Ethanol | CH3–CH2–OH, C2H6O | Dimethylether gleiches M | F1 |
| m-fg-13 | Zeichne MTBE (mit Name/Hinweis) | (CH3)3C–O–CH3, C5H12O | 3 C-Äste am zentralen C und O, kein OH | P15/F1 |
| m-arom-01 | Zeichne Cyclohexan | Ring aus 6 C, nur Einfachbindungen, C6H12 | n-Hexan offen falsch | P17/A2 |
| m-arom-02 | Zeichne Benzen/Benzol | Ring aus 6 C, 3 alternierende Doppelbindungen oder korrekte Aromat-Notation, C6H6 | Cyclohexadien/Cyclohexan; nicht alternierende Doppelbindungen falsch | T/A3/M |
| m-arom-03 | Zeichne Brombenzen | Benzenring mit einem Br statt H, C6H5Br; beide Kekulé-Muster | Addition oder Br doppelt gebunden falsch | T/K2 |
| m-arom-04 | Zeichne Toluol/Methylbenzen | Benzenring–CH3, C7H8 | Benzylrest ohne vollständigen Bezug / Cycloheptan | K2/P16 |
| m-iso-01 | Zeichne n-Hexan | CH3(CH2)4CH3, C6H14 unverzweigt | Hauptkette oder Ringfehler | P16 |
| m-iso-02 | Zeichne 2-Methylpentan | CH3CH(CH3)CH2CH2CH3, C6H14 | 3-Methylpentan andere Connectivity | P16 |
| m-iso-03 | Zeichne 3-Methylpentan | CH3CH2CH(CH3)CH2CH3, C6H14 | 2-Methylpentan falsch | P16 |
| m-iso-04 | Zeichne 2,2-Dimethylbutan | CH3C(CH3)2CH2CH3, C6H14 | 2,3-Dimethylbutan statt zwei Äste an einem C | P16 |
| m-iso-05 | Zeichne 2,3-Dimethylbutan | CH3CH(CH3)CH(CH3)CH3, C6H14 | 2,2-Dimethylbutan falsch | P16 |
| m-iso-06 | Zeichne 2,3-Dimethylpentan | CH3CH(CH3)CH(CH3)CH2CH3, C7H16 | Butan-Stamm ergibt nur C6 | P17 |
| m-iso-07 | Zeichne Isooktan | CH3C(CH3)2CH2CH(CH3)CH3, C8H18 | „Isooktan“ ist hier genau 2,2,4-Trimethylpentan | P14/16 |
| m-arom-05 (Vertiefung) | Setze die 3 Substituenten am gegebenen Benzenring für Vanillin an | CHO an 1, OCH3 an 3, OH an 4; C8H8O3 | 2-/4-/5-Positionsfehler; akzeptiere ringgespiegelte äquivalente Nummerierung | T/F4 |
| m-fg-14 | Baue Milchsäure | CH3–CH(OH)–C(=O)–OH, C3H6O3 | OH am falschen C; COOH OH nicht als zusätzliche Alkoholgruppe | F4 |
Für vanillin optional ein Ring-Starttemplate, alle drei funktionellen Substituenten als Palette (Graphen landen in Validator); kein vollständiges Erscheinen der Lösung vor Prüfung. 
**Testfälle:** m-fg-07 definierter Ester vs gleichformelige Säure; Hash/Graph-Vergleich muss verschieden sein; m-iso-02 vs 03, m-iso-04 vs 05; ein Graph mit allen richtigen Atomen in anderer Geometrie muss richtig sein. Beide Kekulé-Muster eines *substituierten* Benzens/Vanillins richtig, nicht nur unsubstituierte Symmetrie. Freies Labor validiert zusammenhängende zulässige Graphen, keine Behauptung vollständiger chemischer Stabilität.

### Namen-Duell / Molekül-Detektiv (Tab derselben Werkstatt)
- `name-01..04`: F2a Halbformeln → Name und Stoffklasse, freie Eingabe/kuratierte Auswahl. 1 Propan-1-ol/1-Propanol + Alkohol; 2 Butan-2-on/2-Butanon + Keton; 3 Methansäure/Ameisensäure + Carbonsäure; 4 Propanal + Aldehyd. Bei Schreibnormalisierung Bindestriche, Groß/Klein, Unicode-Subscripts tolerieren, Positionsziffern chemisch signifikant lassen.
- `name-05..08`: Zuordnung Name ↔ Grafik: Ethansäure (Essigsäure), Ethansäurepropylester (Name vorgegeben!), Propanal, Keton-Schema (Stoffklasse, kein eindeutiger Stoffname). Ergänzend `name-09` Toluol↔Methylbenzen, `name-10` Benzen↔Benzol. 
- `det-01`: Original Ethansäure, C-Zahl 2, markiere –COOH (C + beide O + H). 
- `det-02`: Original Propylester, C-Zahl 5, markiere –COO– inkl. C=O und verbindendes O; O-Teil mit Propyl, nicht separat als Ether bewerten.
- `det-03`: Propanal, C-Zahl 3, –CHO markieren.
- `det-04`: Keton-Schema, –CO– zwischen zwei R-Resten; C-Gesamtzahl „nicht bestimmbar“. 
- `det-05`: Milchsäure (F4a), C-Zahl 3, zwei Gruppen (OH am mittleren C, COOH rechts). Original 238×162: Aktivzonen ungefähr unten mittig OH [90..145,105..159], rechts um Säure [145..235,2..122], solche Zonen erst anhand hochauflösender Darstellung anpassen. Markier-UI nicht allein auf Boundingbox-Fläche, optional klickbare Gruppe auf inhaltlich identischer Gerüstzeichnung.
- `det-06`: Vanillin (F4b/T), C-Zahl 8, drei Gruppen. PDF-Original 229×247: CHO oben (ca. x0..112 y0..72), OCH3 rechts unten (x86..225 y140..183), OH unten links (x36..84 y201..245). Trefferbereiche skalieren auf natural width; nach Auswahl farblich deutlich. Für Stoffname `4-Hydroxy-3-methoxybenzaldehyd`: Ring-Bezug CHO=1, Methoxy=3, Hydroxy=4. Prüfer erkennt nur konkret korrekte 3 Gruppen und 8 C; bei falschem zusätzlichen Ring/C-H nicht erfolgreich. Rückmeldung einzeln auf falsche/fehlende Gruppe, nicht bloß „falsch“.
- `det-07`: gegebenes Skelett der fünf C6H14-Isomere: C an jedem Knick und Endpunkt zählen; alle sechs, aber Unterschiede im Verzweigungsgrad. Als einzelne kombinierte Mission oder eindeutig separat pro Isomer.

## 3. Raffinerie-Labor: echte grafische Rätsel
Original 2000×2571 (`rektifikation-original.png`). Links Röhrenofen/Rohöl, Turm mit horizontalen Böden, rechts sichtbare Beschriftungen. Aktive Übungsansicht muss die Antworten ausblenden, sonst ist es keine Aufgabe. Empfohlen: eigene responsive, **fachlich identische** gezeichnete Kolonne mit sichtbaren seitlichen Rohrenden/Temperaturniveaus, Schiebestellen; Original per „Unterrichtsgrafik ansehen“ im Lernmodus und neben Übungserklärung, nicht als verräterischer Spicker im Boss. CSS-Overlay über Original wenn nötig, rechte Labelbereiche abdecken, Inset/relative Position nicht verzerren.
| Auslass-Key | Ordnungsposition / Temperaturmarke lt. Grafik | richtige Fraktion | Typische Verwendung(en) | Ungefähre relative Auslass-Y |
|---|---|---|---|---|
| gas | 1 / 20°C | Flüssiggas | Camping, Heizen | .065 |
| benzin | 2 / 150°C | Leichtbenzine/Benzin | Ottomotor, Chemierohstoff | .212 |
| kerosin | 3 / 200°C | Kerosene/Petroleum | Flugturbinentreibstoff | .35 |
| diesel | 4 / 300°C | Diesel/Heizöl | Dieselmotor, Heizung | .47 |
| schwer | 5 / 370°C | Schweröle | industrieller Brennstoff/Weiterverarbeitung | .61 |
| rueckstand | 6 / 400°C | schwerer Rückstand → Vakuumaufarbeitung (Bitumen/Teer lt. Grafik, Schmieröle, Paraffine/Wachse, Koks) | Straße/Abdichtung (Bitumen), Schmieren, Kerzen | .95 |
Temperaturwerte sind Markierungen, nicht exakt zugesicherte Siedepunkte der Stoffe. X nahe .62–.67; Übungslabel und Tastaturziele am Rohr. 
Pflichtmissionen:
- `tower-01` ordne alle 6 Fraktionen auf der Blankokarte zu; jede einmal, Feedback nach Gesamtprüfung.
- `tower-02` Stoff wird vorgegeben (Flüssiggas/Benzin/Kerosin/Diesel/Bitumen oder Teer, einschließlich Rückstand): richtigen Auslass treffen; Runde mit mindestens einer Instanz aller relevanten Stoffe, Misses erneut; keine fiktiven Temperaturwerte.
- `tower-03` Anwendung → Fraktion (Campinggas, Pkw-Ottomotor, Flugzeug, Dieselmotor, Heizen, Straßenbelag, Schmieren). Mehrdeutiges „Heizen“ nur mit passendem Kontext (Campinggas vs Heizöl). 
- `tower-04` beschrifte Prozessstationen: Rohöl → Röhrenofen → Turm → leichter Dampf steigt auf → Flüssigkeit kondensiert → Rücklauf/Glockenboden → schwere Restfraktion/Vakuum. Bei „Glockenboden“ Feedback zeigt Kontakt von Dampf und Flüssigkeit, bei Rücklauf zusätzliche Trennwirkung.
- `tower-05` Regelrad für Unterdruck: ordne „Druck sinkt“, „Siedetemperatur sinkt“, „schwere Fraktion ohne unerwünschtes Cracken trennbar“, Ursache→Wirkung. Kein physikalisch falsches lineares Modell.
- `oil-origin-01` 4 Panelreihenfolge aus Folie 3 → Faulschlamm → Überdeckung/Druck → poröses Speichergestein/Deckschicht → Bohrung. Beim Original gezeichnet, Labels ausblenden soweit notwendig.
- `oil-origin-02` Lagerstätte beschriften: Mutter-/Speicher-/Deckgestein, Erdgas über Erdöl über Wasser (nur die Schul-Schnittgrafik, nicht alle realen geologischen Fälle).
- `oil-search-01` Luftaufnahme/Ursprungshinweis → Reflexion der seismischen Schallwellen → Probebohrung als Bestätigung. 
- `oil-motor-01` vier Takte ordnen (Otto); `oil-motor-02` Unterschiede im Diesel nebeneinander ordnen: nur Luft ansaugen, verdichten, Diesel einspritzen → Selbstzündung, Arbeit, Ausstoß. Keine Motorendiagramme mit vertauschten Ein-/Auslasspfeilen.
- `rx-crack-01` heptan → propan + But-1-en, per Ketten-Bau/Produktauswahl + Bilanz C7/H16. 
- `rx-crack-02` decan → hexan + But-1-en, C10/H22. 
- `rx-crack-03` wenn C8H18 und Produkt C3H8 vorgegeben, fehlendes Produkt C5H10 als Alkene (Name nicht eindeutig, **Summenformel** genügt sofern kein bestimmtes Isomer vorgegeben). Explizit Radikal-Zwischenstufe als „ungepaartes e−“ zuordnen. Kein Quiz zu katalytischem Cracken als Prüfkern.
- `rx-sulfur-01` S+O2→SO2; vereinfachte SO2+H2O→H2SO3; warum Entschwefelung? saurer Regen, Vergiftung von Katalysator, Schwefelgewinnung (alle drei).
- `rx-combustion-01` C8H18 + O2 → CO2 + H2O: ganzzahlige 2,25,16,18 (oder korrekt normalisierte Verhältnis-Koeffizienten, sofern Aufgabe nicht explizit kleinste ganzzahlige fordert).

## 4. Oktanzahl-Labor: geprüfte Originalgrafik & Aufgabenmechanik
Originalbild `public/nawi/test-02/roz-original.png` 660×660 RGBA, **pixelidentisch mit Folie 16**; keine neue Grafik als Ersatz unter demselben Namen. Achsenbegrenzung ca. x=56..642 und y=51..586 natural px. Tick x: 150..600°C, y: 0..140 ROZ. Trendlinie punktiert. Ungefähre Punktzentren und Werte aus vorliegender Grafik (keine exakten experimentellen Rohdaten!):
| Punkt | x,y Bildpx ca. | Zündtemp °C ca. | ROZ ca. |
|---|---|---|---|
| n-Heptan | 136,586 | 215 | 0 |
| n-Hexan | 166,491 | 240 | 25 |
| 3-Methylhexan | 215,388 | 280 | 52 |
| n-Pentan | 253,350 | 310 | 62 |
| Cyclohexan | 192,292 | 260 | 77 |
| 2,3-Dimethylpentan | 287,238 | 338 | 91 |
| n-Butan | 371,228 | 405 | 94 |
| Isooktan | 377,204 | 410 | 100 |
| Ethanol | 396,150 | 425 | 114 |
| MTBE | 439,139 | 460 | 117 |
| Toluol | 531,166 | 535 | 110 |
| Benzol | 556,208 | 555 | 99 |
| Methan | 606,89 | 595 | 130 |
Punkt-Hotspot über normierte natural-Koordinaten (x/660,y/660) in SVG/HTML-Inset; große zugängliche Hitbox, für n-Butan/Isooktan nahe beieinander keine Überdeckung. Option Tastatur jeder Punkt wählbar. Bei numerischem Ablesen aus Bild z.B. ±5 ROZ/±15°C akzeptieren (genaue Toleranz der tatsächlichen Grafikauflösung angemessen); Aufgaben nutzen keinen abgeschnittenen Bildrand. Original ist schon beschriftet → „Punkt markieren, Werte ablesen, Trend erklären“ entspricht Test. Für verdeckte Punktnamen Übungs-Overlay oder rekonstruiertes kuratiertes Übungsbild, Original weiterhin im Erklärmodus.
- `roz-01`: Achsen zuordnen, x Zündtemperatur °C, y ROZ. 
- `roz-02`: Markiere n-Heptan + Isooktan als ROZ-Referenzen; ROZ 0 und 100 (nicht 0 und 100°C).
- `roz-03`: Liest n-Hexan ROZ ~25, Zündtemp ~240°C ab; eine zweite Variante Cyclohexan ~77/~260°C oder Methan ~130/~595°C.
- `roz-04`: Erkläre zunehmend ansteigende Trendlinie (höhere Zündtemperatur tendenziell mehr Klopffestigkeit), einzelne deutliche Ausreißer (Benzol liegt unter Toluol trotz höherer Zündtemp); keine zwangsläufige Gleichung.
- `roz-05`: Verfolge unverzweigte Reihe n-Pentan → n-Hexan → n-Heptan; ROZ 62 → 25 → 0 ca., längere Kette → niedrigere ROZ. n-Oktan hypothetisch unter 0, ausdrücklich außerhalb der gegebenen Skala, kein erfundener exakter Wert.
- `roz-06`: Ordne fünf C6H14-Isomere **nach Tabelle** n-Hexan 24,8 < 2-Methylpentan 73,4 < 3-Methylpentan 74 < 2,2-Dimethylbutan 94 < 2,3-Dimethylbutan 102. Aussage „Verzweigung ↑ tendenziell ROZ ↑“ nicht „ein Branch genau X Punkte“. Zahlen als Tabellendaten sichtbar in Analyse; im Challenge nur soweit Aufgabe es erfordert. Cyclohexan nicht Isomer (C6H12).
- `roz-07`: Strukturformeln als 5 Karten, passende Stoffnamen zuordnen (oder m-iso-01..05 verknüpfen ohne doppelte Pflicht-ID). 
- `roz-08`: Diagramm vs eingegebene Tabelle: Welches hat Ethanol 130? Tabelle. Im Diagramm ~114; Cyclohexan Tabelle 83/Diagramm ~77. Kein stiller „Fix“ der Lehrer-Grafik.
- `roz-09`: Berechne Referenzgemisch: ROZ95 → 95 Vol.-% Isooktan / 5 Vol.-% Heptan in Referenzmodell; kein tatsächlicher Kraftstoff-Rezepturclaim.
- `reform-01`: Isomerisierung n-Heptan→2,3-Dimethylpentan, Graph-Bau (C7H16 bleibt).
- `reform-02`: Cyclisierung n-Hexan→Cyclohexan + H2, Ring schließen und H2 als Nebenprodukt auswählen.
- `reform-03`: Dehydrierung Cyclohexan→Benzen+3H2, Ring Bindeordnung korrekt konstruieren, 6 H weniger.
- `reform-04`: Vorher/Nachher-Karten der drei Reaktionen sortieren, Prozessnamen zuordnen. 
- `reform-05`: Zweck Reformieren (Klopffestigkeit ↑) vs Cracken (mehr kurzkettige KWs) vs Rektifikation (physikalische Siedebereich-Trennung) als Zuordnung.

## 5. Aromaten- und Stofflabor
### Aromaten
- `orb-01` lärme nicht mit sp²-Hybridisierung: zwei Panelreferenzen aus Original 835×322, Panel 2 Mitte (x ca. 300..540), Panel 3 rechts (x ca. 555..835). Markiere Hantel (p-Orbital), Achse senkrecht zur Ringebene, obere/untere π-Wolke. Zuordnung Wortkarten, nicht identisches Bild mehrfach unbeschriftet ohne Kontext. 
- `orb-02` Sechs p-Orbitale / sechs π-e− → delokalisierte Wolke → gleiche C–C-Bindungen → Stabilität. 
- `orb-03` Grenzformeln A/B im Sechsring mit 3 wechselnden Doppelbindungen zuordnen; Kreis als Symbol. Korrekte Antwort ist Resonanz, nicht zwei zeitlich wechselnde Moleküle.
- `rx-arom-01` Benzen vs Hex-1-en: C6H6 + Br2 → C6H5Br + HBr (Substitution, Ring behalten) und C6H12 + Br2 → C6H12Br2 (Addition, Doppelbindung wird Einfachbindung im vereinfachten Modell). Produkt-Gerüst-Validierung bzw. optionale Katalysator-Zuordnung (FeBr3); keine realen Versuchsvorschriften.
- `rx-arom-02` vollständig hydriertes Benzen → Cyclohexan, 3 H2 zuführen, Aromatizität verloren. 
- `arom-name-01` Phenyl vs Benzyl Bildkarten (direkter Ringanschluss vs CH2 dazwischen), Toluol vs Benzen.

### Stoffeigenschaften/Versuche 
- `prop-force-01` ordne Zwischenmolekularkräfte für Pentan (VdW), Propanal/Propanon/Ether/Ester (VdW+Dipol-Dipol, kein eigener H-Brücken-Donor), Ethanol (alle + H-Brücke), Propansäure (alle + H-Brückendimer). Bei reiner Stoffphase; „mit Wasser“ ist andere Aufgabe. Alle Optionen korrekt, keine Teillösung als ganze Mission gewertet.
- `prop-force-02` visuell H-Brücken zeichnen/auswählen, z.B. H eines Ethanol-OH → O eines zweiten Ethanol-Moleküls; nicht C–H → beliebiges Atom. Säure-Dimer zwei H-Brücken. Bond-Linien kovalent vs gestrichelt intermolekular unterscheiden.
- `prop-boil-01` sortiere F3 genau: Pentan, Butanal, Butan-1-ol, Propansäure; Masse jeweils 72/72/74/74 g/mol; begründe jede Nachbarschaft mit Kraftkarte (VdW, Dipol, H-Brücken, zweifache Säuredimere). Nicht nur drag-sort ohne Erklärung, Erfolg erst Reihenfolge und Grund korrekt. 
- `prop-boil-02` Transfer: Propan CH3CH2CH3 (44 g/mol), Ethanal CH3CHO (44), Ethanol CH3CH2OH (46) → Propan < Ethanal < Ethanol; begründe über Polarität/Donor. Nur qualitative Rangfolge, keine erfundenen Messwerte.
- `prop-sol-01` sechs/sieben Vokabeln korrekt zu Gruppen: polar/Dipolmolekül/hydrophil/lipophob gegenüber unpolar/hydrophob/lipophil. Tendenz als Note, keine Regel für sämtliche Moleküle.
- `prop-sol-02` Wasser mit Hex-1-en/n-Heptan, welche Phasen? zwei Phasen, organische obere (unter üblichen Bedingungen), Brom bevorzugt unpolare Phase. Farbvisual als Modell, nicht ungeprüfte Video-Rekonstruktion.
- `prop-brom-01` Schalter Modell „ohne Licht / Licht“ mit zwei Röhrchen: Hex-1-en Addition (gelblich/orange Bromfarbe nimmt ab), n-Heptan ohne Licht keine rasche chemische Addition, ggf. Brom verteilt sich, unter Licht radikalische Substitution möglich; prüfe Bedingung, Reaktionstyp, qualitative Farbänderung separat. Keine Aussage über exakte Bodensatz-/Video-Farbe. 
- `prop-toll-01` wähle Aldehyd (Propanal) vs Keton (Propanon) aus gleichformeligen Strukturkarten, virtueller Silberspiegel beim Aldehyd, beim Keton gewöhnlich nicht. Wähle Redox: Ag+→Ag reduziert, Aldehyd oxidiert.
- `prop-toll-02` Vanillin als Transfer: Aldehydgruppe –CHO markieren; im Unterrichtsmodell mögliche positive Reaktion; keine praktischen Laborbedingungen abfragen.
- `prop-synth-01` Glucose → 2 Ethanol + 2 CO2 (Arbeitsblatt-Transfer).
- `prop-synth-02` CH3COOH + CH3CH2OH ⇌ CH3COOCH2CH3 + H2O (Arbeitsblatt-Transfer). 
P1-Transfers im Kern-Assessment nur wenn die konkrete Entscheidung zum Schulstoff beibehalten wird; wenn freiwillig, `scope:bonus` setzen und in Assessment-Catalog nicht mitzählen.

## 6. Offene Stundenwiederholung – Stichwortrubriken
Bestehende 14 Fragen bleiben. Erweitern um Stichwort-Karten (mündliche Selbsteinschätzung ohne automatische XP):
1. Erklär anhand der beiden Bilder Benzen. → 6 p-Orbitale, parallel senkrecht, 6 π-e− delokalisiert, oben/unten, Bindungsordnung 1,5, Stabilität. Nachfrage: Warum Kreis?
2. Mesomerie. → Grenzstrukturen, tatsächliche Verteilung dazwischen, kein Isomerwechsel. 
3. Benzen vs Alkene: Reaktionsverhalten, Gleichung Bromierung. → Substitution vs Addition, H ersetzt, C6H5Br + HBr.
4. Erkläre ROZ-Trend anhand Grafik. → Achsen, ansteigender Trend ± Ausreißer, Länge unverzweigt ↓ ROZ, Verzweigung ↑ ROZ.
5. Zeige am Rektifikationsturm jede Fraktion + Anwendung, Temperaturgradient, Glockenboden/Rücklauf/Vakuum. → siehe Schlüssel §3. 
6. Thermisches Cracken. → 450–850°C (Folie), lange Ketten → kürzere Alkane/Alkene, Radikale, Beispielbilanz. Nicht alle Verfahren.
7. Nenne/zeichne Reformierprozesse. → Isomerisierung, Cyclisierung, Dehydrierung, Summenbilanz.
8. Vergleiche Benzin/Diesel. → C5–10/C10–22, Zündkerze vs Einspritzen in heiße Luft, ROZ/CZ.
9. Erkläre alle sechs Stoffklassen an Halbstruktur. → Alkohol OH, Ether O, Aldehyd CHO, Keton CO innen, Säure COOH, Ester COO. 
10. Zeige Vanillin-Gruppen am Original. → CHO, OCH3, OH (phenolisch), 8 C, Positionen 1/3/4.
11. Begründe Siedepunktreihe F3. → vergleichbare Masse, VdW, Dipol, H-Brücken, Dimere.
12. Hydrophil/-phob und lipophil/-phob. → polare vs unpolare Tendenz, Beispiele Wasser/Heptan.
13. Bromwasser: Hex-1-en vs n-Heptan. → zwei Phasen, Brom bevorzugt organisch, Addition vs Substitution unter Licht. Spezifische Video-Beobachtungen nur falls überprüft.
14. Tollens. → Aldehydnachweis, Silberion reduziert, Silberspiegel, Aldehyd oxidiert / Keton i.d.R. negativ.
15. Zeichne einen Ester anhand vorgegebenem Name; erkläre O-Brücke und C=O. → Name bestimmt Säure- und Alkylanteil, nicht anzahlmäßig verwechseln.

## 7. Boss-Blueprint
16 Aufgaben mit Pool/Alternativen, binär automatisch bewertbar. Skill-Bänder (IDs sind Kernbeispiele, der spätere Agent wählt äquivalente geprüfte Aufgaben):
| Slot | Typ | Beispiele |
|---|---|---|
| 1 | C zählen, Bild/Formel | q-basis-02/04, det-01/03 |
| 2 | Polarität / Löslichkeit | q-basis-05/07, prop-sol-01 |
| 3 | Original-Panel Benzol | orb-01/02 |
| 4 | Mesomerie / effektive Bindung | orb-03, q-arom-05/06/07 |
| 5 | Reaktion Aromat/Alken | rx-arom-01/02, q-arom-08/09 |
| 6 | Turmgraph, Fraktion/Anwendung zuordnen | tower-01/02/03 (Grafik immer!) |
| 7 | Vakuum oder Entstehung/Seismik | tower-05/oil-origin-02/oil-search-01 |
| 8 | ROZ-Original ablesen und auswerten | roz-03/04/05 (Grafik immer!) |
| 9 | Thermisches Cracken oder Reformieren | rx-crack-01/02, reform-01/02/03 (Runde wechselt) |
| 10 | Treibstoffvergleich | q-oil-06/07/10, oil-motor-01/02 |
| 11 | Strukturbau O-Funktion | m-fg-02/03/05/06/07/09 |
| 12 | Name↔Formel | name-01..08, q-fg-06/09/11 (Estername vorgeben) |
| 13 | Markiere komplexes Molekül | det-05/06 (Bild immer!) |
| 14 | Klasse/Formel lesen | q-fg-01..08 (Auswahl ohne Dopplung zur Runde) |
| 15 | Siedepunkt-/Kräfte-Transfer | prop-boil-01/02 |
| 16 | Tollens oder Bromierung | prop-toll-01, prop-brom-01 |
In einer Runde kein identisches Item zweimal, auch wenn Formeln in mehreren Übungen vorkommen; kein q-erdoel-19, kein σ-sp²-Panel; Auswahloptionen immer neu mischen, freie Erklärungen nur mit objektiven Stichwortkarten/Zuordnung bewerten. Boss-Feedback erst nach Abgabe oder kompletten Durchlauf; volle Lösung im Review. Bei einem Slot mit vielen Unterteilen ist die Aufgabe ein Punkt und erfordert alle richtigen Teilzuordnungen. 
Check: 11/16 = 68,75% (kein TT); 12/16 = 75% (einmal tägliche 100 TT über gemeinsamen Ledger), 15/16 = 93,75%, 16/16 = 100%. Punkte/16 zusätzlich zur Prozentanzeige; gespeicherte Bestleistung ganzzahlig nach vereinbarter Rundung, niemals <16 richtige → 100%. Abbruch darf weder Bestwert noch tägliches Claim setzen.

## 8. Mindest-Qualitätscheck gegen Stoff vor Abgabe
Nutze STOFFMATRIX, um nicht versehentlich nur die beliebten Grafikaufgaben zu bauen. Jedes P0-Ziel hat eine tatsächlich lösbare Aufgabe mit Feedback. Prüfe zentrale Daten statt UI-Fake-Zahlen. Alle Zielgruppen sind deutsch, bei englischen Kürzeln (ROZ/CZ/TT) kurze Erklärung. Original-Quelle zu jeder Aufgabe als „Unterrichtsmaterial · Abschnitt“, umfangreiche Lehrmaterialtexte nicht vollständig kopieren. Fehlerkorrektur: Student sieht **warum** falsch, nicht nur rote Farbe. 
