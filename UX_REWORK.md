# Studyverse UX-Rework

**Leitprinzip:** Wir brauchen nicht weniger Features. Wir müssen weniger Features gleichzeitig zeigen.

## Roadmap

1. Globales UI-Fundament (Implementierung begonnen; Abnahme nach Browser-/CI-Prüfung)
2. Fortnite-inspiriertes Inventar-/Spind-Rework (Implementierung begonnen; Abnahme offen)
3. Mein Profil und Integration der Achievements (implementiert; Abnahme offen)
4. Item-Shop-Rework (implementiert; Abnahme offen)
5. Kenny und Begleiter-Integration (Implementierung; Abnahme offen)
6. Benachrichtigungs- und Belohnungssystem (Implementierung; Abnahme offen)
7. Abschließender globaler UX-Audit (geplant)

## Phase 1 – Architektur und Umsetzung

Die Angular-Hauptapp hat bereits eine gemeinsame Sidebar und Topbar, aber mehrere viewport-gebundene Sonderlayouts. Die sechs Trainer (Chemverse 1/2, Dsaiverse, Sharpverse, Mathsverse, Webverse) sind eigenständige HTML-Anwendungen. Kennyverse besitzt ein eigenes spielbezogenes Layout; die alte Daily-Route leitet dorthin um. Keine Navigation oder Besitzlogik wird verschoben.

- Gemeinsame Geometrie und Interaktions-Tokens in `public/shared/ux-foundation.css`: Sidebar, Topbar, Seiten- und Abschnittstitel, Abstände, Fokus und Scrollbar. Bestehende Theme-Farben bleiben die Quelle der Farbwerte.
- Angular: explizite Root-Shell-Klasse, einheitliche Desktop-Topbar, kompakter Dashboard-Hero, Hauptinhalts-Scrollgrenzen für Lernwelten, Achievements und Profil, zugänglicher aktiver Navigationszustand.
- Wiederverwendbare `ContextHelpComponent`: native Details/Summary, per Klick, Touch und Tastatur erreichbar. Erste Nutzung für Kauf-/Freischaltinformation; die konkreten Anforderungen und Preise bleiben im Item sichtbar.
- Redundante Dashboard-, Lernwelten-, Achievements-, Inventar- und Profil-Einführungen entfernt bzw. gekürzt; fachliche Inhalte unangetastet.
- Trainer: gemeinsame CSS-Datei, Desktop-Shell und Inhalts-Scroll für ältere Trainer, angepasste Scroll-Reset-Funktion. Bestehende Webverse- und Mathsverse-Spezialworkspaces bleiben erhalten. Kennyverse erhält die gemeinsame Desktop-Topbar-Höhe, ohne Spielmechanik zu verändern.
- Mobile: bestehende spezialisierte Layouts und Navigation bleiben erhalten; kein neuer globaler Desktop-Viewport-Zwang.
- Keine Änderungen an XP, TT-Preisen, Lernzielen, Drop-Chancen, Aufgaben, Lösungen, Speicher- oder Firestore-Strukturen.

## QA und noch offene Abnahme

- Bestehender Deployment-Workflow führt Angular-Build, Fach-/Economy-/Save-/Browser-Tests aus.
- Browser-Suite erweitert um die Desktop-Auflösungen 1920×1080, 1366×768 und 1280×720: Shell-Geometrie, Dokument-Scroll, Shop-Hilfe und Screenshots.
- Vorhandene Tablet-/Smartphone-Tests bleiben bestehen.
- Bei alten Trainern ist der Inhaltsbereich die Scrollgrenze; nicht alle lokalen Reiter sind bereits als eigener sticky Header zusammengefasst. Fach- und Spielworkspaces werden nicht pauschal umgebaut.
- Visuelle Einzelabnahme aller Unterseiten, Themes und Cosmetics sowie Prüfung auf abgeschnittene Inhalte stehen aus; ein erfolgreicher Build allein ist keine UX-Abnahme.
- Phase 2 wird separat umgesetzt.

## Regeln für Folgephasen

