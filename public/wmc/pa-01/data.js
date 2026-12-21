window.WEBVERSE = {
  "version": 2,
  "lessons": [
    {
      "id": "Signals",
      "title": "Angular-Basis & Signals",
      "source": "Theorie 01 · S. 4–6, 15–17",
      "facts": [
        "Angular ist ein komponentenbasiertes TypeScript-Framework von Google für Single Page Applications (SPA): Eine HTML-Seite wird geladen, danach tauscht Angular gezielt Inhalte aus.",
        "Eine Komponente verbindet Klasse (.ts: Logik/Daten), Template (.html: Anzeige) und Styles (.css). @Component registriert Komponenten; @Injectable Services. CLI = Command Line Interface.",
        "CLI: npm install -g @angular/cli, ng new my-app, ng serve (localhost:4200). ng g c header erstellt eine Komponente, ng g s data einen Service.",
        "signal(0) erzeugt reaktiven Zustand. Lesen: count(); Setzen: count.set(5); Ändern: count.update(v => v + 1). Beim Lesen ohne () wird nicht der Wert abgefragt.",
        "computed(() => price() * quantity()) berechnet abhängige Werte, cached das Ergebnis und wird nur bei Änderung der gelesenen Signals aktualisiert.",
        "effect(() => console.log(count())) reagiert auf Änderungen und führt einen Seiteneffekt aus. Für Berechnungen computed() statt effect() verwenden."
      ],
      "trap": "Falle: computed() liefert einen berechneten Wert; effect() führt eine Aktion aus. Effects, die eigene gelesene Signals verändern, können Schleifen erzeugen."
    },
    {
      "id": "Komponenten",
      "title": "Eltern, Kind & Services",
      "source": "Theorie 01 · S. 8–13",
      "facts": [
        "@Input() transportiert Daten vom Parent zum Child als Einweg-Datenfluss: <app-child [name]=\"userName\">.",
        "@Output() itemSelected = new EventEmitter<string>(); meldet ein Ereignis Child → Parent; das Kind ruft .emit(item), der Parent verarbeitet (itemSelected)=\"onSelect($event)\".",
        "@ViewChild(ChildComponent) erlaubt dem Parent direkte Methoden-/Eigenschaftszugriffe ab ngAfterViewInit(); eng gekoppelt, deshalb sparsam. @ContentChild bezieht sich auf projizierten ng-content.",
        "Gemeinsame Services verbinden unabhängige Geschwister-Komponenten. @Injectable({ providedIn: 'root' }) erstellt eine geteilte Singleton-Instanz.",
        "RxJS BehaviorSubject und asObservable() verteilen Zustände als Observable; bei Subscriptions auf async-Pipe bzw. unsubscribe achten.",
        "Modern: input<T>(), input.required<T>(), output<T>() und model() ergänzen klassische Decorators; im Template bleiben [name] und (event) erhalten."
      ],
      "trap": "Falle: @Input() verändert den Parent nicht rückwirkend. Für Parent ↔ Child bietet model() echte Zwei-Wege-Bindung: [(checked)]=\"isChecked\"."
    },
    {
      "id": "Reaktivität",
      "title": "Signals vertieft",
      "source": "Theorie 01 · S. 15–21",
      "facts": [
        "Signals kapseln Werte, benachrichtigen ihre Leser bei Änderungen automatisch und ermöglichen feingranulare Change Detection.",
        "input.required<number>() verlangt bei der Kompilierung einen Wert; ein optionales input<string>() kann undefined sein.",
        "output<string>() sendet Ereignisse; model(false) kombiniert Input und Output als schreibbares Signal.",
        "Eine model-Änderung im Kind aktualisiert den Parent mit [(checked)]-Bindung. Bei @Input() wäre die Richtung nur Parent → Child.",
        "computed() ist bevorzugt für abgeleiteten Zustand; effect() eher für Logging, localStorage-Synchronisierung und echte Seiteneffekte.",
        "In bestehenden Projekten kann man schrittweise migrieren; toSignal()/toObservable() sind Brücken zu RxJS."
      ],
      "trap": "Falle: Ein Signal wird wie eine Funktion gelesen: value(), nicht value oder value.get()."
    },
    {
      "id": "Signal Forms",
      "title": "Signal Forms: Modell, Schema, Submit",
      "source": "Theorie 02 · S. 15–21",
      "facts": [
        "1. loginModel = signal({ email: '', password: '' }); 2. loginForm = form(loginModel); 3. <input [formField]=\"loginForm.email\">.",
        "FormField muss in den Komponenten-imports stehen, sonst ist die [formField]-Direktive unbekannt.",
        "Eine Schema-Funktion form(model, path => { required(path.email); email(path.email); minLength(path.password, 8); }) legt zentrale Regeln fest.",
        "Ein Feldstatus ist selbst reaktiv: loginForm.email().value(), .invalid(), .touched(), .errors() mit Klammern; Fehlermeldungen erst nach touched() anzeigen.",
        "submit(form, async () => ... ) markiert alle Felder, validiert und ruft die Aktion nur bei gültigem Formular auf; submitting() meldet eine laufende Aktion.",
        "Dynamische Felder: Array im Modell-Signal, @for(...; track field), Schema-Validierung je Eintrag mit applyEach()."
      ],
      "trap": "Falle: formField ist nicht formControlName. Die Folien unterscheiden Signal Forms, Reactive Forms und Template-driven Forms."
    },
    {
      "id": "Formulararten",
      "title": "Template-driven vs. Reactive vs. Signal Forms",
      "source": "Theorie 02 · S. 4–13, 22–23",
      "facts": [
        "Template-driven: Logik überwiegend im HTML; FormsModule und [(ngModel)] binden Feld ↔ Komponentenproperty. name-Attribut und #f=\"ngForm\" sind wichtig.",
        "ngForm / ngModel stellen valid, invalid, touched, untouched, dirty und pristine bereit. touched = Feld besucht und verlassen; dirty = Wert geändert.",
        "Reactive Forms: ReactiveFormsModule; FormControl für ein Feld, FormGroup für feste Feldgruppen, FormArray für variable Listen.",
        "FormBuilder.fb.group({ email: ['', [Validators.required, Validators.email]] }) erzeugt kürzer dieselbe FormGroup-Struktur.",
        "Validators.required/minLength/... können kombiniert werden; eigene Validatoren liefern null bei gültigem Wert, ansonsten ein Fehlerobjekt.",
        "Reactive Forms: (ngSubmit) zum Absenden, form.value zum Auslesen, valueChanges als Observable; bei Fehlern markAllAsTouched().",
        "Empfehlung der Folien: klein/einfach → Template-driven, komplex/testbar → Reactive, neu/signalzentriert → Signal Forms."
      ],
      "trap": "Falle: FormBuilder ist ein Hilfswerkzeug für Reactive Forms, keine vierte Formularart."
    },
    {
      "id": "Validierung",
      "title": "Regeln & dynamische Felder",
      "source": "Theorie 02 · S. 6, 11–12, 16–19",
      "facts": [
        "required prüft ein Pflichtfeld; email das E-Mail-Format; min/max einen Zahlenbereich; minLength/maxLength die Textlänge; pattern ein Muster.",
        "In Reactive Forms erhält ein Custom Validator ein AbstractControl und liefert ValidationErrors | null. null steht für gültig.",
        "Ein FormArray verändert seine Zahl von Feldern zur Laufzeit über push() und removeAt(index).",
        "Bei Signal Forms erzeugen schemaPath und required(schemaPath.email) feldbezogene Regeln; validate() dient eigenen Regeln.",
        "applyEach(schemaPath.skills, skill => required(skill.name)) prüft dynamische Listenfelder.",
        "Signal-Form-Fehler über field().errors() auslesen; submit() macht Felder touched und stoppt bei ungültigen Werten."
      ],
      "trap": "Falle: touched und dirty bedeuten nicht dasselbe. Ein Feld kann berührt, aber unverändert sein."
    },
    {
      "id": "HTTP",
      "title": "Frontend, Backend, HTTP & JSON",
      "source": "Theorie 03 · S. 4–9",
      "facts": [
        "Frontend = Angular-App im Browser; Backend = Server und Datenbank; HTTP = Hypertext Transfer Protocol für ihre Kommunikation.",
        "Request = Anfrage mit Methode, URL, Headers und optionalem Body; Response = Antwort mit Statuscode, Headers und Daten (Body).",
        "JSON = JavaScript Object Notation: textbasiertes Austauschformat für Objekte, z. B. { \"id\": 1, \"name\": \"Tasse\" }.",
        "REST = Representational State Transfer; RESTful APIs nutzen Ressourcen wie /articles und /articles/5 statt Verben im Pfad.",
        "CRUD = Create, Read, Update, Delete. GET liest, POST legt an, PUT ersetzt vollständig, PATCH verändert Teilbereiche, DELETE löscht.",
        "interface Article { id: number; name: string; } beschreibt Datentypen in TypeScript, validiert aber die echte Serverantwort nicht."
      ],
      "trap": "Falle: 4xx = Clientfehler, 5xx = Serverfehler; HTTP-Status 0 steht hier für einen nicht erreichbaren Server."
    },
    {
      "id": "HTTP-Ressourcen",
      "title": "httpResource & HttpClient",
      "source": "Theorie 03 · S. 10–18, 22–23",
      "facts": [
        "GET: articles = httpResource<Article[]>(() => url); ohne manuelles subscribe mit reaktiven Zuständen.",
        "isLoading() zeigt laufende Anfrage; error() den Fehler; hasValue() vorhandene Daten; value() die geladenen Daten; reload() lädt neu.",
        "Steckt ein Signal in der URL-Funktion, löst seine Änderung automatisch eine neue GET-Anfrage aus.",
        "POST/PUT/DELETE: HttpClient im Service über inject(HttpClient); Aufrufe liefern Observables. Ohne subscribe() wird die HTTP-Anfrage nicht abgeschickt.",
        "Nach erfolgreicher Änderung: subscribe(() => articles.reload()); so wird die Serverliste aktualisiert.",
        "json-server kann lokal db.json als Test-Backend bereitstellen (Port 3000), unabhängig vom Angular-Entwicklungsserver (Port 4200).",
        "Fehlersuche: DevTools F12 → Network; CORS = serverseitige Freigabe fremder Origin, 404 = falsche/nicht vorhandene URL."
      ],
      "trap": "Falle: httpResource.value() erst lesen, wenn Daten da sind, z. B. via hasValue()."
    },
    {
      "id": "Interceptors",
      "title": "HTTP-Interceptors & sichere Anfragen",
      "source": "Theorie 03 · S. 19–22; Theorie 04 · S. 24",
      "facts": [
        "Ein HttpInterceptorFn steht zwischen App und Server: kann Auth-Token anhängen, Fehler zentral behandeln oder Ladeindikatoren erfassen.",
        "HTTP-Requests sind unveränderlich: req.clone({ setHeaders: { Authorization: 'Bearer ...' } }) erzeugt eine angepasste Kopie.",
        "next(neueReq) reicht die Anfrage weiter. Ohne next(...) wird sie nicht gesendet.",
        "Registrierung: provideHttpClient(withInterceptors([authInterceptor])) in app.config.ts.",
        "Das Token stammt zentral aus dem AuthService, nicht aus hartcodierten Passwörtern oder Schlüsseln.",
        "Für Schreibanfragen einen Service verwenden; Typen, Fehlerzustände und Basis-URL zentral halten."
      ],
      "trap": "Falle: Interceptor schützt den Server nicht. Die echte Berechtigungsprüfung bleibt im Backend."
    },
    {
      "id": "Routing & Auth",
      "title": "SPA-Routing & Zugriffsgrundlagen",
      "source": "Theorie 04 · S. 4–8, 17–18",
      "facts": [
        "SPA = Single Page Application; Angular-Router tauscht Komponenten im <router-outlet> aus, ohne die gesamte Seite neu zu laden.",
        "Routes ordnet Pfade Komponenten zu; provideRouter(routes) registriert die Route-Konfiguration.",
        "routerLink navigiert intern, routerLinkActive markiert den aktiven Link. href=\"/articles\" lädt die App vollständig neu.",
        "RouterOutlet, RouterLink und RouterLinkActive müssen bei standalone Komponenten in imports stehen.",
        "Authentifizierung = Identität bestätigen (Wer bist du?); Autorisierung = Rechte prüfen (Was darfst du?).",
        "Login: Formular → Backend prüft → Token an App → AuthService hält Token → Interceptor schickt Bearer-Header."
      ],
      "trap": "Falle: Ein Guard schützt die Navigation im Browser, nicht die API auf dem Server."
    },
    {
      "id": "Routen & Parameter",
      "title": "Parameter, Weiterleitungen, Lazy Loading",
      "source": "Theorie 04 · S. 9–15",
      "facts": [
        "{ path: 'articles/:id', component: ArticleDetailComponent } verarbeitet URLs mit unterschiedlichen IDs. Parameterwerte sind Strings.",
        "withComponentInputBinding() verbindet Route- oder Query-Parameter mit input() Feldern gleichen Namens. Für :id z. B. id = input.required<string>().",
        "Pfadparameter /articles/5 identifiziert eine Ressource; Query-Parameter ?sort=price sind optionale Einstellungen.",
        "[routerLink]=\"['/articles', article.id]\" erzeugt eine URL mit ID. Router.navigate(['/articles']) navigiert aus TypeScript.",
        "redirectTo: 'articles' mit pathMatch: 'full' leitet nur den leeren Startpfad um. Wildcard ** gehört als letzte Route zur 404-Seite.",
        "children definiert Unterrouten mit eigenem router-outlet; loadComponent bzw. loadChildren führt Lazy Loading seltener Bereiche aus."
      ],
      "trap": "Falle: Der Router nimmt die erste passende Route. Wildcard zu früh fängt jede URL ab."
    },
    {
      "id": "Login & JWT",
      "title": "AuthService, JWT & Speicherung",
      "source": "Theorie 04 · S. 18–24",
      "facts": [
        "JWT = JSON Web Token; es besteht aus Header, Payload und Signatur, getrennt durch Punkte.",
        "Header = Signaturalgorithmus, Payload = Claims wie sub, role, exp, Signatur = Fälschungsschutz. Payload ist nicht verschlüsselt.",
        "Nach erfolgreichem Login speichert AuthService Token und Rolle zentral als Signals; isLoggedIn kann computed() nutzen.",
        "Authorization: Bearer <token> schickt das Token bei weiteren Anfragen mit; das Passwort wird nicht bei jeder Anfrage erneut übertragen.",
        "Token im localStorage überlebt einen Reload, ist aber bei XSS angreifbar; HttpOnly-Cookies sind laut Folien die sicherere Alternative.",
        "Bei Logout Token/Rolle entfernen, bei abgelaufenem/ungültigem Token (401) erneut anmelden."
      ],
      "trap": "Falle: JWT-Payload ist lesbar. Keine geheimen Daten in Payload oder Browser-Storage ablegen."
    },
    {
      "id": "Guards",
      "title": "Rollen, Guards & echte Sicherheit",
      "source": "Theorie 04 · S. 25–32",
      "facts": [
        "CanActivateFn schützt eine Route beim Betreten. authGuard prüft Loginstatus und gibt true oder UrlTree zur Loginseite zurück.",
        "adminGuard prüft die Rolle; canActivate: [authGuard, adminGuard] erfordert, dass beide Guards die Navigation erlauben.",
        "Ein ausgeblendeter Admin-Link (@if(auth.isAdmin())) ersetzt keinen Guard – und kein Guard ersetzt eine Backend-Prüfung.",
        "Backend validiert Token und Rechte auf jeder geschützten Anfrage; Frontend-Code kann durch Nutzer manipuliert werden.",
        "Nur HTTPS verwenden; keine Passwörter speichern; AuthService ist zentrale Tokenquelle für Guard und Interceptor.",
        "404-Seite und redirects sinnvoll einsetzen; kleine Guards sind leichter zu warten."
      ],
      "trap": "Falle: Guard-Ergebnis false blockiert bloß; ein UrlTree leitet gezielt weiter."
    },
    {
      "id": "Testing",
      "title": "Ziele & funktionale Anforderungen",
      "source": "Theorie 05 · S. 2–8, 11–13",
      "facts": [
        "Softwaretests sichern Qualität, prüfen Anforderungen, entdecken Fehler früh, fördern Vertrauen und verhindern teure Regressionen.",
        "Ariane 5 (4. Juni 1996): Software von Ariane 4 ohne realistische Tests wiederverwendet; eine fehlerhafte Umwandlung von 64-Bit-Gleitkomma auf 16-Bit-Ganzzahl löste einen Überlauf aus.",
        "Funktionale Tests prüfen WAS ein System tut: z. B. Login korrekt, Datei speichern. Nichtfunktionale Tests prüfen WIE gut es funktioniert.",
        "Black-Box-Test: Tester kennt nur Eingaben, Ausgaben und Anforderungen, nicht den internen Quellcode.",
        "Unit-Test = kleinste Einheit; Integrationstest = Zusammenarbeit; Systemtest = Gesamtsystem; Acceptance Test = Kundenabnahme; API-Test = Schnittstelle.",
        "Werkzeuge laut Folien: JUnit/NUnit/pytest (Unit), Selenium/Cypress (Web), Postman/SoapUI (API), Cucumber (BDD)."
      ],
      "trap": "Falle: Refactoring verändert interne Struktur bei gewünschterweise gleichem Verhalten; Regressionstest prüft, dass alte Funktionen weiterlaufen."
    },
    {
      "id": "Testverfahren",
      "title": "Nichtfunktional, manuell, automatisiert",
      "source": "Theorie 05 · S. 9–19",
      "facts": [
        "Nichtfunktional: Performance (Geschwindigkeit), Load (normale/steigende Last), Stress (Belastungsgrenze), Stability/Endurance (Dauerbetrieb).",
        "Security (Schutz), Usability (Bedienbarkeit), Compatibility (Geräte/Browser), Maintainability (Wartbarkeit), Scalability (Wachstum).",
        "Manuelle Tests: von Menschen, flexibel/explorativ und intuitiv; aber langsam und fehleranfällig bei Wiederholungen.",
        "Automatisierte Tests: Skripte führen Prüfungen schnell und reproduzierbar aus, kosten aber Einrichtung und Pflege.",
        "Exploratives Testen = gleichzeitig lernen, testen und gestalten ohne festen Testablauf. Testpläne haben definierte Schritte und erwartete Ergebnisse.",
        "Bugbericht: Reproduktionsschritte, erwartetes/tatsächliches Verhalten, Umgebung, Version und ggf. Bild dokumentieren.",
        "Smoke-Test prüft Grundfunktionen, End-to-End-Test einen kompletten Userflow, Regressionstest bereits bestehendes Verhalten."
      ],
      "trap": "Falle: Load prüft normale/steigende Last; Stress geht bewusst bis zur Grenze."
    },
    {
      "id": "Unit Tests",
      "title": "Jest-Syntax & automatische Tests",
      "source": "Theorie 05 · S. 19–20",
      "facts": [
        "Unit Tests prüfen einzelne Funktionen oder Methoden unabhängig von anderen Teilen; sie sind klein und schnell.",
        "Jest-Beispiel: describe('Calculator', () => { ... }) gruppiert eine Suite; test('add', () => { ... }) definiert einen Test.",
        "beforeEach(() => calc = new Calculator()) erzeugt für jeden Test eine frische Instanz.",
        "expect(calc.add(2, 3)).toBe(5) prüft das erwartete Ergebnis.",
        "Integrationstest prüft Zusammenspiel mehrerer Module; E2E-Test den vollständigen Ablauf vom Login bis zum Kauf.",
        "Statische Analyse bewertet Code ohne Ausführung; automatisierte Regressionstests helfen nach Änderungen."
      ],
      "trap": "Falle: Unit-Test = kleinste Einheit, nicht der gesamte Browser-Workflow."
    },
    {
      "id": "Code Smells",
      "title": "Lange Methoden, Architektur & Redundanz",
      "source": "Theorie 05 · S. 21–35",
      "facts": [
        "Code Smell = Hinweis auf Strukturproblem, nicht automatisch ein Bug. Erschwert oft Verständnis, Wartbarkeit und Tests.",
        "Long Method → kleine Funktionen; Large Class / God Object → nach Verantwortung teilen (Single Responsibility); Deep Nesting → Early Returns und optional chaining.",
        "Feature Envy → Verhalten zur Klasse mit den benötigten Daten verschieben; Divergent Change → Klasse nach Änderungsgründen trennen.",
        "Duplicated Code → gemeinsame Logik extrahieren; Shotgun Surgery → Änderung an vielen Stellen, durch Kapselung und gemeinsame Schnittstelle reduzieren.",
        "Mystery Names → sprechende Namen statt d(x); Comment Smell → Code klären statt schlechte Struktur mit Kommentaren kaschieren.",
        "Switch Statements statt Polymorphie und Refused Bequest (Unterklasse erbt unbenutzte Methoden) deuten auf fragwürdiges OOP-Design."
      ],
      "trap": "Falle: Ein einzelner Code Smell beweist keinen Fehler, weist aber auf möglichen Refactoring-Bedarf hin."
    }
  ],
  "arenas": [
    {
      "id": "core",
      "title": "QuizArena – Fix positiv",
      "questions": [
        {
          "q": "Wofür steht JSON?",
          "options": [
            "JavaScript Object Notation",
            "Java Serialized Object Network",
            "JavaScript Output Nodes",
            "Java Source Object Naming"
          ],
          "answer": "JavaScript Object Notation",
          "why": "JSON bezeichnet ein textbasiertes Datenaustauschformat und sieht wie ein JavaScript-Objekt aus.",
          "id": "qf01"
        },
        {
          "q": "Wofür steht SPA bei Angular?",
          "options": [
            "Single Page Application",
            "Server Page Architecture",
            "Single Program API",
            "Stateful Page Assembly"
          ],
          "answer": "Single Page Application",
          "why": "Angular aktualisiert innerhalb einer geladenen HTML-Seite die dargestellten Komponenten.",
          "id": "qf02"
        },
        {
          "q": "Was ist Angular?",
          "options": [
            "Ein TypeScript-basiertes Framework von Google für Web-Apps",
            "Eine Datenbank zur Speicherung von HTML",
            "Ein HTTP-Server für REST-APIs",
            "Ein Paketmanager für Webprojekte"
          ],
          "answer": "Ein TypeScript-basiertes Framework von Google für Web-Apps",
          "why": "Angular organisiert Weboberflächen in wiederverwendbaren Komponenten.",
          "id": "qf03"
        },
        {
          "q": "Welcher Teil einer Angular-Komponente enthält typischerweise die Logik?",
          "options": [
            "Die TypeScript-Klasse (.ts)",
            "Das Stylesheet (.css)",
            "Die JSON-Datei db.json",
            "Das Template (.html)"
          ],
          "answer": "Die TypeScript-Klasse (.ts)",
          "why": "Die Klasse hält Daten und Logik; Template zeigt Inhalte, CSS gestaltet sie.",
          "id": "qf04"
        },
        {
          "q": "Wie fließen Daten bei @Input()?",
          "options": [
            "Von Parent zu Child",
            "Von Child zu Parent als Event",
            "Zwischen beliebigen Geschwistern ohne Service",
            "Automatisch in die Datenbank"
          ],
          "answer": "Von Parent zu Child",
          "why": "Ein @Input ist eine einseitige Eingabe vom Elternteil an das Kind.",
          "id": "qf05"
        },
        {
          "q": "Wofür dient @Output() zusammen mit EventEmitter?",
          "options": [
            "Das Kind meldet ein Ereignis an den Parent",
            "Der Parent überschreibt einen Kind-Wert",
            "Ein Service wird als Singleton registriert",
            "Die Anwendung wird neu geladen"
          ],
          "answer": "Das Kind meldet ein Ereignis an den Parent",
          "why": "emit() sendet eine Nutzlast; $event nimmt sie im Parent entgegen.",
          "id": "qf06"
        },
        {
          "q": "Welcher Angular-Mechanismus eignet sich für Kommunikation unabhängiger Geschwister?",
          "options": [
            "Ein gemeinsamer Service",
            "@Input ohne gemeinsamen Parent",
            "@ViewChild auf beliebige Komponenten",
            "Eine CSS-Klasse"
          ],
          "answer": "Ein gemeinsamer Service",
          "why": "Ein zentraler Service entkoppelt Komponenten, die sich gegenseitig nicht kennen.",
          "id": "qf07"
        },
        {
          "q": "Wie wird der Wert von count = signal(0) gelesen?",
          "options": [
            "count()",
            "count.value",
            "count.get()",
            "count"
          ],
          "answer": "count()",
          "why": "Signalwerte ruft man wie Funktionen mit () auf; dadurch registriert Angular die Abhängigkeit.",
          "id": "qf08"
        },
        {
          "q": "Welcher Aufruf setzt ein Signal auf 5?",
          "options": [
            "count.set(5)",
            "count(5)",
            "count = 5",
            "count.emit(5)"
          ],
          "answer": "count.set(5)",
          "why": "set() ersetzt den gespeicherten Wert des writable Signal.",
          "id": "qf09"
        },
        {
          "q": "Wofür nutzt man computed()?",
          "options": [
            "Für einen automatisch aktualisierten abgeleiteten Wert",
            "Für HTTP-POST-Anfragen",
            "Zum Navigieren auf eine neue Route",
            "Zum Auslösen eines einmaligen DOM-Klicks"
          ],
          "answer": "Für einen automatisch aktualisierten abgeleiteten Wert",
          "why": "computed() reagiert auf gelesene Signals und cached den berechneten Wert.",
          "id": "qf10"
        },
        {
          "q": "Was ist der typische Zweck von effect()?",
          "options": [
            "Auf Signaländerungen mit einer Nebenwirkung reagieren",
            "Zwei Routen miteinander verbinden",
            "Den Signalwert im HTML deklarieren",
            "Ein Formular als Pflichtfeld markieren"
          ],
          "answer": "Auf Signaländerungen mit einer Nebenwirkung reagieren",
          "why": "effect() wird z. B. für Logging oder localStorage-Sync verwendet, nicht vorrangig für berechnete Werte.",
          "id": "qf11"
        },
        {
          "q": "Was ermöglicht model() in einer Kindkomponente?",
          "options": [
            "Echte Zwei-Wege-Bindung zwischen Parent und Child",
            "Nur unidirektionale Lesebindung",
            "Globale State-Verwaltung ohne Binding",
            "Eine HTTP-Anfrage mit Token"
          ],
          "answer": "Echte Zwei-Wege-Bindung zwischen Parent und Child",
          "why": "model() verbindet Eingabe und Ausgabe; das Template verwendet [(checked)].",
          "id": "qf12"
        },
        {
          "q": "Wo liegt die Formularlogik bei Template-driven Forms überwiegend?",
          "options": [
            "Im HTML-Template via ngModel",
            "In einem FormGroup-Baum im TypeScript",
            "Ausschließlich in einem Backend-Schema",
            "Im CSS der Formulare"
          ],
          "answer": "Im HTML-Template via ngModel",
          "why": "Template-driven nutzt FormsModule und [(ngModel)] für die Zwei-Wege-Bindung.",
          "id": "qf13"
        },
        {
          "q": "Welches Modul benötigen klassische Reactive Forms?",
          "options": [
            "ReactiveFormsModule",
            "FormsModule ohne ReactiveFormsModule",
            "RouterModule allein",
            "HttpClientModule allein"
          ],
          "answer": "ReactiveFormsModule",
          "why": "[formGroup] und formControlName werden über ReactiveFormsModule bereitgestellt.",
          "id": "qf14"
        },
        {
          "q": "Was stellt ein FormControl dar?",
          "options": [
            "Ein einzelnes Formularfeld mit Wert, Status und Validatoren",
            "Immer eine dynamische Liste vieler Felder",
            "Eine vollständige Route",
            "Eine REST-Antwort"
          ],
          "answer": "Ein einzelnes Formularfeld mit Wert, Status und Validatoren",
          "why": "FormControl ist die kleinste Einheit eines Reactive-Formulars.",
          "id": "qf15"
        },
        {
          "q": "Wofür steht ein FormGroup?",
          "options": [
            "Für mehrere zusammengehörende feste Formularfelder",
            "Für eine HTTP-Request-Gruppe",
            "Für mehrere dynamische Array-Einträge ohne Namen",
            "Für ein Stylesheet mit Selektoren"
          ],
          "answer": "Für mehrere zusammengehörende feste Formularfelder",
          "why": "FormGroup fasst FormControls unter benannten Schlüsseln zusammen.",
          "id": "qf16"
        },
        {
          "q": "Was bedeutet touched bei einem Formularfeld?",
          "options": [
            "Das Feld wurde besucht und wieder verlassen",
            "Der Feldwert wurde zwingend verändert",
            "Das Formular wurde erfolgreich gespeichert",
            "Das Feld besitzt keine Validatoren"
          ],
          "answer": "Das Feld wurde besucht und wieder verlassen",
          "why": "touched unterscheidet sich von dirty: dirty bedeutet Wertänderung.",
          "id": "qf17"
        },
        {
          "q": "Was bedeutet null als Rückgabe eines Custom Validators?",
          "options": [
            "Das Feld ist gültig",
            "Das Feld ist leer und immer ungültig",
            "Die Validierung wurde abgebrochen",
            "Die Eingabe wurde automatisch gelöscht"
          ],
          "answer": "Das Feld ist gültig",
          "why": "Bei Reactive-Validatoren bedeutet null keine Fehler; ein Fehlerobjekt bedeutet ungültig.",
          "id": "qf18"
        },
        {
          "q": "Welche drei Schritte beschreiben Signal Forms korrekt?",
          "options": [
            "signal()-Modell → form() → [formField]",
            "ngModel → new FormGroup → RouterLink",
            "HttpClient → FormBuilder → app.routes.ts",
            "effect() → @Output → ngSubmit"
          ],
          "answer": "signal()-Modell → form() → [formField]",
          "why": "Signal Forms legt das Datenmodell als Signal an und bindet Formularfelder über FormField.",
          "id": "qf19"
        },
        {
          "q": "Was übernimmt submit() bei Signal Forms?",
          "options": [
            "Markiert Felder als touched, validiert und führt die Aktion nur bei Gültigkeit aus",
            "Speichert ungültige Daten automatisch",
            "Ersetzt die HTTP-Methode POST durch GET",
            "Entfernt alle Feldvalidatoren"
          ],
          "answer": "Markiert Felder als touched, validiert und führt die Aktion nur bei Gültigkeit aus",
          "why": "submit() beendet bei ungültigen Feldern vor dem eigentlichen Handler.",
          "id": "qf20"
        },
        {
          "q": "Welche HTTP-Methode liest Daten, ohne einen neuen Eintrag anzulegen?",
          "options": [
            "GET",
            "POST",
            "PUT",
            "DELETE"
          ],
          "answer": "GET",
          "why": "GET ist für Lesen/Read gedacht.",
          "id": "qf21"
        },
        {
          "q": "Welche HTTP-Methode legt normalerweise eine Ressource neu an?",
          "options": [
            "POST",
            "GET",
            "PATCH",
            "DELETE"
          ],
          "answer": "POST",
          "why": "POST erzeugt einen neuen Datensatz; PUT ersetzt eine Ressource vollständig.",
          "id": "qf22"
        },
        {
          "q": "Was ist der Unterschied zwischen PUT und PATCH?",
          "options": [
            "PUT ersetzt komplett, PATCH ändert Teilbereiche",
            "PUT liest, PATCH löscht",
            "PUT fügt nur an, PATCH ersetzt alles",
            "Beide bedeuten ausschließlich GET"
          ],
          "answer": "PUT ersetzt komplett, PATCH ändert Teilbereiche",
          "why": "Die Methoden legen fest, wie eine bestehende Ressource aktualisiert wird.",
          "id": "qf23"
        },
        {
          "q": "Wofür steht CRUD?",
          "options": [
            "Create, Read, Update, Delete",
            "Copy, Render, Upload, Debug",
            "Create, Route, Update, Deploy",
            "Connect, Read, Upload, Disable"
          ],
          "answer": "Create, Read, Update, Delete",
          "why": "CRUD umfasst die vier grundlegenden Datenoperationen.",
          "id": "qf24"
        },
        {
          "q": "Welche Antwort gehört zu 404?",
          "options": [
            "Not Found",
            "Created",
            "No Content",
            "Unauthorized"
          ],
          "answer": "Not Found",
          "why": "404 ist ein Clientfehler: Die angeforderte Ressource existiert nicht.",
          "id": "qf25"
        },
        {
          "q": "Was bedeutet HTTP 201?",
          "options": [
            "Created – eine Ressource wurde angelegt",
            "Unauthorized – nicht angemeldet",
            "Server Error – interne Ausnahme",
            "Not Found – fehlende Route"
          ],
          "answer": "Created – eine Ressource wurde angelegt",
          "why": "2xx bedeutet Erfolg; 201 ist speziell die Erstellung einer Ressource.",
          "id": "qf26"
        },
        {
          "q": "Wofür nutzt man httpResource in den Folien hauptsächlich?",
          "options": [
            "GET-Anfragen mit Lade-, Fehler- und Datenzuständen",
            "POST/PUT/DELETE ohne subscribe",
            "Für Benutzerrollen und Route-Guards",
            "Zum Styling reaktiver Komponenten"
          ],
          "answer": "GET-Anfragen mit Lade-, Fehler- und Datenzuständen",
          "why": "httpResource stellt isLoading(), error(), hasValue(), value() und reload() bereit.",
          "id": "qf27"
        },
        {
          "q": "Wann wird ein HttpClient-POST-Observable im gezeigten Muster tatsächlich ausgeführt?",
          "options": [
            "Wenn es subscribed wird",
            "Schon beim Erstellen des Observables",
            "Erst bei einem CSS-Update",
            "Erst nach einem Router-Redirect"
          ],
          "answer": "Wenn es subscribed wird",
          "why": "Die Folien zeigen: ohne subscribe wird die Anfrage nicht abgeschickt.",
          "id": "qf28"
        },
        {
          "q": "Wozu dient ein HTTP-Interceptor?",
          "options": [
            "Anfragen zentral abfangen oder erweitern, etwa um Bearer-Token",
            "JSON im Browser automatisch verschlüsseln",
            "Angular-Routen statisch generieren",
            "HTML-Templates mit CSS verknüpfen"
          ],
          "answer": "Anfragen zentral abfangen oder erweitern, etwa um Bearer-Token",
          "why": "Der Interceptor wird zwischen App und Server aufgerufen.",
          "id": "qf29"
        },
        {
          "q": "Was macht <router-outlet> in einer Angular-SPA?",
          "options": [
            "Zeigt die Komponente der aktuellen Route an",
            "Speichert Auth-Token im Browser",
            "Validiert Formulare vor dem Absenden",
            "Definiert REST-Statuscodes"
          ],
          "answer": "Zeigt die Komponente der aktuellen Route an",
          "why": "Der Router tauscht im Outlet Inhalte aus.",
          "id": "qf30"
        },
        {
          "q": "Welche Navigation vermeidet ein vollständiges Neuladen der Angular-App?",
          "options": [
            "routerLink",
            "Ein direktes href=\"/articles\"",
            "location.reload()",
            "Ein neues HTML-Dokument pro Seite"
          ],
          "answer": "routerLink",
          "why": "routerLink navigiert über den Angular-Router innerhalb der SPA.",
          "id": "qf31"
        },
        {
          "q": "Was bedeutet :id in der Route articles/:id?",
          "options": [
            "Ein variabler Pfadparameter",
            "Ein verpflichtender Query-Parameter",
            "Der Name eines Services",
            "Ein HTTP-Statuscode"
          ],
          "answer": "Ein variabler Pfadparameter",
          "why": "Ein :id-Platzhalter passt etwa auf /articles/5; der Wert wird als String gelesen.",
          "id": "qf32"
        },
        {
          "q": "Was ist ein Query-Parameter?",
          "options": [
            "Eine optionale Einstellung wie ?sort=price",
            "Der feste Hauptpfad /articles/5",
            "Ein JWT-Signaturabschnitt",
            "Ein Fehlercode des Backends"
          ],
          "answer": "Eine optionale Einstellung wie ?sort=price",
          "why": "Query-Parameter stehen hinter ? und eignen sich z. B. für Sortierung und Filter.",
          "id": "qf33"
        },
        {
          "q": "Was bezeichnet Authentifizierung?",
          "options": [
            "Die Identität des Nutzers prüfen",
            "Die Berechtigungen nach Rollen vergeben",
            "Eine URL in eine Komponente umwandeln",
            "Eine Anfrage per REST löschen"
          ],
          "answer": "Die Identität des Nutzers prüfen",
          "why": "Authentifizierung beantwortet Wer bist du?, Autorisierung Was darfst du?.",
          "id": "qf34"
        },
        {
          "q": "Was ist Autorisierung?",
          "options": [
            "Prüfen, welche Aktionen eine Identität ausführen darf",
            "Die Identität beim Login bestätigen",
            "Die Antwort eines GET-Requests",
            "Ein Formular im HTML erstellen"
          ],
          "answer": "Prüfen, welche Aktionen eine Identität ausführen darf",
          "why": "Autorisierung betrifft Rollen und Berechtigungen nach der Identitätsprüfung.",
          "id": "qf35"
        },
        {
          "q": "Wofür steht JWT?",
          "options": [
            "JSON Web Token",
            "JavaScript Web Template",
            "Java Web Transfer",
            "JSON Web TypeScript"
          ],
          "answer": "JSON Web Token",
          "why": "Ein JWT besteht aus Header, Payload und Signatur.",
          "id": "qf36"
        },
        {
          "q": "Was soll ein authGuard hauptsächlich tun?",
          "options": [
            "Navigation auf geschützte Routen erlauben oder umleiten",
            "Datenbankrechte auf dem Server ersetzen",
            "Automatisch alle Token signieren",
            "Den Passwort-Hash im Browser erzeugen"
          ],
          "answer": "Navigation auf geschützte Routen erlauben oder umleiten",
          "why": "Guards prüfen die Navigation; der Server muss Zugriffsrechte selbst kontrollieren.",
          "id": "qf37"
        },
        {
          "q": "Was prüft ein funktionaler Softwaretest?",
          "options": [
            "Ob die vorgesehenen Funktionen korrekt arbeiten",
            "Wie schnell das System unter Last bleibt",
            "Wie gut die Benutzeroberfläche optisch wirkt",
            "Wie wartbar der Code langfristig ist"
          ],
          "answer": "Ob die vorgesehenen Funktionen korrekt arbeiten",
          "why": "Funktional fragt Was tut das System?; nichtfunktional fragt Wie gut?.",
          "id": "qf38"
        },
        {
          "q": "Was ist ein Unit-Test?",
          "options": [
            "Ein Test einer kleinen Funktion oder Methode isoliert",
            "Ein Test aller Seiten und Dienste gleichzeitig",
            "Ein Test ausschließlich durch Kunden vor Abnahme",
            "Ein Test nur der Serverauslastung"
          ],
          "answer": "Ein Test einer kleinen Funktion oder Methode isoliert",
          "why": "Unit-Tests sind klein, schnell und prüfen einzelne Bausteine.",
          "id": "qf39"
        },
        {
          "q": "Was ist ein Code Smell?",
          "options": [
            "Ein Hinweis auf möglicherweise problematische Code-Struktur, nicht zwingend ein Bug",
            "Ein sicher nachgewiesener Laufzeitfehler",
            "Ein spezieller HTTP-Status",
            "Ein fehlgeschlagener Testbericht"
          ],
          "answer": "Ein Hinweis auf möglicherweise problematische Code-Struktur, nicht zwingend ein Bug",
          "why": "Code Smells weisen auf Wartbarkeitsrisiken hin und können durch Refactoring reduziert werden.",
          "id": "qf40"
        }
      ]
    },
    {
      "id": "plus",
      "title": "QuizArena – Positiv und mehr",
      "questions": [
        {
          "q": "Wann ist @ViewChild üblicherweise erstmals verfügbar?",
          "options": [
            "Ab ngAfterViewInit()",
            "Schon im Konstruktor immer garantiert",
            "Nur nach ngOnDestroy()",
            "Erst nach dem Absenden eines Formulars"
          ],
          "answer": "Ab ngAfterViewInit()",
          "why": "Der Parent kann ab ngAfterViewInit() auf die View-Child-Instanz zugreifen.",
          "id": "qp01"
        },
        {
          "q": "Wofür wird @ContentChild statt @ViewChild eingesetzt?",
          "options": [
            "Zum Zugriff auf projizierten Inhalt über ng-content",
            "Um HttpClient in einen Service zu injizieren",
            "Zum Schreiben von Query-Parametern",
            "Um einen Component-Output zu emittieren"
          ],
          "answer": "Zum Zugriff auf projizierten Inhalt über ng-content",
          "why": "@ContentChild adressiert projizierten Inhalt, @ViewChild Elemente der eigenen View.",
          "id": "qp02"
        },
        {
          "q": "Was garantiert providedIn: 'root' bei einem Angular-Service?",
          "options": [
            "Eine appweit gemeinsam verwendete Singleton-Instanz",
            "Eine neue Instanz pro EventEmitter-Aufruf",
            "Eine eigene Instanz für jede Property",
            "Einen Service ohne Dependency Injection"
          ],
          "answer": "Eine appweit gemeinsam verwendete Singleton-Instanz",
          "why": "Der Root-Injector stellt die gemeinsame Serviceinstanz bereit.",
          "id": "qp03"
        },
        {
          "q": "Welche Anforderung gilt bei BehaviorSubject-Kommunikation über Observables?",
          "options": [
            "Subscriptions angemessen verwalten, etwa mit async-Pipe",
            "Immer eine Seite neu laden",
            "Alle Daten über @ViewChild übertragen",
            "Jedes Observable zwingend mit computed() ersetzen"
          ],
          "answer": "Subscriptions angemessen verwalten, etwa mit async-Pipe",
          "why": "Ohne Subscription-Management drohen unerwünschte laufende Abonnements.",
          "id": "qp04"
        },
        {
          "q": "Welche Behauptung über computed() stimmt?",
          "options": [
            "Es cached das Ergebnis bis sich gelesene Abhängigkeiten ändern",
            "Es schreibt automatisch in localStorage",
            "Es muss stets durch .set() aktualisiert werden",
            "Es führt primär Seiteneffekte wie console.log aus"
          ],
          "answer": "Es cached das Ergebnis bis sich gelesene Abhängigkeiten ändern",
          "why": "computed() nutzt Memoization für abgeleitete Werte.",
          "id": "qp05"
        },
        {
          "q": "Was ist eine typische Gefahr, wenn ein effect() ein Signal verändert, das er selbst liest?",
          "options": [
            "Eine reaktive Endlosschleife",
            "Ein automatisch gültiges Formular",
            "Ein HTTP 204",
            "Eine sichere Zwei-Wege-Bindung"
          ],
          "answer": "Eine reaktive Endlosschleife",
          "why": "Der Effect kann dadurch erneut ausgelöst werden.",
          "id": "qp06"
        },
        {
          "q": "Was bewirkt input.required<number>()?",
          "options": [
            "Ein verpflichtendes Signal-Input mit Compile-Zeit-Prüfung",
            "Ein EventEmitter für Numbers",
            "Eine FormArray-Liste",
            "Ein HTTP-Parameter als String"
          ],
          "answer": "Ein verpflichtendes Signal-Input mit Compile-Zeit-Prüfung",
          "why": "input.required fordert für die Komponente einen übergebenen Inputwert.",
          "id": "qp07"
        },
        {
          "q": "Was ist beim Wechsel von @Input/@Output zu input()/output() im Parent-Template gleich?",
          "options": [
            "[name] für Inputs und (event) für Outputs",
            "Alle Bindungen werden zu [(ngModel)]",
            "@ViewChild wird zwingend required",
            "Die Bindungen werden zu plain href"
          ],
          "answer": "[name] für Inputs und (event) für Outputs",
          "why": "Die neue API verwendet weiterhin Property- und Event-Bindings.",
          "id": "qp08"
        },
        {
          "q": "Welchen Zweck haben toSignal() und toObservable()?",
          "options": [
            "Brücken zwischen Observable- und Signal-Welt",
            "Ersetzen sämtlicher REST-Endpunkte",
            "Automatische Validierung von JWTs",
            "Umwandlung von CSS zu TypeScript"
          ],
          "answer": "Brücken zwischen Observable- und Signal-Welt",
          "why": "Sie erleichtern laut Präsentation die schrittweise Migration bestehender Angular-Anwendungen.",
          "id": "qp09"
        },
        {
          "q": "Wofür dient FormBuilder bei Reactive Forms?",
          "options": [
            "Er verkürzt die Erzeugung von FormGroups und Controls",
            "Er ist eine eigene vierte Formularstrategie",
            "Er speichert Formularwerte im Backend",
            "Er ersetzt das ReactiveFormsModule"
          ],
          "answer": "Er verkürzt die Erzeugung von FormGroups und Controls",
          "why": "FormBuilder baut dieselbe Reactive-Forms-Struktur mit weniger Boilerplate.",
          "id": "qp10"
        },
        {
          "q": "Welche Zuordnung ist bei Reactive Forms korrekt?",
          "options": [
            "FormArray: variable Liste gleichartiger Felder",
            "FormGroup: ein einzelner primitiver Wert",
            "FormControl: komplettes Routing",
            "FormBuilder: Pflicht zur DOM-Manipulation"
          ],
          "answer": "FormArray: variable Liste gleichartiger Felder",
          "why": "FormArray lässt Felder zur Laufzeit per push/removeAt hinzufügen oder entfernen.",
          "id": "qp11"
        },
        {
          "q": "Was liefert valueChanges bei Reactive Forms?",
          "options": [
            "Ein Observable mit Änderungen der Formularwerte",
            "Ein statisches Array der Validatoren",
            "Ein Promise ausschließlich nach submit()",
            "Den aktuellen Router-Pfad"
          ],
          "answer": "Ein Observable mit Änderungen der Formularwerte",
          "why": "valueChanges kann für Live-Vorschau oder Auto-Save subscribed werden.",
          "id": "qp12"
        },
        {
          "q": "Welche Operation zeigt Fehlermeldungen eines Reactive Form auch bei noch unberührten Feldern?",
          "options": [
            "markAllAsTouched()",
            "router.navigate()",
            "formArray.removeAt(0)",
            "httpResource.reload()"
          ],
          "answer": "markAllAsTouched()",
          "why": "markAllAsTouched() setzt den Berührungsstatus, damit Validatorfehler angezeigt werden.",
          "id": "qp13"
        },
        {
          "q": "Welche Bedeutung hat pristine im Formularstatus?",
          "options": [
            "Der Wert wurde noch nicht verändert",
            "Das Feld wurde besucht und wieder verlassen",
            "Das Formular wurde erfolgreich übertragen",
            "Eine Regel ist verletzt"
          ],
          "answer": "Der Wert wurde noch nicht verändert",
          "why": "pristine ist das Gegenstück zu dirty.",
          "id": "qp14"
        },
        {
          "q": "Was ist in Signal Forms schemaPath?",
          "options": [
            "Der Zugriffspfad auf Modellfelder für Validatorregeln",
            "Eine Backend-URL zum Formularspeichern",
            "Ein Router-Redirect",
            "Eine CSS-Selektorliste"
          ],
          "answer": "Der Zugriffspfad auf Modellfelder für Validatorregeln",
          "why": "required(schemaPath.email) hängt eine Regel an das entsprechende Modellfeld.",
          "id": "qp15"
        },
        {
          "q": "Welche Signal-Forms-Funktion prüft jedes Element einer dynamischen Liste?",
          "options": [
            "applyEach()",
            "FormBuilder.group()",
            "@ViewChild()",
            "Router.navigate()"
          ],
          "answer": "applyEach()",
          "why": "applyEach() wendet Schema-Regeln auf alle Arrayeinträge an.",
          "id": "qp16"
        },
        {
          "q": "Welche Syntax liest den Fehlerstatus eines Signal-Forms-Feldes?",
          "options": [
            "loginForm.email().invalid()",
            "loginForm.email.invalid",
            "loginForm.invalid.email",
            "loginForm.email.errors"
          ],
          "answer": "loginForm.email().invalid()",
          "why": "Signal Forms stellt Status und Fehlerlisten selbst als Signals mit () bereit.",
          "id": "qp17"
        },
        {
          "q": "Wie reagiert eine Signal-Forms-Eingabe auf Änderungen am Signal-Modell?",
          "options": [
            "[formField] synchronisiert Feld und Signal in beide Richtungen",
            "Nur ein Browser-Reload synchronisiert Daten",
            "Es wird automatisch ein PUT gesendet",
            "Es ist zwingend ein EventEmitter nötig"
          ],
          "answer": "[formField] synchronisiert Feld und Signal in beide Richtungen",
          "why": "Das Signal-Modell und die Eingabefelder bleiben durch [formField] reaktiv verbunden.",
          "id": "qp18"
        },
        {
          "q": "Welche URL ist nach REST-Konvention am sinnvollsten, um Artikel 5 zu löschen?",
          "options": [
            "DELETE /articles/5",
            "GET /deleteArticle?5",
            "POST /removeArticle/5",
            "DELETE /getArticles"
          ],
          "answer": "DELETE /articles/5",
          "why": "REST nutzt Ressourcenbezeichnungen im Pfad und die Aktion in der HTTP-Methode.",
          "id": "qp19"
        },
        {
          "q": "Was bedeutet ein HTTP-Status 204?",
          "options": [
            "Erfolg ohne Antwortinhalt (No Content)",
            "Fehlerhafte Anfrage",
            "Erstellte Ressource mit Body",
            "Backend nicht erreichbar"
          ],
          "answer": "Erfolg ohne Antwortinhalt (No Content)",
          "why": "204 liegt in der 2xx-Erfolgsklasse; der Response-Body ist leer.",
          "id": "qp20"
        },
        {
          "q": "Welcher Statuscode steht für nicht angemeldet und welcher für nicht gefunden?",
          "options": [
            "401 und 404",
            "403 und 201",
            "200 und 500",
            "204 und 400"
          ],
          "answer": "401 und 404",
          "why": "401 = Unauthorized/nicht angemeldet; 404 = Not Found.",
          "id": "qp21"
        },
        {
          "q": "Was bedeutet HTTP-Status 0 in der gezeigten Angular-Fehlersuche?",
          "options": [
            "Der Server war nicht erreichbar",
            "Die Ressource wurde erfolgreich erstellt",
            "Der Server meldet No Content",
            "Der Benutzer hat keine Adminrolle"
          ],
          "answer": "Der Server war nicht erreichbar",
          "why": "Status 0 entsteht hier bei Netzwerk- oder Verbindungsproblemen.",
          "id": "qp22"
        },
        {
          "q": "Worin liegt eine typische Einschränkung eines TypeScript-Interfaces für Serverdaten?",
          "options": [
            "Es validiert die JSON-Antwort nicht zur Laufzeit",
            "Es erlaubt keine String-Properties",
            "Es kann nicht mit httpResource kombiniert werden",
            "Es ersetzt alle HTTP-Header"
          ],
          "answer": "Es validiert die JSON-Antwort nicht zur Laufzeit",
          "why": "TypeScript-Typen existieren beim Programmieren, garantieren keine echte Datenstruktur des Backends.",
          "id": "qp23"
        },
        {
          "q": "Was löst bei httpResource mit URL-Funktion eine neue Anfrage aus?",
          "options": [
            "Die Änderung eines Signals, das in der URL-Funktion gelesen wird",
            "Ein beliebiger CSS-Klassenwechsel",
            "Das Lesen eines leeren FormControls",
            "Ein Konsolen-Log"
          ],
          "answer": "Die Änderung eines Signals, das in der URL-Funktion gelesen wird",
          "why": "httpResource verfolgt Signal-Abhängigkeiten innerhalb seiner URL-Funktion.",
          "id": "qp24"
        },
        {
          "q": "Warum ruft man nach erfolgreichem POST oft articles.reload() auf?",
          "options": [
            "Damit httpResource die aktuelle Serverliste neu lädt",
            "Damit der POST rückgängig gemacht wird",
            "Damit HttpClient keine Subscription benötigt",
            "Damit der Router automatisch nach /login umleitet"
          ],
          "answer": "Damit httpResource die aktuelle Serverliste neu lädt",
          "why": "reload() holt nach dem Schreiben den tatsächlichen Serverzustand.",
          "id": "qp25"
        },
        {
          "q": "Welche Aussage zu CORS passt zur Präsentation?",
          "options": [
            "Das Backend muss fremde Ursprünge der Anfrage erlauben",
            "CORS ist ein Angular-Formularvalidator",
            "CORS bezeichnet einen HTTP-Status 201",
            "CORS wird ausschließlich durch TypeScript-Interfaces gelöst"
          ],
          "answer": "Das Backend muss fremde Ursprünge der Anfrage erlauben",
          "why": "Cross-Origin-Probleme hängen an Freigaben wie Access-Control-Allow-Origin.",
          "id": "qp26"
        },
        {
          "q": "Warum wird der Request in einem HttpInterceptorFn geklont?",
          "options": [
            "HttpRequest ist unveränderlich und Änderungen brauchen eine Kopie",
            "Der Backendserver verlangt bei jeder GET-Anfrage zwei Requests",
            "Das Formular braucht eine neue FormGroup",
            "Der Router verarbeitet nur geklonte URLs"
          ],
          "answer": "HttpRequest ist unveränderlich und Änderungen brauchen eine Kopie",
          "why": "req.clone({ setHeaders: ... }) erzeugt eine angepasste Anfrage.",
          "id": "qp27"
        },
        {
          "q": "Wie wird ein funktionaler Interceptor registriert?",
          "options": [
            "provideHttpClient(withInterceptors([authInterceptor]))",
            "provideRouter(withInterceptors(routes))",
            "new HttpClient(authInterceptor)",
            "@Output(authInterceptor)"
          ],
          "answer": "provideHttpClient(withInterceptors([authInterceptor]))",
          "why": "withInterceptors legt die Request-Verarbeitung in der HttpClient-Konfiguration fest.",
          "id": "qp28"
        },
        {
          "q": "Welche Einstellung ist für URL-Parameter als Component-Input entscheidend?",
          "options": [
            "withComponentInputBinding() bei provideRouter",
            "FormsModule in jeder Route",
            "@ViewChild(Router) im Service",
            "HttpClient.subscribe() beim Start"
          ],
          "answer": "withComponentInputBinding() bei provideRouter",
          "why": "Der Router bindet damit :id und Query-Parameter anhand ihrer Namen an input().",
          "id": "qp29"
        },
        {
          "q": "Warum ist pathMatch: 'full' bei der Start-Weiterleitung wichtig?",
          "options": [
            "Nur der vollständig leere Pfad soll weiterleiten",
            "Alle Unterpfade sollen immer abgefangen werden",
            "Die Route wird dadurch Lazy Loaded",
            "Die 404-Seite erhält Adminrechte"
          ],
          "answer": "Nur der vollständig leere Pfad soll weiterleiten",
          "why": "Ohne full kann die leere Route unerwünscht weitere Routen mitmatchen.",
          "id": "qp30"
        },
        {
          "q": "Welche Aussage über ** als Route stimmt?",
          "options": [
            "Die Wildcard für unbekannte Pfade gehört ans Ende",
            "Die Wildcard muss vor alle echten Routen",
            "Sie matcht nur den Startpfad",
            "Sie ist das Syntaxzeichen für Query-Parameter"
          ],
          "answer": "Die Wildcard für unbekannte Pfade gehört ans Ende",
          "why": "Angular wählt die erste passende Route; eine frühe Wildcard würde andere Pfade verdecken.",
          "id": "qp31"
        },
        {
          "q": "Was unterscheidet loadComponent von loadChildren?",
          "options": [
            "Eine Komponente versus eine Routengruppe lazy laden",
            "POST versus GET",
            "Auth versus Authorization",
            "Signal versus computed"
          ],
          "answer": "Eine Komponente versus eine Routengruppe lazy laden",
          "why": "loadComponent importiert eine einzelne Komponente; loadChildren lädt Unterrouten.",
          "id": "qp32"
        },
        {
          "q": "Was enthält der JWT-Payload typischerweise?",
          "options": [
            "Claims wie sub, role und exp",
            "Die verschlüsselte geheime Signaturschlüsseldatei",
            "Den Angular-Router als ausführbaren Code",
            "Die vollständige Datenbank"
          ],
          "answer": "Claims wie sub, role und exp",
          "why": "Die Payload enthält Identität, Rolle und Ablaufdaten, ist aber nicht verschlüsselt.",
          "id": "qp33"
        },
        {
          "q": "Warum gelten HttpOnly-Cookies in den Folien als sicherere Alternative zu localStorage für Token?",
          "options": [
            "JavaScript kann HttpOnly-Cookies nicht direkt auslesen",
            "Sie machen die Backend-Prüfung überflüssig",
            "Sie verhindern jedes denkbare CSRF-Risiko automatisch",
            "Sie sind grundsätzlich unverschlüsselte JWTs"
          ],
          "answer": "JavaScript kann HttpOnly-Cookies nicht direkt auslesen",
          "why": "localStorage ist für JavaScript und bei XSS zugreifbar.",
          "id": "qp34"
        },
        {
          "q": "Weshalb kann ein Angular-Guard alleine keine API absichern?",
          "options": [
            "Der Frontend-Code läuft im manipulierbaren Browser",
            "Weil nur GET-Anfragen ein Guard brauchen",
            "Weil ein JWT immer verschlüsselt ist",
            "Weil Guards automatisch Serverrollen setzen"
          ],
          "answer": "Der Frontend-Code läuft im manipulierbaren Browser",
          "why": "Nur das Backend kann die Rechte einer Anfrage zuverlässig erzwingen.",
          "id": "qp35"
        },
        {
          "q": "Was ist der Unterschied zwischen einem Load- und Stress-Test?",
          "options": [
            "Load prüft übliche/steigende Last, Stress die Belastungsgrenze",
            "Load testet Sicherheit, Stress Benutzerfreundlichkeit",
            "Load ist immer manuell, Stress immer automatisiert",
            "Beide testen nur einzelne Funktionen"
          ],
          "answer": "Load prüft übliche/steigende Last, Stress die Belastungsgrenze",
          "why": "Stress-Tests gehen absichtlich bis an die Grenze des Systems.",
          "id": "qp36"
        },
        {
          "q": "Wozu dient beforeEach() in den gezeigten Jest-Unit-Tests?",
          "options": [
            "Vor jedem Test eine frische Test-Instanz vorbereiten",
            "Alle Tests nach dem letzten Test beenden",
            "Nur einen einzelnen Testfall starten",
            "Einen HTTP-Request automatisch wiederholen"
          ],
          "answer": "Vor jedem Test eine frische Test-Instanz vorbereiten",
          "why": "beforeEach ist Setup, damit Tests unabhängig voneinander starten.",
          "id": "qp37"
        },
        {
          "q": "Welche Bezeichnung passt zu einer kleinen Änderung, die Anpassungen an vielen Dateien erzwingt?",
          "options": [
            "Shotgun Surgery",
            "Long Method",
            "Refused Bequest",
            "Mystery Names"
          ],
          "answer": "Shotgun Surgery",
          "why": "Shotgun Surgery ist verstreuter Änderungsbedarf; Kapselung reduziert ihn.",
          "id": "qp38"
        },
        {
          "q": "Was bedeutet Feature Envy als Code Smell?",
          "options": [
            "Eine Methode benutzt überwiegend fremde Daten statt eigene",
            "Ein Test vergleicht zwei erwartete Werte",
            "Eine Funktion hat ausschließlich viele Kommentare",
            "Eine Unterklasse verwendet alle geerbten Methoden"
          ],
          "answer": "Eine Methode benutzt überwiegend fremde Daten statt eigene",
          "why": "Verhalten sollte näher an die Klasse mit den benötigten Daten verschoben werden.",
          "id": "qp39"
        },
        {
          "q": "Was beschreibt Refused Bequest?",
          "options": [
            "Eine Unterklasse erbt Verhalten, das sie gar nicht benötigt",
            "Zwei Funktionen duplizieren dieselbe Validierung",
            "Eine Klasse übernimmt zu viele Aufgaben",
            "Ein Formularfeld ist invalid"
          ],
          "answer": "Eine Unterklasse erbt Verhalten, das sie gar nicht benötigt",
          "why": "Refused Bequest ist ein OOP-Designproblem bei unpassender Vererbung.",
          "id": "qp40"
        }
      ]
    }
  ]
};
