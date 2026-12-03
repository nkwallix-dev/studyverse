# Studyverse – Phase 7: UX-Audit

Stand: 03.12.2026. Geprüfte Ausgangsrevision: `3bd68bf38adf6c643b9aa0a5943130069d02fef4` (main).

## Status

Teilabnahme, kein vollständiger visueller Audit. Der letzte Deployment-Lauf [47078338395](https://github.com/nkwallix-dev/studyverse/actions/runs/47078338395) hat alle vorgelagerten Funktionsprüfungen und den Angular-Produktionsbuild bestanden. Der Chromium-Lauf scheiterte bei `scripts/test-mobile-layout.cjs:980` (0 statt 8 Slots nach Zurück aus der Bannerauswahl); Pages-Upload und Deploy wurden übersprungen. 48 Screenshots wurden als CI-Artefakt erzeugt, aber in dieser Umgebung nicht visuell ausgewertet. Frühere erfolgreiche Mathsverse- und globale Cosmetics-Workflows betreffen Revision 989ff49, nicht diese Korrektur.

## Geprüfte Quellbereiche und Befunde

| Bereich | Befund / Entscheidung |
|---|---|
| Dashboard | Lernwelten, Weiterlernen, aktuelle Season und Lernaktivitäten; keine zweite vollständige Profil-/Shop-Übersicht im betrachteten Template. |
| Spind | Acht Slots in vereinbarter Reihenfolge, Kategorieauswahl aus Besitzdaten, separate Vorschau. Permanenter Kenny-Startausrüstungsslot bleibt erhalten; Run-Fusionen bleiben im Spiel. Browser-Rückkehrtest synchronisiert nun mit sichtbarem Grid; keine Assertion entfernt. |
| Profil / Achievements | Profil-Unteransicht und eigener Einstellungen-Zugang laut UX-Dokumentation; keine erneute Cosmetics-Konfiguration einführen. |
| Shop | Kaufbar/Entdecken und optionaler Filter laut UX-Dokumentation und bestehendem Test; historische Shop-Links ohne Angebot landeten fälschlich in Achievements. Korrigiert. |
| Kenny | Gemeinsamer Designer und Rückkehrpfade im App-Code; Season-Kosten und Fortschritt vorhanden. Bernstein-Labor bleibt Konzept. Keine Gameplay-Änderung. |
| Benachrichtigungen | Gemeinsames Modell mit stabilen IDs, read-Union, privater Historie, Gruppierung und Größenlimit. Standalone-Neurendern konnte Tastaturfokus verlieren; Fokus wird jetzt wiederhergestellt, Ladezustand und Scrollbereich beschriftet, kurzer Viewport berücksichtigt. |
| Navigation / Layout | Gemeinsame Layout-Tokens und Desktop-Shell im Quellcode, vorhandene Browser-Prüfungen. |
| Sicherheit / Economy | Vorherige CI-Funktionsprüfungen erfolgreich; keine Änderungen an Regeln, Preisen, XP, Besitzständen oder Vergabelogik. Geräteübergreifende atomare Economy-Transaktionen sind weiterhin eine bekannte Architekturgrenze. |

## Neue Regressionen

- Acht tatsächliche Spind-Slots nach Rückkehr, auch 320/390 px bei 475 px Höhe; bisherige Assertion bleibt bestehen.
- Historisches, nicht mehr im Katalog vorhandenes Shop-Item öffnet Entdecken, nicht Achievements.
- Standalone-Inbox behält Fokus bei Aktualisierung und gibt ihn bei Escape an die Glocke zurück; bestehende Historien- und Besitzprüfungen bleiben erhalten.

## Ausstehende Abnahme

- CI des neuen Commits, vollständiger Chromium-Lauf und Pages-Deployment.
- Tatsächliche visuelle Kontrolle der Screenshots über alle geforderten Auflösungen und Themes; keine Screenshots als überprüft ausgeben, solange sie nicht angesehen wurden.
- End-to-End-Abnahme aller Lernwelten und Unterseiten, aller Cosmetics, Kenny-Animationen/Fusionen und sozialer Funktionen.
- Vollständige Accessibility-, Performance-, Cloud- und Account-Grenzfallabnahme; Benutzerfeedback eines neuen Spielers.
- Die in UX_REWORK.md dokumentierten früheren Einschränkungen gelten weiter, soweit nicht ausdrücklich behoben.

Die Arbeitsumgebung hatte Zugriff auf GitHub-Dateien und CI-Protokolle, aber keinen lokalen Git-Netzzugriff; lokale Build-/Browser-Tests wurden nicht ausgeführt. Die vorhandene CI bleibt die maßgebliche nächste technische Prüfung. Kein Test mit echten Spieleraccounts. Phase 7 bleibt offen, bis die wesentlichen Abnahmekriterien tatsächlich bestätigt sind.

### Deployment-Stabilisierung

- CI 47079343460: Build und Funktionsprüfungen erfolgreich, Spind-Rückkehrtest bestanden. Nächster Fehler: Cashback-Text unmittelbar nach Fütterung noch nicht aktualisiert, obwohl 6020 TT, 47 Fütterungen, 22 Extra-Fütterungen und der Drop im Save korrekt waren. Browser-Test wartet jetzt auf Start und Ende der Animation und den tatsächlichen 3300-TT-Text. Dieselben fachlichen Assertions bleiben bestehen. Designer-Rückkehr und Inbox prüfen explizit abgeschlossene UI-Zustände. Keine Spielregeln geändert, keine Testschritte deaktiviert. Neue CI-Abnahme offen.

- CI 47080389836 failed at an earlier intermittent avatar thumbnail measurement. Require the four expected owned thumbnails to be visible before measuring, retain equality assertion (with nonzero geometry), constrain thumbnail grid tracks and artwork height to their fixed slot. Also await committed equip/source states. No skipped test, no economy change. Full CI still required.

### Post-launch polish (03.12.2026)
- Desktop shop reserves detail width before selection; fixed card rows and stable scrollbar gutter. Compact comparison, prices and requirements remain accessible; short/mobile viewports retain scrolling fallback rather than hiding controls. Dashboard no longer repeats learning-world tiles; action cards share horizontal space. Context help uses native dialog with heading and close button.
- Notification backfill v1 derives historical milestones and owned items from the loaded profile, labels them as backfilled, deduplicates stable IDs and existing ownership entries, never grants TT/XP/items. No invented purchase times or unknowable historic random drops. Existing retention limit applies. CI and visual acceptance pending.