Layout-Tokens und gemeinsame Komponenten bevorzugen; keine zusätzliche Navigationsstruktur oder CSS-Sonderlösung ohne Bedarf. Kosten und Konsequenzen sichtbar lassen. Hilfetexte nur bei echtem Mehrwert. Keine Lerninhalte, Spielerfortschritte oder Economy-Parameter für UX-Zwecke ändern. Bei jeder Phase Desktop, Tablet, Smartphone und mehrere Themes prüfen; offene Punkte dokumentieren.

### CI-Nachbesserung

Der erste Lauf hat den fehlenden Scroll-Helper im isolierten Trainer-Testkontext und den entfernten Hinweis SPIELERVERZEICHNIS erkannt. Die Trainer verwenden jetzt einen kompatiblen Fallback auf window.scrollTo; die Freundesliste behält den kürzeren sachlichen Hinweis. Die gemeinsamen Styles werden auch in Angular als statische Ressource eingebunden. Der Versuch einer Bündelung überschritt das bestehende Initial-Bundle-Limit um 3,01 kB; das Limit bleibt unverändert. Die Tests bleiben unverändert aktiv.

## Phase 2 – Spind

- Bestehende Inventory-Route und Sidebar bleiben technisch erhalten; sichtbare Bezeichnung ist Spind. Desktop-Loadout mit acht festen Slots, separate kategoriebezogene Auswahl und Inline-Vorschau. Mobile behält den Zugang über die Shop-Reiter.
- Cosmetics werden ausschließlich aus dem vorhandenen Besitzkatalog angezeigt; Equip/Ablegen verwendet bestehende Methoden und Save-Logik. Skin und Begleiter-Slots verwenden bestehende Besitzprüfungen und Ausrüstung. Dino-Designer bleibt erreichbar.
- Keine Änderung an Kaufpreisen, Drops, Speicherschema oder Lerninhalten. Browser- und Build-Abnahme offen.

### Phase 2 – Nachbesserung

- Erster Spind-Stand auf main vorgefunden; keine parallelen Änderungen überschrieben. Spind erhält flexible Desktop-Panels und bei kleinen Bildschirmen einen erreichbaren Inhalts-Scroll. Dashboard verlinkt direkt zum Spind. Alte Hash-Aliasse `#inventory`, `#inventar`, `#locker` und `#spind` führen zum selben bestehenden Inventory-State.
- Standardavatar und -banner verwenden vorhandene Assets; leere Slots bleiben neutral. Die Inline-Vorschau zeigt den ausgewählten Kandidaten mit unveränderten übrigen Ausrüstungswerten, ohne den Spielstand zu speichern. Kenny-Herkunft bleibt sichtbar. Equip/Ablegen bleibt an die Besitzprüfung und vorhandene Save-Logik gebunden.
- Spind-Komponente wird erst beim Öffnen geladen, um das bestehende Initial-Bundle-Limit zu erhalten. Vorhandene Shop-Reiter bleiben als kompatible Verlinkung, speziell auf Smartphones.
- Alte Inventar-UI-Tests auf das neue Slot-Konzept angepasst: Reihenfolge, nur besessene Kategorie, Inline-Vorschau, unveränderte Tokens/Inventar bei Vorschau/Ausrüstung, echtes Banner, Kenny-Skins, mobiles Scrollen. Der Shop behält sein Vergleichsmodal. CI und visuelle Abnahme offen.

- CI: Die früheren Inventar-Assertions wurden erfolgreich ersetzt; Fach- und Funktionstests des ersten Folgecommits waren grün. Das Start-Bundle lag nach Spind-Lazy-Loading noch 5,28 kB über dem Limit. Daher wird auch der Dino-Designer erst bei Bedarf geladen. Kein höheres Budget. Die neue Auswahl verwendet eigene CSS-Klassen, damit alte Grid-Regeln des Inventars nicht eingreifen.

## Phase 3 – Mein Profil und Achievements

