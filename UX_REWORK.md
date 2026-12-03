# Studyverse UX-Rework

**Leitprinzip:** Wir brauchen nicht weniger Features. Wir müssen weniger Features gleichzeitig zeigen.

## Roadmap

1. Globales UI-Fundament (Implementierung begonnen; Abnahme nach Browser-/CI-Prüfung)
2. Fortnite-inspiriertes Inventar-/Spind-Rework (Implementierung begonnen; Abnahme offen)
3. Mein Profil und Integration der Achievements (geplant)
4. Item-Shop-Rework (geplant)
5. Kenny und Begleiter-Integration (geplant)
6. Benachrichtigungs- und Belohnungssystem (geplant)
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
