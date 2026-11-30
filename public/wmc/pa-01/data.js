window.WEBVERSE = {
  "tasks": [
    {
      "id": "s1",
      "group": "Signals",
      "file": "task-board.service.ts",
      "prompt": "Die Auswahl startet ohne Aufgabe. Deklariere eine reaktive, typisierte Task-ID.",
      "before": "selectedTaskId = ",
      "answer": "signal<number | null>(null)",
      "after": ";",
      "why": "Ein Signal wird mit signal() erzeugt und mit () gelesen.",
      "source": "Ü1 S. 3 · Theorie 1 S. 15",
      "wrong": [
        "null",
        "computed(() => null)",
        "signal<number>(0)"
      ]
    },
    {
      "id": "s2",
      "group": "Signals",
      "file": "task-board.service.ts",
      "prompt": "Speichere die angeklickte ID im Signal.",
      "before": "selectTask(id: number) {\n  ",
      "answer": "this.selectedTaskId.set(id)",
      "after": ";\n}",
      "why": "set() ersetzt den Wert; update() erhält den bisherigen Wert.",
      "source": "Ü1 S. 3 · Theorie 1 S. 15",
      "wrong": [
        "this.selectedTaskId = id",
        "this.selectedTaskId(id)",
        "this.selectedTaskId.get(id)"
      ]
    },
    {
      "id": "s3",
      "group": "Signals",
      "file": "project-stats.component.ts",
      "prompt": "Berechne die Anzahl erledigter Aufgaben reaktiv; tasks ist ein Signal vom Typ Task[].",
      "before": "done = ",
      "answer": "computed(() => this.tasks().filter(t => t.done).length)",
      "after": ";",
      "why": "Abgeleitete Werte gehören in computed(), nicht in ein zusätzliches Signal.",
      "source": "Ü1 S. 4 · Theorie 1 S. 16",
      "wrong": [
        "signal(this.tasks().filter(t => t.done).length)",
        "effect(() => this.tasks().length)",
        "computed(() => this.tasks().length)"
      ]
    },
    {
      "id": "s4",
      "group": "Signals",
      "file": "task-board.service.ts",
      "prompt": "Der gemeinsame Service soll appweit eine Instanz haben.",
      "before": "@Injectable({ ",
      "answer": "providedIn: 'root'",
      "after": " })\nexport class TaskBoardService {}",
      "why": "Geschwister nutzen denselben Service und greifen nicht direkt aufeinander zu.",
      "source": "Ü1 S. 2–3 · Theorie 1 S. 12",
      "wrong": [
        "providedIn: 'component'",
        "standalone: true",
        "providers: []"
      ]
    },
    {
      "id": "s5",
      "group": "Signals",
      "file": "project-list.component.ts",
      "prompt": "Empfange eine verpflichtende Liste vom Parent.",
      "before": "projects = ",
      "answer": "input.required<Project[]>()",
      "after": ";",
      "why": "input.required<T>() ist ein lesbarer Signal-Input.",
      "source": "Ü1 S. 4 · Theorie 1 S. 18",
      "wrong": [
        "signal<Project[]>([])",
        "output<Project[]>()",
        "input<Project[]>()"
      ]
    },
    {
      "id": "s6",
      "group": "Signals",
      "file": "project-list.component.ts",
      "prompt": "Melde die ausgewählte Projekt-ID als modernes Output-Ereignis.",
      "before": "selected = ",
      "answer": "output<number>()",
      "after": ";\nselect(id: number) {\n  this.selected.emit(id);\n}",
      "why": "output() ist eine Ereignis-API, kein lesbares Zustandssignal.",
      "source": "Ü1 S. 4 · Theorie 1 S. 19",
      "wrong": [
        "input<number>()",
        "signal<number>(0)",
        "model<number>(0)"
      ]
    },
    {
      "id": "s7",
      "group": "Signals",
      "file": "task-item.component.ts",
      "prompt": "Der Erledigt-Status soll in beide Richtungen gebunden sein.",
      "before": "done = ",
      "answer": "model<boolean>(false)",
      "after": ";",
      "why": "model() ermöglicht Two-Way Binding, z. B. [(done)] im Parent.",
      "source": "Ü1 S. 4 · Theorie 1 S. 20",
      "wrong": [
        "input<boolean>(false)",
        "output<boolean>()",
        "computed(() => false)"
      ]
    },
    {
      "id": "s8",
      "group": "Signals",
      "file": "task-detail.component.ts",
      "prompt": "Hole den gemeinsamen TaskBoardService per Dependency Injection.",
      "before": "private board = ",
      "answer": "inject(TaskBoardService)",
      "after": ";",
      "why": "Kein new TaskBoardService(): Angular stellt die gemeinsame Instanz bereit.",
      "source": "Ü1 S. 3",
      "wrong": [
        "new TaskBoardService()",
        "signal(TaskBoardService)",
        "input(TaskBoardService)"
      ]
    },
    {
      "id": "s9",
      "group": "Signals",
      "file": "task-list.component.ts",
      "prompt": "Klassischer Output: melde eine Task-ID an den Parent.",
      "before": "@Output() selected = ",
      "answer": "new EventEmitter<number>()",
      "after": ";",
      "why": "Klassische Komponentenkommunikation ist Teil von Übung 1, auch wenn Formulare nur modern geprüft werden.",
      "source": "Ü1 S. 3 · Theorie 1 S. 10",
      "wrong": [
        "new EventEmitter<string>()",
        "input.required<number>()",
        "signal(0)"
      ]
    },
    {
      "id": "s10",
      "group": "Signals",
      "file": "task-board.service.ts",
      "prompt": "Ersetze eine Aufgabe in einem flachen Task[]-Signal, ohne das vorhandene Array zu mutieren.",
      "before": "updateTask(task: Task) {\n  this.tasks.update(tasks => ",
      "answer": "tasks.map(t => t.id === task.id ? task : t)",
      "after": ");\n}",
      "why": "update() liefert ein neues Array. map ersetzt nur die passende ID.",
      "source": "Ü1 S. 3 (vereinfachtes Teilbeispiel)",
      "wrong": [
        "tasks.push(task)",
        "tasks.filter(t => t.id === task.id)",
        "tasks.map(t => task)"
      ]
    },
    {
      "id": "s11",
      "group": "Signals",
      "file": "project-stats.component.ts",
      "prompt": "Logge den Wechsel des aktiven Projekts als Seiteneffekt.",
      "before": "constructor() {\n  ",
      "answer": "effect(() => console.log(this.activeProject()))",
      "after": ";\n}",
      "why": "effect() für Logging; im Kommentar begründen. Statistik dagegen per computed().",
      "source": "Ü1 S. 4 · Theorie 1 S. 17",
      "wrong": [
        "computed(() => console.log(this.activeProject()))",
        "signal(console.log(this.activeProject()))",
        "this.activeProject.set(null)"
      ]
    },
    {
      "id": "s12",
      "group": "Signals",
      "file": "task-detail.component.ts",
      "prompt": "Ungültige Stunden dürfen nicht gespeichert werden. hours ist eine Zahl.",
      "before": "if (",
      "answer": "hours <= 0",
      "after": ") return;\nthis.board.updateTask(task);",
      "why": "Stunden müssen strikt größer als 0 sein (Feedback).",
      "source": "Ü1 S. 4 · Lehrerfeedback",
      "wrong": [
        "hours < 0",
        "hours === 0",
        "hours >= 0"
      ]
    },
    {
      "id": "f1",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Erstelle aus dem vorhandenen model-Signal ein Signal Form.",
      "before": "registrationForm = ",
      "answer": "form(this.model)",
      "after": ";",
      "why": "Modell = signal({...}); form() legt den Feldbaum darüber.",
      "source": "Ü2 S. 3 · Theorie 2 F. 15",
      "wrong": [
        "signal(this.model())",
        "new FormGroup(this.model)",
        "form(this.model())"
      ]
    },
    {
      "id": "f2",
      "group": "Signal Forms",
      "file": "registration-form.component.html",
      "prompt": "Verbinde das E-Mail-Feld mit dem Signal Form.",
      "before": "<input type=\"email\" ",
      "answer": "[formField]=\"registrationForm.email\"",
      "after": ">",
      "why": "FormField gehört in die imports der Standalone-Komponente. Der Feldpfad wird nicht aufgerufen.",
      "source": "Ü2 S. 3 · Theorie 2 F. 15",
      "wrong": [
        "[formField]=\"registrationForm.email()\"",
        "[value]=\"registrationForm.email\"",
        "[formField]=\"model.email\""
      ]
    },
    {
      "id": "f3",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Der Name muss mindestens zwei Zeichen lang sein; ergänze die Regel.",
      "before": "registrationForm = form(this.model, path => {\n  required(path.name);\n  ",
      "answer": "minLength(path.name, 2)",
      "after": ";\n});",
      "why": "Regeln stehen in der Schema-Funktion, nicht im HTML.",
      "source": "Ü2 S. 3 · Theorie 2 F. 16",
      "wrong": [
        "min(path.name, 2)",
        "maxLength(path.name, 2)",
        "minLength(this.model().name, 2)"
      ]
    },
    {
      "id": "f4",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Die Anzahl der Gäste darf höchstens fünf betragen.",
      "before": "min(path.guests, 1);\n",
      "answer": "max(path.guests, 5)",
      "after": ";",
      "why": "min/max prüfen Zahlenwerte, nicht Textlängen.",
      "source": "Ü2 S. 3",
      "wrong": [
        "maxLength(path.guests, 5)",
        "min(path.guests, 5)",
        "required(path.guests, 5)"
      ]
    },
    {
      "id": "f5",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Die Datenschutz-Checkbox muss angehakt sein.",
      "before": "",
      "answer": "required(path.privacyAccepted)",
      "after": ";",
      "why": "required() für die verpflichtende Checkbox.",
      "source": "Ü2 S. 3",
      "wrong": [
        "email(path.privacyAccepted)",
        "minLength(path.privacyAccepted, 1)",
        "required(this.model().privacyAccepted)"
      ]
    },
    {
      "id": "f6",
      "group": "Signal Forms",
      "file": "registration-form.component.html",
      "prompt": "Zeige Fehler erst nach Verlassen eines ungültigen Feldes.",
      "before": "@if (",
      "answer": "registrationForm.name().touched() && registrationForm.name().invalid()",
      "after": ") {\n  <!-- Fehlermeldungen -->\n}",
      "why": "Feldzustand über name(), dann touched() und invalid().",
      "source": "Ü2 S. 3 · Theorie 2 F. 17",
      "wrong": [
        "registrationForm.name().invalid()",
        "registrationForm.name().touched() || registrationForm.name().invalid()",
        "registrationForm.name().valid()"
      ]
    },
    {
      "id": "f7",
      "group": "Signal Forms",
      "file": "registration-form.component.html",
      "prompt": "Iteriere durch die Fehler des Namensfeldes.",
      "before": "@for (error of ",
      "answer": "registrationForm.name().errors()",
      "after": "; track error) {\n  <p>{{ error.message }}</p>\n}",
      "why": "errors() enthält die Validierungsfehler samt message.",
      "source": "Ü2 S. 3 · Theorie 2 F. 17",
      "wrong": [
        "registrationForm.errors",
        "registrationForm.name().error()",
        "registrationForm.name().value()"
      ]
    },
    {
      "id": "f8",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Wende die Pflichtfeldregel auf jeden Eintrag der Mitbringliste an.",
      "before": "",
      "answer": "applyEach(path.items, item => { required(item.name); })",
      "after": ";",
      "why": "applyEach arbeitet auf jedem Schema-Element des Arrays.",
      "source": "Ü2 S. 4 · Theorie 2 F. 18",
      "wrong": [
        "required(path.items)",
        "applyEach(path.items, item => required(path.name))",
        "minLength(path.items, 1)"
      ]
    },
    {
      "id": "f9",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Füge dem Modell einen leeren Mitbring-Eintrag hinzu; behalte andere Felder bei.",
      "before": "addItem() {\n  this.model.update(m => ({\n    ...m,\n    items: ",
      "answer": "[...m.items, { name: '' }]",
      "after": "\n  }));\n}",
      "why": "Die Liste steckt im Signal-Modell. Neues Array, kein FormArray.",
      "source": "Ü2 S. 4 · Theorie 2 F. 18",
      "wrong": [
        "m.items.push({ name: '' })",
        "[{ name: '' }]",
        "m.items.filter(i => i.name)"
      ]
    },
    {
      "id": "f10",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Entferne genau den Eintrag mit dem Index index.",
      "before": "removeItem(index: number) {\n  this.model.update(m => ({ ...m,\n    items: ",
      "answer": "m.items.filter((_, i) => i !== index)",
      "after": "\n  }));\n}",
      "why": "filter() liefert ein neues Array ohne den gewählten Eintrag.",
      "source": "Ü2 S. 4",
      "wrong": [
        "m.items.splice(index, 1)",
        "m.items.filter((_, i) => i === index)",
        "[]"
      ]
    },
    {
      "id": "f11",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Sende nur bei gültigem Formular ab.",
      "before": "async save(event: Event) {\n  event.preventDefault();\n  await ",
      "answer": "submit(this.registrationForm, async () => { this.service.add(this.model()); })",
      "after": ";\n}",
      "why": "submit() markiert die Felder, validiert und ruft die Aktion nur bei gültigen Daten auf.",
      "source": "Ü2 S. 4 · Theorie 2 F. 19",
      "wrong": [
        "this.service.add(this.model())",
        "this.registrationForm().value()",
        "form(this.model)"
      ]
    },
    {
      "id": "f12",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Nach erfolgreichem Speichern: Modell leeren und Formularzustand zurücksetzen.",
      "before": "this.model.set(emptyRegistration());\n",
      "answer": "this.registrationForm().reset()",
      "after": ";",
      "why": "reset() setzt u. a. touched/dirty zurück. Das Modell wird explizit geleert.",
      "source": "Ü2 S. 4",
      "wrong": [
        "this.registrationForm.reset()",
        "this.model.reset()",
        "this.registrationForm().errors()"
      ]
    },
    {
      "id": "h1",
      "group": "HTTP",
      "file": "app.config.ts",
      "prompt": "Aktiviere HttpClient in den App-Providern.",
      "before": "providers: [",
      "answer": "provideHttpClient()",
      "after": "]",
      "why": "HttpClient und httpResource benötigen den HTTP-Provider.",
      "source": "Ü3 S. 3 · Theorie 3 F. 12",
      "wrong": [
        "HttpClient",
        "inject(HttpClient)",
        "provideRouter(routes)"
      ]
    },
    {
      "id": "h2",
      "group": "HTTP",
      "file": "article-list.component.ts",
      "prompt": "Lade die öffentliche Artikelliste über die zentrale API-Konstante API.",
      "before": "articles = ",
      "answer": "httpResource<Article[]>(() => API + '/articles')",
      "after": ";",
      "why": "Lesen in Übung 3 ausschließlich mit httpResource.",
      "source": "Ü3 S. 3 · Theorie 3 F. 12",
      "wrong": [
        "this.http.get<Article[]>(API + '/articles')",
        "signal<Article[]>([])",
        "httpResource<Article>(() => API + '/articles')"
      ]
    },
    {
      "id": "h3",
      "group": "HTTP",
      "file": "article-detail.component.ts",
      "prompt": "Lade den Artikel reaktiv neu, wenn das ID-Input sich ändert.",
      "before": "id = input.required<string>();\narticle = httpResource<Article>(() => ",
      "answer": "`${API}/articles/${this.id()}`",
      "after": ");",
      "why": "Die URL-Funktion liest das ID-Signal, dadurch reagiert die Resource auf Änderungen.",
      "source": "Ü3 S. 3 · Theorie 3 F. 13",
      "wrong": [
        "`${API}/articles/${this.id}`",
        "API + '/articles'",
        "`${API}/articles/1`"
      ]
    },
    {
      "id": "h4",
      "group": "HTTP",
      "file": "article-list.component.html",
      "prompt": "Greife erst auf die geladenen Daten zu, wenn ein Wert vorhanden ist.",
      "before": "@if (articles.isLoading()) { Lade ... }\n@else if (articles.error()) { Fehler }\n@else if (",
      "answer": "articles.hasValue()",
      "after": ") {\n  @for (a of articles.value(); track a.id) { {{ a.name }} }\n}",
      "why": "hasValue() schützt den value()-Zugriff; Lade- und Fehlerzustände getrennt behandeln.",
      "source": "Ü3 S. 3 · Theorie 3 F. 12",
      "wrong": [
        "articles.isLoading()",
        "articles.error()",
        "articles.reload()"
      ]
    },
    {
      "id": "h5",
      "group": "HTTP",
      "file": "admin.component.ts",
      "prompt": "Lösche einen Artikel und lade die Liste nach Erfolg neu.",
      "before": "remove(id: number) {\n  this.http.delete(`${API}/articles/${id}`).",
      "answer": "subscribe({ next: () => this.articles.reload(), error: () => this.error.set('Löschen fehlgeschlagen') })",
      "after": ";\n}",
      "why": "Ohne subscribe() keine Anfrage. reload() erst im Erfolgscallback.",
      "source": "Ü3 S. 4 · Theorie 3 F. 15–16",
      "wrong": [
        "reload()",
        "subscribe(() => this.error.set('Fehler'))",
        "subscribe({ next: () => this.articles.value() })"
      ]
    },
    {
      "id": "h6",
      "group": "HTTP",
      "file": "article.service.ts",
      "prompt": "Erzeuge eine POST-Anfrage für den neuen Artikel ohne ID.",
      "before": "add(body: Omit<Article, 'id'>) {\n  return ",
      "answer": "this.http.post<Article>(API + '/articles', body)",
      "after": ";\n}",
      "why": "POST sendet den Body. Der Aufrufer subscribed und lädt danach neu.",
      "source": "Ü3 S. 4 · Theorie 3 F. 15",
      "wrong": [
        "this.http.get<Article>(API + '/articles')",
        "this.http.delete(API + '/articles')",
        "httpResource<Article>(() => API + '/articles')"
      ]
    },
    {
      "id": "r1",
      "group": "Routing & Auth",
      "file": "app.routes.ts",
      "prompt": "Leite nur die leere URL auf die Artikelliste um.",
      "before": "export const routes: Routes = [\n  { path: '', redirectTo: 'articles', ",
      "answer": "pathMatch: 'full'",
      "after": " },\n  { path: 'articles', component: ArticleListComponent },\n  { path: '**', component: NotFoundComponent }\n];",
      "why": "Wildcard am Schluss; pathMatch full beim leeren Redirect.",
      "source": "Ü3 S. 3 · Theorie 4 F. 13",
      "wrong": [
        "pathMatch: 'prefix'",
        "path: '**'",
        "title: 'full'"
      ]
    },
    {
      "id": "r2",
      "group": "Routing & Auth",
      "file": "app.config.ts",
      "prompt": "Aktiviere die Übergabe von URL-Parametern an Component-Inputs.",
      "before": "provideRouter(routes, ",
      "answer": "withComponentInputBinding()",
      "after": ")",
      "why": ":id wird zu id = input.required<string>(); ?q= kann in q = input<string>() landen.",
      "source": "Ü3 S. 3 · Theorie 4 F. 10, 12",
      "wrong": [
        "withInterceptors([])",
        "inject(Router)",
        "provideHttpClient()"
      ]
    },
    {
      "id": "r3",
      "group": "Routing & Auth",
      "file": "article-list.component.html",
      "prompt": "Verlinke auf die Detailseite des Artikels a.",
      "before": "<a ",
      "answer": "[routerLink]=\"['/articles', a.id]\"",
      "after": ">{{ a.name }}</a>",
      "why": "routerLink navigiert ohne vollständigen Reload.",
      "source": "Ü3 S. 3 · Theorie 4 F. 11",
      "wrong": [
        "href=\"/articles\"",
        "routerLink=\"/articles/:id\"",
        "[routerLink]=\"a.id\""
      ]
    },
    {
      "id": "r4",
      "group": "Routing & Auth",
      "file": "auth.service.ts",
      "prompt": "Leite den Loginstatus vom Token-Signal ab.",
      "before": "token = signal<string | null>(localStorage.getItem('token'));\nisLoggedIn = ",
      "answer": "computed(() => this.token() !== null)",
      "after": ";",
      "why": "Token zentral im AuthService; der Loginstatus ist abgeleitet.",
      "source": "Ü3 S. 4 · Theorie 4 F. 21",
      "wrong": [
        "signal(this.token() !== null)",
        "computed(() => this.token === null)",
        "effect(() => this.token())"
      ]
    },
    {
      "id": "r5",
      "group": "Routing & Auth",
      "file": "auth.service.ts",
      "prompt": "Ermittle, ob die aktuelle Rolle admin ist.",
      "before": "role = signal<'user' | 'admin' | null>(null);\nisAdmin = ",
      "answer": "computed(() => this.role() === 'admin')",
      "after": ";",
      "why": "Rolle ist ein Signal; isAdmin hängt reaktiv davon ab.",
      "source": "Ü3 S. 4",
      "wrong": [
        "computed(() => this.role === 'admin')",
        "signal(true)",
        "computed(() => this.role() === 'user')"
      ]
    },
    {
      "id": "r6",
      "group": "Routing & Auth",
      "file": "auth.interceptor.ts",
      "prompt": "Ergänze bei vorhandenem Token den Authorization-Header, ohne die Anfrage zu mutieren.",
      "before": "export const authInterceptor: HttpInterceptorFn = (req, next) => {\n  const token = inject(AuthService).token();\n  return next(token ? ",
      "answer": "req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })",
      "after": " : req);\n};",
      "why": "req.clone() erzeugt eine Kopie. Ohne Token die Originalanfrage weitergeben.",
      "source": "Ü3 S. 4 · Theorie 3 F. 21",
      "wrong": [
        "req",
        "req.clone({ setHeaders: { Authorization: token } })",
        "req.headers.set('Authorization', token)"
      ]
    },
    {
      "id": "r7",
      "group": "Routing & Auth",
      "file": "app.config.ts",
      "prompt": "Registriere den funktionalen Auth-Interceptor.",
      "before": "provideHttpClient(",
      "answer": "withInterceptors([authInterceptor])",
      "after": ")",
      "why": "Ein zentraler Interceptor statt Header in jedem Service.",
      "source": "Ü3 S. 4 · Theorie 3 F. 21",
      "wrong": [
        "authInterceptor",
        "withComponentInputBinding()",
        "inject(authInterceptor)"
      ]
    },
    {
      "id": "r8",
      "group": "Routing & Auth",
      "file": "auth.guard.ts",
      "prompt": "Leite nicht angemeldete Benutzer per UrlTree zu /login um.",
      "before": "export const authGuard: CanActivateFn = () => {\n  const auth = inject(AuthService);\n  const router = inject(Router);\n  return auth.isLoggedIn() ? true : ",
      "answer": "router.createUrlTree(['/login'])",
      "after": ";\n};",
      "why": "Guard liefert true oder einen UrlTree; nicht imperativ navigate() aufrufen.",
      "source": "Ü3 S. 4",
      "wrong": [
        "false",
        "router.navigate(['/login'])",
        "router.createUrlTree(['/articles'])"
      ]
    },
    {
      "id": "r9",
      "group": "Routing & Auth",
      "file": "admin.guard.ts",
      "prompt": "Normale Kunden müssen beim Zugriff auf Admin zur Artikelliste umgeleitet werden.",
      "before": "export const adminGuard: CanActivateFn = () => {\n  const auth = inject(AuthService);\n  const router = inject(Router);\n  return ",
      "answer": "auth.isAdmin() ? true : router.createUrlTree(['/articles'])",
      "after": ";\n};",
      "why": "Authentifizierung = Identität; Autorisierung = Rechte. Das Backend prüft die Rolle zusätzlich.",
      "source": "Ü3 S. 4 · Theorie 4 F. 17",
      "wrong": [
        "auth.isLoggedIn()",
        "true",
        "auth.isAdmin() ? true : router.createUrlTree(['/login'])"
      ]
    },
    {
      "id": "r10",
      "group": "Routing & Auth",
      "file": "app.routes.ts",
      "prompt": "Schütze die Adminroute mit beiden Guards in der richtigen Reihenfolge.",
      "before": "{ path: 'admin', ",
      "answer": "canActivate: [authGuard, adminGuard]",
      "after": ",\n  loadComponent: () => import('./admin.component').then(m => m.AdminComponent) }",
      "why": "Zuerst Login, dann Adminrolle prüfen. Lazy Loading über loadComponent.",
      "source": "Ü3 S. 4 · Theorie 4 F. 15",
      "wrong": [
        "canActivate: [adminGuard]",
        "canActivate: [adminGuard, authGuard]",
        "providers: [authGuard, adminGuard]"
      ]
    },
    {
      "id": "r11",
      "group": "Routing & Auth",
      "file": "auth.service.ts",
      "prompt": "Speichere nach erfolgreichem POST /login die Antwort in Signals und den Browser-Speicher.",
      "before": "this.http.post<LoginResponse>(API + '/login', { email, password }).subscribe({\n  next: result => {\n    ",
      "answer": "this.token.set(result.token); this.role.set(result.role); localStorage.setItem('token', result.token); localStorage.setItem('role', result.role)",
      "after": ";\n  }, error: () => this.loginError.set('Login fehlgeschlagen')\n});",
      "why": "Der Shop-Server liefert einen zufälligen Token und die Rolle separat, kein JWT. Beide für den Reload wiederherstellen.",
      "source": "Ü3 S. 2, 4 · shop-server.js",
      "wrong": [
        "this.token.set(password)",
        "localStorage.setItem('password', password)",
        "this.role.set('admin')"
      ]
    },
    {
      "id": "r12",
      "group": "Routing & Auth",
      "file": "auth.service.ts",
      "prompt": "Lösche beim Logout Token und Rolle vollständig, danach leite zum Login weiter.",
      "before": "logout() {\n  ",
      "answer": "this.token.set(null); this.role.set(null); localStorage.removeItem('token'); localStorage.removeItem('role')",
      "after": ";\n  this.router.navigate(['/login']);\n}",
      "why": "Signals und persistierten Zustand löschen; nie das Passwort speichern.",
      "source": "Ü3 S. 4",
      "wrong": [
        "this.router.navigate(['/login'])",
        "this.token.set(null)",
        "localStorage.clear()"
      ]
    },
    {
      "id": "f13",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Verbiete den Namen admin unabhängig von Groß-/Kleinschreibung. Ergänze die Rückgabe des validate-Callbacks.",
      "before": "validate(path.name, ({ value }) =>\n  ",
      "answer": "value().toLowerCase() === 'admin' ? { kind: 'forbiddenName', message: 'Name nicht erlaubt' } : null",
      "after": "\n);",
      "why": "validate() liefert bei Fehler ein Objekt mit kind/message, sonst null. Für Ü2 die Regel in eine wiederverwendbare Funktion auslagern.",
      "source": "Ü2 S. 4 · eigene Regel (ergänzendes Syntaxbeispiel)",
      "wrong": [
        "value() === 'admin'",
        "null",
        "{ forbiddenName: true }"
      ]
    },
    {
      "id": "f14",
      "group": "Signal Forms",
      "file": "registration-form.component.ts",
      "prompt": "Begrenze die Mitbringliste auf höchstens fünf Einträge.",
      "before": "",
      "answer": "maxLength(path.items, 5)",
      "after": ";",
      "why": "maxLength auf der Liste begrenzt die Anzahl; applyEach begrenzt einzelne Namen.",
      "source": "Ü2 S. 4",
      "wrong": [
        "max(path.items, 5)",
        "minLength(path.items, 5)",
        "required(path.items)"
      ]
    },
    {
      "id": "s13",
      "group": "Signals",
      "file": "tsconfig.json",
      "prompt": "Aktiviere die strenge TypeScript-Prüfung, wie im Taskmanager-Feedback gefordert.",
      "before": "{\n  \"compilerOptions\": {\n    ",
      "answer": "\"strict\": true",
      "after": "\n  }\n}",
      "why": "strict aktiviert die strengen TypeScript-Prüfungen. Kein any als Ausweichlösung.",
      "source": "Ü1 S. 2 · Lehrerfeedback",
      "wrong": [
        "\"strict\": false",
        "\"noEmit\": true",
        "\"allowJs\": true"
      ]
    },
    {
      "id": "r13",
      "group": "Routing & Auth",
      "file": "article-list.component.ts",
      "prompt": "Übernimm den Suchtext aus dem Query-Parameter ?q= optional in die Komponente.",
      "before": "q = ",
      "answer": "input<string>()",
      "after": ";\n// withComponentInputBinding() ist aktiviert.",
      "why": "Query-Parameter sind optional. Wenn q fehlt, ist q() undefined; Filter kann auf leeren Text zurückfallen.",
      "source": "Ü3 S. 3 · Theorie 4 F. 12",
      "wrong": [
        "input.required<number>()",
        "signal('')",
        "output<string>()"
      ]
    }
  ],
  "lessons": [
    [
      "Signals",
      "Reaktiver Zustand & Komponentenkommunikation",
      "signal() liest man mit (), setzt mit set() und verändert mit update(). computed() berechnet abgeleitete Werte, effect() ist für echte Seiteneffekte wie Logging. Parent → Child: input.required<T>() oder @Input(); Child → Parent: output<T>() und emit() oder @Output/EventEmitter; Two-Way: model<T>(); Geschwister: gemeinsamer Service mit providedIn: 'root'. strict aktivieren, kein any. Bei Taskboard: selectedTaskId als Signal, Stunden > 0.",
      "Theorie 1 S. 9–20 · Ü1 S. 2–4"
    ],
    [
      "Signal Forms",
      "Modell → Schema → Feld → Submit",
      "Das Datenmodell ist ein signal(). form(model, path => {...}) definiert den Feldbaum und die Regeln. [formField] bindet das Feld; FormField importieren. required, email, min/max, minLength/maxLength. Feldzustand über field().touched(), invalid(), errors(). applyEach für Array-Elemente; Änderungen am Modell mit update(). submit() markiert und validiert, bei Erfolg Modell leeren und reset() aufrufen. Eigene Regeln via validate(). Ausschließlich Signal Forms.",
      "Theorie 2 F. 15–21 · Ü2 S. 3–4"
    ],
    [
      "HTTP",
      "Lesen vs. Schreiben",
      "GET: httpResource<T>(() => URL) mit isLoading(), error(), hasValue(), value() und reload(). POST/PUT/DELETE: HttpClient per inject(), subscribe() startet die Anfrage; danach Resource reloaden. Basisadresse zentral; Status 0 = nicht erreichbar, 400 = ungültig, 401 = nicht angemeldet, 403 = keine Berechtigung, 404 = fehlt. Im Mock-Shop sind GETs öffentlich, POST/DELETE nur für Admins. Preis laut Übung > 0 (Server erlaubt 0).",
      "Theorie 3 F. 5–9, 12–23 · Ü3 S. 2–4"
    ],
    [
      "Routing & Auth",
      "Navigation, Login und Zugriffsschutz",
      "provideRouter(routes, withComponentInputBinding()), router-outlet, routerLink/routerLinkActive, :id → input.required<string>(), ?q → optionales input<string>(). Redirect mit pathMatch full, Wildcard zuletzt, loadComponent für Lazy Loading. Login POST liefert token und role; beide zentral in Signals und für Reload speichern. Interceptor klont Request und ergänzt Bearer-Header. CanActivateFn liefert true oder UrlTree. Backend prüft Rechte selbst; der Mock-Token ist kein JWT.",
      "Theorie 4 F. 5–15, 17–29 · Ü3 S. 3–4"
    ]
  ]
};