- Eigenes Profil behält Avatar, Namen, Titel, Level, XP-Fortschritt und vorhandene Rahmen-/Font-/Theme-Logik. Bestehende Banner- und Icon-Renderer sowie Effektpartikel werden wiederverwendet. Profil gestalten öffnet den Spind. Das fremde Player-Card-Modal bleibt unverändert; keine zusätzlichen öffentlichen Daten.
- Redundante Avatar- und Titelauswahl samt Modal und Handlern entfernt. Einstellungen (Anzeigename, Account, Abmelden, Backup/Restore) sind eine eigene Profil-Unteransicht über das Zahnrad. Bestehende Sicherheitsprüfungen bleiben.
- Achievements sind eine Profil-Unteransicht; Sidebar zeigt Mein Profil statt Achievements. Dashboard-Verlinkung und bestehendes go('achievements') führen dorthin, ebenso #achievements und #profile/achievements. Ein Statusfilter ersetzt die drei permanenten Filter; Details sind aufklappbar. Globaler Fortschritt ist unabhängig vom Filter.
- Kompakte Vorschau maximal vier erreichte Erfolge: vorhandene Aktivitätseinträge liefern bekannte Zeitpunkte, danach bestehende Katalogreihenfolge. Keine neuen Zeitstempel oder DB-Felder. Freunde werden nicht gezählt, da die vorhandene Liste ein öffentliches Spielerverzeichnis und keine bestätigte Freundesliste ist.
- Phase 2 unverändert übernommen. Vorheriger Browserlauf scheiterte beim sofortigen Auslesen nach Rückkehr aus dem Spind-Picker; Test wartet nun auf sichtbares Grid. Build und vollständiger Browserlauf müssen erneut geprüft werden.
- Keine Änderung an Achievement-IDs, Bedingungen, Belohnungen, Besitzdaten, Firestore oder Popup-Logik. Phase 4 bleibt unbegonnen.

- CI-Nachbesserung: Die optionale bestehende Achievement-Sortierung bleibt in einem aufklappbaren Bereich verfügbar, nur der Statusfilter ist dauerhaft sichtbar. Tests auf den Profilpfad und den neuen gemeinsamen Kenny-Statusfilter angepasst; die vorherige unspezifische Textprüfung für das Hauptprofil prüft jetzt die tatsächliche Player Card und die Achievement-Vorschau.

### Phase 3 – Dashboard und klare Seitenzuständigkeiten (Abschnitt 19)

- Dashboard: Was kann ich jetzt machen? Lernwelten direkt öffnen, tatsächlich begonnene Tests fortsetzen, abgeschlossene Lernlektionen und vorhandene Boss-Ergebnisse sehen, relevante Kenny-Season/Daily-Aktion und letzte echte Lernrunden. Kein zweites Profil: Level-Strip, XP/TT/Item-/Fach-Statistikreihe, Spind- und Achievement-Kachel entfernt. Freie Fläche wird nicht künstlich gefüllt. Bestehende Banner-Identität bleibt.
- Mein Profil: Was habe ich erreicht? Player Card, XP und kompakte Achievement-Übersicht, vollständige Erfolge als Unteransicht.
- Spind: Wie möchte ich aussehen? Cosmetics und bestehendes Begleiter-Loadout.
- Item-Shop: Was kann ich erwerben? Vorhandener Shop bleibt unverändert.
- Lernwelten: Was möchte ich lernen? Fach- und Testauswahl, eigentliche Lernaktivitäten.
- Einstellungen: Wie möchte ich Studyverse verwenden? Vorhandene Account- und Datenfunktionen als Profil-Unteransicht.
- Begonnene Tests werden aus vorhandenen Trainer-Snapshots (XP, gelöste Aufgaben, Lernlektionen, Boss) abgeleitet; Reihenfolge nutzt vorhandene Lernrunden-Zeitpunkte, sonst Katalogreihenfolge. Keine neuen Speicherdaten.
- Browser-Test prüft Abwesenheit redundanter Dashboard-Kacheln, direkte Fachnavigation und Desktop-Viewport. Der vorherige Profil-Browsertest scheiterte am mehrdeutigen Button-Locator im Leerzustand; jetzt wird der tatsächliche Alle-Achievements-Button eindeutig gewählt.

- Dashboard-Regressionstests prüfen jetzt den direkten Einstieg in das Fachverzeichnis und den separaten Weiterlernen-Einstieg statt des bisherigen allgemeinen Lernwelten-Links.

## Phase 4 – Item-Shop

- Kaufbar (Standard): freigeschaltete, unbesessene reguläre Angebote unabhängig vom TT-Bestand. Entdecken: alle regulären unbesessenen Angebote, auch gesperrte. Nur positive Preise und aktive SHOP_DROPS aus dem ursprünglichen SHOP_ITEMS-Katalog; saisonale Geschenke, Kenny-Items, kostenlose Exklusivbelohnungen und Archivitems sind keine regulären Shop-Angebote. Bestehende Boss-Titel mit Kaufpreis bleiben entsprechend ihrer vorhandenen Klassifikation kaufbar.
- Ein optionaler Filterbereich (Kategorie, Lernwelt, Sortierung); kompakte einheitliche Kacheln mit gemeinsamem CosmeticArt-Renderer. Detailbereich nutzt die vorhandene isolierte Live-Vorschau, mobil eine Unteransicht. Preis, Lernbedingung, Fortschritt, fehlende TT und Kaufaktion nur kontextbezogen. Keine doppelten Shop-/Spind-/Designer-Reiter; Spind auch mobil über Hauptnavigation.
- Kauf verwendet die vorhandene Besitz-/Token-/Save-Logik, mit zusätzlicher Shop-Kaufprüfung gegen Mehrfachklicks und nicht geladenen Cloudstand. Kein automatisches Equip beim Shop-Kauf. Bestehendes explizites Kaufen-und-Ausrüsten im Belohnungspopup bleibt bis Phase 6 erhalten. Keine Änderung der Firestore-Synchronisierungsarchitektur; geräteübergreifende atomare Käufe sind nicht neu implementiert.
- Phase 3 letzter Browserlauf scheiterte am unmittelbaren Auslesen der Spind-Kategorieauswahl; Test wartet auf erste Karte. Phase 4 Tests auf neues Konzept aktualisiert. Visuelle Abnahme offen; Auftrag endet mitten in Abschnitt 13, Phase 5 nicht begonnen.

- CI: Der erste Phase-4-Build und die Funktionstests waren erfolgreich. Browserprüfung auf tatsächliches Rendering nach Ansichtswechsel umgestellt. Alte Drop-Card-Klasse entfernt, damit keine großen Legacy-Kartenmaße eingreifen; mobile Navigation auf sieben Ziele angepasst. Ergänzter Kauf-Browsertest prüft fehlende TT, einmaligen Abzug bei Doppelklick, unveränderte Ausrüstung und gekauften Banner im Spind.

## Phase 5 – Kenny und Begleiter

- Gemeinsamer Angular-DinoDesigner: besessene Skins, vorhandener Idle-Sprite und Portraits, temporäre Auswahl, explizites Ausrüsten. Rig-Test bleibt als optionale Unteransicht. Spind-Skin-Slot, Begleiter und Season öffnen denselben Designer mit kontextbezogener Rückkehr. Altes Skin-Modal und Spind-Skin-Picker entfernt.
- Kennyverse ist eine eigenständige HTML-Anwendung. Der bestehende same-origin Angular-Panel-Mechanismus wird für den Designer wiederverwendet; das Quiz-/Boss-Session-Objekt und die aktuelle Seite bleiben erhalten. Während der separaten Pangea-Expedition gibt es keinen Skin-Wechsel. Cloud-Skinänderungen im eingebetteten Panel verwenden die vorhandene bedingte Firestore-Schreiblogik mit einem Skin-only Patch auf den aktuellen Remote-Stand statt einem vollständigen veralteten Profil. Kein neues Speicherschema.
- Spind-Slots Skin, Verteidigung, Angriff: dauerhaft freigeschaltete Startausrüstung (50 Funde pro Einzelitem, Kombinations-Kits weiterhin im Skillbaum). Temporäre Run-Fusionen bleiben im Platformer, dessen Mechanik unverändert ist. Keine neuen Items oder Fusionsregeln.
- Begleiter-Übersicht auf Kenny und relevante Aktionen reduziert; keine zukünftigen Platzhalterkarten. Season zeigt Fortschritt, Fütterungskosten, Frist und permanenten Begleiter; zusätzliche Regeln und Gewinnpool kontextbezogen. Bernstein-Labor ist im tatsächlichen Stand eine Konzeptansicht ohne aktive Forschung, Kosten oder Belohnungen. Keine erfundenen Aktionen. Gameplay, Atlas, Animation, Balance und Belohnungspopups unverändert.
- Phase 4 Browserlauf scheiterte am ausgeblendeten mobilen Spind-Button; die alte komponentenspezifische display:none-Regel wurde korrigiert. Designer-Regressionen auf explizites Equip und Rückkehr angepasst. Weitere Browser-/Cloud-Abnahme offen. Phase 6 nicht begonnen.

- CI-Nachbesserung: alte UI-Assertions für Platzhalterkarten und permanenten Gewinnpool durch Prüfungen der einzelnen Begleiter-Karte, kontextbezogenen Rückkehr und weiterhin erreichbaren Gewinnübersicht ersetzt. Build und vollständiger Browserlauf noch offen.

- CI: Der Build meldete TS2353 beim neuen Skin-only-Patch. Der vorhandene CloudSnapshot-Typ wird nun explizit verwendet. Zusätzlicher Kennyverse-Browsertest öffnet den gemeinsamen Designer aus einer beantworteten Quizfrage, prüft Vorschau ohne Speicherung, Ausrüsten, Rückkehr zur selben Frage und aktualisierte Skin-Darstellung.

## Phase 6 – Benachrichtigungen und Belohnungen

- Gemeinsames, reines Ereignismodell in `public/shared/notifications.js`; Ereignisse sind niemals Anspruchs- oder Zahlungsgrundlage. Stabile IDs für Level, Achievements, Käufe und freigeschaltete Items; wiederholbare Fütterung anhand Season/Feed-Zähler. Gelesen-Status wird monoton per OR zusammengeführt. Lokaler Zustand und privater User-Cloud-Snapshot, keine öffentlichen Daten und keine zusätzlichen Firestore-Rechte. Bestehende owner-only-Regeln für users/{uid} gelten weiterhin. Angular-Upload führt Historie mit Remote-Stand zusammen; bestehende bedingte Firestore-Schreiblogik und Konflikt-Retry verwendet.
- Glocke in Angular-Topbar, Dropdown mit 20 sichtbaren Ereignissen und Nachladen in 20er-Schritten, Einzel-/Alle-gelesen-Aktion, kontextbezogene Links. Technische Grenze: 250 neueste Ereignisse bzw. 80.000 serialisierte Zeichen; bei Erreichen des bestehenden 700k-Snapshot-Limits werden weitere älteste Historieneinträge entfernt, damit keine Zahlung am optionalen Historienfeld scheitert. Keine separate Query/Listener. Alte Einträge außerhalb des Fensters bleiben als tatsächliche Achievements/Items im Profil verfügbar. Keine historischen Zeitpunkte erfunden.
- Normale Freischaltungen/Käufe erzeugen kompakte Rückmeldung. Gratis-Lernziel-Items werden bei der bestehenden Freischaltprüfung direkt vergeben, unabhängig vom Schließen einer Darstellung. Alte Reveal-Queue wird ohne erneute Vergabe/Retro-Popup migriert. Besondere Lernrundenereignisse werden anhand eines Trainer-Sync-Vorgangs zusammen dargestellt; Fütterungsereignisse anhand desselben Season-Fortschritts. Altes Kauf-und-Equip-Karussell und Kenny-Skin-Dreifachpopup durch eine gemeinsame Präsentationskomponente ersetzt. Weihnachts- und verpflichtende Moderationsdarstellung bleiben. Keine globalen Meldungen für einzelne Quizantworten.
- Expedition: Fusions-/Einzelitem-Meilensteine in Historie statt automatischer Pause. Kein neues Gameplay, Preise, Skin-IDs oder Reward-Werte. Keine Freundschaftsanfragen vorhanden, Bernstein-Labor weiterhin Konzept.
- Einschränkungen: Glocke zunächst auf regulärer Angular-Shell, nicht in eigenständigen Trainer-HTML-Seiten oder laufender Expedition; lokaler Trainer-Fortschritt wird beim bestehenden Bridge-Sync verarbeitet. Standalone-Upload und Browser-Regressionen werden gesondert geprüft. Keine vollständige Echtzeit-Historie während des Spiels. Geräteübergreifende Economy-Transaktionen bleiben bestehende Architektur. Phase 7 nicht begonnen.

- Fortsetzung nach Verbindungsabbruch: Cloud-Merge und lokaler Zugriff auf Historie sind an die aktuelle UID gebunden. Alte Begleiter-Popups werden nicht erneut abgespielt. Zwei Node-Testumgebungen laden nun dasselbe Benachrichtigungsmodell wie der Browser; die vorhandenen Cloud- und Companion-Tests bleiben aktiv.

- Initial-Bundle lag nach der Integration 536 Bytes über dem bisherigen Limit. Veraltete, nicht mehr aufgerufene Kenny-Reveal-Handler entfernt; keine Budget-Erhöhung. Fehlendes optionales Darstellungs-Script blockiert die Belohnungsverarbeitung nicht.

- Browser-Regressionen für Lernrunden, Fütterung, Level 5, Skins samt Avatar/Banner, Token-Drops, Spind und Historie auf die neue gemeinsame Darstellung umgestellt. Einzelnes Markieren zusätzlich ohne Navigation möglich. Weitere Abnahme ausstehend.

- Erweiterung: Glocke und kompakte Historie auch in eigenständigen Lernwelten und Kennyverse. Gemeinsames Ereignismodell, keine automatische Unterbrechung der dortigen Quiz-/Boss-Zustände. Kontextlink zur bestehenden Angular-Ansicht anhand der Ereignis-ID; keine Daten aus fremden Konten. Gelesen-Status wird separat mit bedingter Änderung des jeweils aktuellen privaten Cloud-Snapshots gesichert (kein Überschreiben des Trainer- oder Economy-Zustands durch einen Klick auf die Glocke). Desktop und Mobil-Abnahme dieser Erweiterung noch offen.

- Initial-Bundle nach globaler Inbox-Erweiterung 555 Bytes über der Grenze; ungenutzte Katalog-/Inventarfilter-Getter entfernt, ohne das Budget anzuheben. Spind-Regression wartet auf die ausgewählte Karte und nicht auf den vorherigen Ausrüstungszustand. Browser-Test für die gemeinsame Historie auf allen eigenständigen Lernwelten ergänzt.

- Ergänzte REST-Mock-Prüfungen für Angular und Standalone: aktueller Remote-Spielstand bleibt beim Markieren als gelesen bis auf Historie unverändert, monotoner Gelesen-Status und Ablehnung fremder lokaler Historie. Kein Test mit echten Spieleraccounts. Der vorherige Commit bestand Angular-Build, MathsVerse und globale Cosmetics-Prüfungen; mobile Browser-Abnahme noch nicht bestätigt.

## Phase 7 – Globaler UX-Audit (erste Korrekturen, Abnahme offen)

- Ausgangsstand `3bd68bf`: Angular-Build und vorgelagerte Funktionsprüfungen erfolgreich, Pages-Deployment wegen Browserfehler im Spind nicht durchgeführt (Run 47078338395). Der Browser-Test wartet nach Rückkehr aus der Bannerauswahl auf die tatsächlich gerenderten acht Slots; die Assertion bleibt unverändert.
- Alte Shop-Benachrichtigungen ohne aktuelles Angebot führen in den Shop statt irrtümlich zu Achievements. Standalone-Historie erhält Tastaturfokus bei Aktualisierungen, benennt den Scrollbereich und stellt Ladefeedback zugänglich dar. Kurze Viewports erhalten eine kompaktere Inbox; bestehende Reward-/Economy-Logik unverändert.
- Weitere Abnahme, offene Einschränkungen und tatsächliche Testnachweise siehe `UX_AUDIT.md`. Kein Abschluss aller sieben Phasen behauptet.

### Deployment-Stabilisierung

- CI 47079343460: Build und Funktionsprüfungen erfolgreich, Spind-Rückkehrtest bestanden. Nächster Fehler: Cashback-Text unmittelbar nach Fütterung noch nicht aktualisiert, obwohl 6020 TT, 47 Fütterungen, 22 Extra-Fütterungen und der Drop im Save korrekt waren. Browser-Test wartet jetzt auf Start und Ende der Animation und den tatsächlichen 3300-TT-Text. Dieselben fachlichen Assertions bleiben bestehen. Designer-Rückkehr und Inbox prüfen explizit abgeschlossene UI-Zustände. Keine Spielregeln geändert, keine Testschritte deaktiviert. Neue CI-Abnahme offen.
