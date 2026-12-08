window.NETVERSE={
  "lessons": [
    [
      "mail-system",
      "E-Mail",
      "Der Weg einer E-Mail",
      "Noah sendet eine Nachricht von seinem PC über SMTP an seinen Mailserver. Dieser fragt per DNS nach dem MX-Record der Empfängerdomain, löst den Hostnamen per A/AAAA in eine IP-Adresse auf und stellt die Nachricht per SMTP beim Ziel-Mailserver zu. Dort landet sie in Martins Mailbox. Martin ruft die Nachricht mit POP3 oder IMAP ab. Der DNS-Server transportiert keine E-Mail.",
      "Mitschrift 04.11.2026 · Lehrerfrage 1 und 3"
    ],
    [
      "mail-mailbox",
      "E-Mail",
      "Mailbox, POP3 und IMAP",
      "Eine Mailbox ist der serverseitige Speicherbereich eines Benutzeraccounts für Nachrichten. SMTP (Simple Mail Transfer Protocol) sendet und überträgt E-Mails. POP3 (Post Office Protocol v3) lädt Nachrichten auf das Endgerät; je nach Einstellung bleiben Kopien auf dem Server. IMAP (Internet Message Access Protocol) verwaltet die Mailbox auf dem Server und synchronisiert Ordner und Lesestatus zwischen Geräten.",
      "Mitschrift · Lehrerfragen 2 und 4"
    ],
    [
      "mail-ports",
      "E-Mail",
      "Ports und Webmail",
      "SMTP: 25 für Server-zu-Server, 465 für Submission mit implizitem TLS; zusätzlich in der Praxis 587 für Submission mit STARTTLS. POP3: 110 / 995. IMAP: 143 / 993. 465, 995 und 993 verwenden implizites TLS; auch die anderen Ports können je nach Protokoll und Konfiguration TLS nutzen. Bei Webmail greift der Benutzer mit einem Browser über HTTPS auf die Webanwendung zu. Der Maildienst übernimmt die Mailprotokolle im Hintergrund.",
      "Mitschrift · Lehrerfrage 5; Port 587 und STARTTLS als technische Ergänzung"
    ],
    [
      "mail-spam",
      "E-Mail",
      "Spam verhindern",
      "Spamfilter auf Mailservern erkennen unerwünschte Mails anhand von Inhalt, Absenderreputation, Blacklists und Verhaltensmustern. SPF prüft, welche Server für die Domain senden dürfen; DKIM prüft eine digitale Signatur; DMARC legt Regeln für SPF/DKIM-Auswertung und Domain-Abgleich fest. Diese Verfahren reduzieren Missbrauch, verhindern aber nicht jede Spam-Mail. Die Mitschrift nennt ca. 50 % Spam weltweit als damaligen Unterrichtsrichtwert.",
      "Mitschrift · Lehrerfrage 6; SPF/DKIM/DMARC als ergänzende Beispiele"
    ],
    [
      "vpn-basics",
      "VPN Basics",
      "VPN, Tunnel und Einsatz",
      "Ein VPN (Virtual Private Network) stellt eine gesicherte logische Verbindung über ein öffentliches Netz her. Ein Tunnel kann viele einzelne Datenverbindungen transportieren. In Wien liegen File-Server, Datenbanken und Web APIs. Die Zweigstelle Graz ist dauerhaft per Site-to-Site verbunden, Homeoffice-Clients verbinden sich bei Bedarf per Remote-Access. Auch Geschäftspartner können angebunden werden. Auf IP-Ebene (OSI Layer 3) wirkt der Zugriff wie im Firmennetz; Berechtigungen bleiben erforderlich.",
      "VPN Basics S. 1–2 · Mitschrift 25.11."
    ],
    [
      "vpn-packet",
      "VPN Basics",
      "VPN-Datenpaket und Technologien",
      "Ein normales Paket enthält IP-Header, TCP-Header und Nutzdaten. Im IPsec-ESP-Tunnelmodus werden das ursprüngliche Paket und der ESP-Trailer verschlüsselt, ein neuer äußerer IP-Header bleibt für das Routing sichtbar. IPsec (1998) ist ein verbreiteter Standard, OpenVPN (2002) ist Open Source und nutzt UDP oder TCP, WireGuard (2015) ist schlank, UDP-basiert und im Linux-Kernel integriert. Die tatsächliche Geschwindigkeit hängt von der Umsetzung ab.",
      "VPN Basics S. 3 · VPN Details S. 3"
    ],
    [
      "vpn-auth",
      "VPN Basics",
      "Authentifizierung und Serverstandort",
      "Remote-Access: Zertifikate/Public Keys (PKI), Benutzername und Passwort oder Pre-Shared Key; zusätzlich 2FA. Ein gemeinsamer PSK ist bei vielen Nutzern schlecht skalierbar und kann bei Weitergabe riskant sein. VPN-Dienste können auf der Firewall, auf einem eigenen Server im LAN oder in einer DMZ laufen. Bestehende Accounts lassen sich über Domänenserver, RADIUS oder Cloud-Identitätsdienste anbinden.",
      "VPN Basics S. 4"
    ],
    [
      "vpn-cloud",
      "VPN Basics",
      "Cloud-based VPN und Mesh",
      "Beim Cloud-VPN verbindet ein zentraler VPN-Service in der Cloud die Firma Wien, Zweigstelle Graz und Remote Worker. Private Ressourcen (VMs, DBs, Web Apps) brauchen keine öffentliche IP. Vorteile: zentrale Verwaltung, Skalierbarkeit, globale Knoten und weniger eigene VPN-Server. Nachteile: laufende Kosten, geringere Kontrolle und möglicherweise breite Netzwerkzugriffe. Peering und private Cloud-Netze sind davon zu unterscheiden. Mesh-VPN verbindet Geräte dezentral; Clients laufen auch auf Servern. ZTNA beschränkt den Zugang gezielt auf Anwendungen und geprüfte Identitäten.",
      "VPN Basics S. 4–6 · Mitschrift 02.12."
    ],
    [
      "vpn-admin",
      "VPN Basics",
      "Administration und private Nutzung",
      "Im Unternehmen zählen zentrale Administration, mehrere Betriebssysteme, offene APIs, Automatisierung und Schutz vor ungewollten Konfigurationsänderungen. Privat: Zugriff auf Heimnetz, Kopplung zweier Heimnetze und Schutz der Übertragung im offenen WLAN. Öffentliche VPN-Anbieter können Verbindungsdaten erfassen und unverschlüsselten Verkehr am Ausgang lesen; HTTPS bleibt separat geschützt. Tor nutzt mehrere Relays mit Schichtenverschlüsselung, ist aber langsamer.",
      "VPN Basics S. 6–8"
    ],
    [
      "ipsec-sa",
      "VPN Details",
      "IPsec, Security Association und IKE",
      "IPsec erweitert IP durch Integritäts-, Authentifizierungs- und Verschlüsselungsmechanismen. Eine Security Association (SA) beschreibt Sicherheitsparameter wie Verfahren, Algorithmus, Schlüssel und Gültigkeitsdauer. IKE (Internet Key Exchange) handelt SAs und Schlüssel aus; im Skript wird ISAKMP im Zusammenhang mit IKEv1 genannt. Diffie-Hellman ermöglicht Schlüsselvereinbarung, Zertifikate (X.509) oder PSKs authentifizieren Partner. IKEv1 Phase 1 schützt die Aushandlung, Phase 2 handelt die IPsec-SAs für ESP aus.",
      "VPN Details S. 1–2 und 8"
    ],
    [
      "ipsec-ah-esp",
      "VPN Details",
      "AH, ESP und AES",
      "AH (Authentication Header) sichert Integrität und Authentizität, verschlüsselt nicht. ESP (Encapsulating Security Payload) ermöglicht Vertraulichkeit durch Verschlüsselung und zusätzlich Integrität/Authentizität. Das Skript nennt AES mit 128, 192 oder 256 Bit. ESP ist das übliche Verfahren. AH und ESP haben IP-Protokollnummern 51 bzw. 50, keine TCP-/UDP-Ports.",
      "VPN Details S. 3 und 5"
    ],
    [
      "ipsec-modes",
      "VPN Details",
      "Tunnel- und Transportmodus",
      "Tunnelmodus: neuer äußerer IP-Header, ESP-Header, verschlüsselter ursprünglicher IP-Header + TCP-Header + Daten + ESP-Trailer, ESP-Authentifizierung. Typisch für Site-to-Site. Transportmodus: ursprünglicher IP-Header bleibt sichtbar; ESP-Header folgt, TCP-Header, Daten und ESP-Trailer werden verschlüsselt. Beide Modi authentifizieren den Bereich vom ESP-Header bis ESP-Trailer, sofern Integritätsschutz verwendet wird. Remote-Access kann je nach Implementierung auch Tunnelmodus nutzen.",
      "VPN Details S. 3–4"
    ],
    [
      "ipsec-firewall",
      "VPN Details",
      "IPsec, Firewall und NAT",
      "IKE verwendet UDP 500. ESP hat IP-Protokollnummer 50, AH 51. NAT verändert IP-Adressen und kann AH ungültig machen. NAT-Traversal (NAT-T) kapselt ESP in UDP 4500. Ein nicht genehmigter verschlüsselter Tunnel kann der Firewall die Einsicht in innere Paketinformationen entziehen. Betreiber können unerlaubte VPN-Verbindungen nach ihren Regeln blockieren.",
      "VPN Details S. 4–5"
    ],
    [
      "vpn-open",
      "VPN Details",
      "SSL-VPN und OpenVPN",
      "Browserbasiertes SSL/TLS-VPN bietet Remote-Access zu Anwendungen; klassische Webportale benötigen keinen eigenen Client. OpenVPN nutzt OpenSSL, ist Open Source, kann IP-Pakete tunneln und verwendet standardmäßig UDP oder TCP 1194 (konfigurierbar). Zertifikate pro Client können einzeln widerrufen werden, eine CA verwaltet sie. Routing arbeitet auf IP-Ebene, Bridging auf Ethernet-Ebene. DPI kann VPN-Verkehr erkennen, ohne den verschlüsselten Inhalt zu lesen.",
      "VPN Details S. 5–7"
    ],
    [
      "vpn-wire",
      "VPN Details",
      "WireGuard",
      "WireGuard ist ein schlankes VPN-Protokoll und eine Software, seit Linux 5.6 im Kernel. UDP, häufig Port 51820 (frei konfigurierbar), Private/Public-Key-Paare und optional zusätzlicher PSK. Vorteile: einfache Konfiguration, kompakte Codebasis, Geschwindigkeit, schneller Aufbau und Roaming bei Wechsel zwischen WLAN und Mobilfunk.",
      "VPN Details S. 7"
    ]
  ],
  "teacher": [
    [
      "E-Mail",
      "Wie ist das E-Mail-System grundsätzlich aufgebaut (vom Sender bis zum Empfänger)? Welche Komponenten/Services/Protokolle werden verwendet?",
      "Sender-PC → SMTP → Absender-Mailserver → DNS/MX und A/AAAA für den Zielhost → SMTP → Ziel-Mailserver/Mailbox → POP3 oder IMAP → Empfänger-PC."
    ],
    [
      "E-Mail",
      "Was ist eine Mailbox eines Users/Accounts?",
      "Ein serverseitiger Speicherbereich für die Nachrichten eines bestimmten Benutzeraccounts."
    ],
    [
      "E-Mail",
      "Sie möchten eine E-Mail an cristiano@ronaldo.com versenden. Wie wird die IP-Adresse des Ziel-E-Mail-Servers ermittelt?",
      "DNS-Abfrage nach MX-Records von ronaldo.com; der ausgewählte Mailserver-Hostname wird über A/AAAA in eine IP-Adresse aufgelöst."
    ],
    [
      "E-Mail",
      "Mit welchen Protokollen können E-Mails empfangen werden? Was sind die Unterschiede der Protokolle?",
      "POP3 (Download, ggf. serverseitige Kopie) und IMAP (Mailbox bleibt auf dem Server, Ordner und Status werden synchronisiert)."
    ],
    [
      "E-Mail",
      "Was ist bei der Verwendung von Webmail-Diensten anders?",
      "Der Benutzer verwendet einen Webbrowser und HTTPS; der Webmaildienst übernimmt die Mailprotokolle im Hintergrund."
    ],
    [
      "E-Mail",
      "Mit welchen technischen Mitteln kann man Spam verhindern?",
      "Serverseitige Spamfilter, Reputation/Blacklists und Absenderprüfungen wie SPF, DKIM und DMARC; kein Verfahren verhindert sämtlichen Spam."
    ],
    [
      "VPN Basics",
      "Gefahren bei der privaten Nutzung von öffentlichen VPN-Anbietern",
      "Der Anbieter kann Verbindungsdaten protokollieren, Nutzungsprofile erstellen und am Ausgang unverschlüsselte Daten sehen. HTTPS bleibt separat verschlüsselt."
    ],
    [
      "VPN Basics",
      "Welche Funktion hat ein VPN zwischen zwei Firmenstandorten?",
      "Es verbindet die beiden privaten Netze über das Internet per gesichertem Tunnel."
    ],
    [
      "VPN Basics",
      "Praktische Beispiele für den geschäftlichen Einsatz von VPN",
      "Zweigstellen verbinden, Geschäftspartner anbinden, Außendienst und Homeoffice auf interne Services zugreifen lassen."
    ],
    [
      "VPN Basics",
      "Was bedeutet der Begriff Site-to-Site-VPN?",
      "Netzwerk-zu-Netzwerk-VPN, typischerweise zwischen zwei VPN-Gateways."
    ],
    [
      "VPN Basics",
      "Was bedeutet der Begriff Remote-Access-VPN?",
      "Einzelne externe Benutzer oder Geräte verbinden sich über das öffentliche Netz mit dem Firmennetz."
    ],
    [
      "VPN Basics",
      "Erklärung des Begriffs VPN-Tunnel",
      "Ein logischer geschützter Kanal, der viele Datenverbindungen zwischen den Tunnelendpunkten transportieren kann."
    ],
    [
      "VPN Basics",
      "Wie sieht ein VPN-Datenpaket aus? Welche Teile davon sind verschlüsselt?",
      "Beim ESP-Tunnelmodus: neuer IP-Header, ESP-Header, verschlüsseltes ursprüngliches IP-Paket samt Trailer, ESP-Authentifizierung. Der äußere IP-Header bleibt sichtbar."
    ],
    [
      "VPN Basics",
      "Vergleich unterschiedlicher VPN-Technologien",
      "IPsec: Standard, komplexe Konfiguration. OpenVPN: Open Source, UDP/TCP. WireGuard: schlank, UDP, einfach und schnell."
    ],
    [
      "VPN Basics",
      "Möglichkeiten für die Positionierung des VPN-Servers im Firmennetzwerk",
      "Auf der Firewall, als eigener Server im LAN oder in der DMZ."
    ],
    [
      "VPN Basics",
      "Möglichkeiten der User-Authentifizierung bei Remote-Access-VPNs",
      "Public Keys/Zertifikate, Benutzername und Passwort, Pre-Shared Key sowie zusätzlich 2FA."
    ],
    [
      "VPN Basics",
      "Generelle Anforderungen an ein VPN-System im geschäftlichen Umfeld",
      "Zentrale Administration, mehrere Client-Betriebssysteme, APIs, Automatisierung und Schutz vor Fehlbedienung."
    ],
    [
      "VPN Basics",
      "Anwendungsfälle (inkl. Vor- und Nachteile) von Cloud-VPN Lösungen",
      "Private Cloud-Ressourcen, Standortkopplung, Remote Worker; zentrale Verwaltung und Skalierbarkeit, aber laufende Kosten und geringere Kontrolle."
    ],
    [
      "VPN Basics",
      "Was ist Mesh-VPN?",
      "Dezentrale VPN-Verbindungen zwischen einzelnen Peers statt ausschließlich über einen zentralen Server."
    ]
  ],
  "questions": [
    {
      "id": "q1",
      "group": "E-Mail",
      "prompt": "Welches Protokoll sendet E-Mails zwischen Mailservern?",
      "answer": "SMTP",
      "options": [
        "SMTP",
        "IMAP",
        "POP3",
        "DNS"
      ]
    },
    {
      "id": "q2",
      "group": "E-Mail",
      "prompt": "Welcher Record enthält den Ziel-Mailserver einer Domain?",
      "answer": "MX",
      "options": [
        "MX",
        "TXT",
        "PTR",
        "CNAME"
      ]
    },
    {
      "id": "q3",
      "group": "E-Mail",
      "prompt": "Was folgt auf einen MX-Lookup zur Ermittlung der IP?",
      "answer": "A/AAAA-Abfrage für den Hostnamen",
      "options": [
        "A/AAAA-Abfrage für den Hostnamen",
        "POP3-Anmeldung",
        "DKIM-Signatur erstellen",
        "DHCP-Anfrage"
      ]
    },
    {
      "id": "q4",
      "group": "E-Mail",
      "prompt": "Was ist eine Mailbox?",
      "answer": "Speicherbereich eines Benutzeraccounts auf dem Mailserver",
      "options": [
        "Speicherbereich eines Benutzeraccounts auf dem Mailserver",
        "DNS-Server",
        "VPN-Tunnel",
        "SMTP-Port"
      ]
    },
    {
      "id": "q5",
      "group": "E-Mail",
      "prompt": "Was ist der Hauptvorteil von IMAP gegenüber POP3?",
      "answer": "Serverseitige Synchronisation mehrerer Geräte",
      "options": [
        "Serverseitige Synchronisation mehrerer Geräte",
        "IMAP verschickt E-Mails",
        "IMAP ersetzt DNS",
        "IMAP kann nur offline verwendet werden"
      ]
    },
    {
      "id": "q6",
      "group": "E-Mail",
      "prompt": "Welche Ports gehören zu POP3?",
      "answer": "110 und 995",
      "options": [
        "110 und 995",
        "143 und 993",
        "25 und 465",
        "500 und 4500"
      ]
    },
    {
      "id": "q7",
      "group": "E-Mail",
      "prompt": "Welche Ports gehören zu IMAP?",
      "answer": "143 und 993",
      "options": [
        "143 und 993",
        "110 und 995",
        "25 und 465",
        "1194 und 51820"
      ]
    },
    {
      "id": "q8",
      "group": "E-Mail",
      "prompt": "Welcher Port dient typischerweise SMTP zwischen Mailservern?",
      "answer": "25",
      "options": [
        "25",
        "110",
        "993",
        "51820"
      ]
    },
    {
      "id": "q9",
      "group": "E-Mail",
      "prompt": "Welcher Port verwendet SMTP-Submission mit implizitem TLS?",
      "answer": "465",
      "options": [
        "465",
        "143",
        "995",
        "51"
      ]
    },
    {
      "id": "q10",
      "group": "E-Mail",
      "prompt": "Wie kommuniziert der Browser beim Webmail typischerweise?",
      "answer": "HTTPS",
      "options": [
        "HTTPS",
        "POP3 direkt",
        "AH",
        "IKE"
      ]
    },
    {
      "id": "q11",
      "group": "E-Mail",
      "prompt": "Welche Technik signiert E-Mails zur Prüfung der Herkunft/Integrität?",
      "answer": "DKIM",
      "options": [
        "DKIM",
        "POP3",
        "DHCP",
        "ESP"
      ]
    },
    {
      "id": "q12",
      "group": "E-Mail",
      "prompt": "Wofür dient SPF?",
      "answer": "Autorisierte sendende Mailserver einer Domain prüfen",
      "options": [
        "Autorisierte sendende Mailserver einer Domain prüfen",
        "Mailordner synchronisieren",
        "VPN-Schlüssel tauschen",
        "E-Mails herunterladen"
      ]
    },
    {
      "id": "q13",
      "group": "VPN Basics",
      "prompt": "Was verbindet Site-to-Site?",
      "answer": "Zwei Netzwerke",
      "options": [
        "Zwei Netzwerke",
        "Nur einen Browser mit Webmail",
        "Zwei Mailboxen",
        "DNS und DHCP"
      ]
    },
    {
      "id": "q14",
      "group": "VPN Basics",
      "prompt": "Was ist der typische Zugang aus dem Homeoffice?",
      "answer": "Remote-Access-VPN",
      "options": [
        "Remote-Access-VPN",
        "MX-Record",
        "Site-to-Site zwischen Mailboxen",
        "AH allein"
      ]
    },
    {
      "id": "q15",
      "group": "VPN Basics",
      "prompt": "Was kann ein einzelner VPN-Tunnel transportieren?",
      "answer": "Viele Datenverbindungen",
      "options": [
        "Viele Datenverbindungen",
        "Immer nur eine TCP-Verbindung",
        "Nur E-Mails",
        "Nur DNS"
      ]
    },
    {
      "id": "q16",
      "group": "VPN Basics",
      "prompt": "Welche Adressen bleiben im IPsec-Tunnelmodus für Router sichtbar?",
      "answer": "Äußere IP-Adressen der Gateways",
      "options": [
        "Äußere IP-Adressen der Gateways",
        "Alle privaten IP-Adressen",
        "Keine IP-Adressen",
        "Nur MAC-Adressen"
      ]
    },
    {
      "id": "q17",
      "group": "VPN Basics",
      "prompt": "Wo kann ein VPN-Server im Firmennetz stehen?",
      "answer": "Firewall, LAN oder DMZ",
      "options": [
        "Firewall, LAN oder DMZ",
        "Ausschließlich beim ISP",
        "Nur im Browser",
        "Nur im DNS"
      ]
    },
    {
      "id": "q18",
      "group": "VPN Basics",
      "prompt": "Was ist zusätzlich zu Passwort/Zertifikat möglich?",
      "answer": "2-Faktor-Authentifizierung",
      "options": [
        "2-Faktor-Authentifizierung",
        "MX-Record",
        "POP3",
        "NAT ohne Authentifizierung"
      ]
    },
    {
      "id": "q19",
      "group": "VPN Basics",
      "prompt": "Wofür eignet sich Cloud-VPN?",
      "answer": "Private Cloud-Ressourcen und Standorte verbinden",
      "options": [
        "Private Cloud-Ressourcen und Standorte verbinden",
        "Öffentliche Websites zwingend verschlüsseln",
        "Spam automatisch stoppen",
        "Nur Drucker im LAN"
      ]
    },
    {
      "id": "q20",
      "group": "VPN Basics",
      "prompt": "Was ist ein Nachteil von Managed Cloud-VPN?",
      "answer": "Laufende Kosten und weniger direkte Kontrolle",
      "options": [
        "Laufende Kosten und weniger direkte Kontrolle",
        "Keine Verschlüsselung möglich",
        "Keine privaten IPs möglich",
        "Es funktioniert nur mit einem Benutzer"
      ]
    },
    {
      "id": "q21",
      "group": "VPN Basics",
      "prompt": "Was zeichnet Mesh-VPN aus?",
      "answer": "Dezentrale Peer-Verbindungen",
      "options": [
        "Dezentrale Peer-Verbindungen",
        "Alle Geräte müssen an einer einzigen Firewall hängen",
        "Es nutzt nur POP3",
        "Es ist ein Mailprotokoll"
      ]
    },
    {
      "id": "q22",
      "group": "VPN Basics",
      "prompt": "Welche Gefahr besteht bei öffentlichen VPN-Anbietern?",
      "answer": "Protokollierung und Profilbildung",
      "options": [
        "Protokollierung und Profilbildung",
        "HTTPS wird immer entschlüsselt",
        "Der Anbieter kennt nie die Client-IP",
        "Keine Vertrauensfrage"
      ]
    },
    {
      "id": "q23",
      "group": "VPN Basics",
      "prompt": "Was ist eine wichtige administrative Anforderung?",
      "answer": "Zentrales Management und Automatisierung",
      "options": [
        "Zentrales Management und Automatisierung",
        "Manuelle Änderung jedes Clients zwingend",
        "Nur ein Betriebssystem unterstützen",
        "Benutzer dürfen Sicherheitsregeln frei deaktivieren"
      ]
    },
    {
      "id": "q24",
      "group": "VPN Details",
      "prompt": "Wofür steht SA?",
      "answer": "Security Association",
      "options": [
        "Security Association",
        "Secure Address",
        "Server Authentication Port",
        "Simple Access"
      ]
    },
    {
      "id": "q25",
      "group": "VPN Details",
      "prompt": "Welche Funktion hat IKE?",
      "answer": "Sicherheitsparameter und Schlüssel aushandeln",
      "options": [
        "Sicherheitsparameter und Schlüssel aushandeln",
        "E-Mails abrufen",
        "Private IPs per DHCP vergeben",
        "Pakete ohne Verschlüsselung speichern"
      ]
    },
    {
      "id": "q26",
      "group": "VPN Details",
      "prompt": "Was schützt AH?",
      "answer": "Integrität und Authentizität, keine Vertraulichkeit",
      "options": [
        "Integrität und Authentizität, keine Vertraulichkeit",
        "Nur Vertraulichkeit",
        "Nur TCP-Ports",
        "Nur die Verfügbarkeit"
      ]
    },
    {
      "id": "q27",
      "group": "VPN Details",
      "prompt": "Wofür steht ESP?",
      "answer": "Encapsulating Security Payload",
      "options": [
        "Encapsulating Security Payload",
        "Email Security Protocol",
        "Encrypted Server Port",
        "External Signal Packet"
      ]
    },
    {
      "id": "q28",
      "group": "VPN Details",
      "prompt": "Was bleibt im Transportmodus sichtbar?",
      "answer": "Ursprünglicher IP-Header",
      "options": [
        "Ursprünglicher IP-Header",
        "TCP-Header bei ESP immer",
        "Verschlüsselte Daten",
        "ESP-Trailer"
      ]
    },
    {
      "id": "q29",
      "group": "VPN Details",
      "prompt": "Welche IP-Protokollnummer hat ESP?",
      "answer": "50",
      "options": [
        "50",
        "51",
        "500",
        "4500"
      ]
    },
    {
      "id": "q30",
      "group": "VPN Details",
      "prompt": "Welche IP-Protokollnummer hat AH?",
      "answer": "51",
      "options": [
        "51",
        "50",
        "1194",
        "25"
      ]
    },
    {
      "id": "q31",
      "group": "VPN Details",
      "prompt": "Welcher UDP-Port dient IKE?",
      "answer": "500",
      "options": [
        "500",
        "50",
        "51",
        "993"
      ]
    },
    {
      "id": "q32",
      "group": "VPN Details",
      "prompt": "Welcher UDP-Port gehört zu NAT-T?",
      "answer": "4500",
      "options": [
        "4500",
        "500",
        "51820",
        "465"
      ]
    },
    {
      "id": "q33",
      "group": "VPN Details",
      "prompt": "Warum stört NAT den AH?",
      "answer": "NAT verändert geschützte Headerfelder",
      "options": [
        "NAT verändert geschützte Headerfelder",
        "NAT ändert niemals IP-Adressen",
        "AH verschlüsselt SMTP",
        "AH läuft nur auf Port 25"
      ]
    },
    {
      "id": "q34",
      "group": "VPN Details",
      "prompt": "Welchen Standardport nutzt OpenVPN?",
      "answer": "1194",
      "options": [
        "1194",
        "500",
        "4500",
        "110"
      ]
    },
    {
      "id": "q35",
      "group": "VPN Details",
      "prompt": "Welche Transportprotokolle unterstützt OpenVPN?",
      "answer": "UDP und TCP",
      "options": [
        "UDP und TCP",
        "Nur UDP",
        "Nur ICMP",
        "Nur POP3"
      ]
    },
    {
      "id": "q36",
      "group": "VPN Details",
      "prompt": "Welches Transportprotokoll nutzt WireGuard?",
      "answer": "UDP",
      "options": [
        "UDP",
        "TCP",
        "SMTP",
        "AH"
      ]
    },
    {
      "id": "q37",
      "group": "VPN Details",
      "prompt": "Welcher Port ist häufig bei WireGuard eingestellt?",
      "answer": "51820",
      "options": [
        "51820",
        "1194",
        "993",
        "51"
      ]
    },
    {
      "id": "q38",
      "group": "VPN Details",
      "prompt": "Was ist Roaming bei WireGuard?",
      "answer": "Wechsel der Verbindung/IP-Adresse ohne dauerhaften Tunnelabbruch",
      "options": [
        "Wechsel der Verbindung/IP-Adresse ohne dauerhaften Tunnelabbruch",
        "Abruf der Mailbox",
        "DNS-MX-Abfrage",
        "Löschen aller Schlüssel"
      ]
    },
    {
      "id": "q39",
      "group": "VPN Details",
      "prompt": "Was ist ein Vorteil individueller OpenVPN-Zertifikate?",
      "answer": "Ein einzelnes Zertifikat kann widerrufen werden",
      "options": [
        "Ein einzelnes Zertifikat kann widerrufen werden",
        "Alle Nutzer müssen denselben Schlüssel teilen",
        "Keine Authentifizierung erforderlich",
        "NAT wird unmöglich"
      ]
    },
    {
      "id": "q40",
      "group": "VPN Details",
      "prompt": "Was ist ein Merkmal des klassischen browserbasierten SSL-VPN?",
      "answer": "Zugriff auf Anwendungen per Browser über TLS",
      "options": [
        "Zugriff auf Anwendungen per Browser über TLS",
        "Es benötigt zwingend IPsec-Hardware",
        "Es nutzt nur POP3",
        "Es verschlüsselt niemals"
      ]
    },
    {
      "id": "q41",
      "group": "VPN Details",
      "prompt": "Was wird in IKEv1 Phase 2 ausgehandelt?",
      "answer": "IPsec-SAs für den Datentransport",
      "options": [
        "IPsec-SAs für den Datentransport",
        "MX-Records",
        "Benutzer-Mailboxen",
        "HTML-Seiten"
      ]
    },
    {
      "id": "q42",
      "group": "VPN Details",
      "prompt": "Welche AES-Schlüssellängen nennt das Skript?",
      "answer": "128, 192 und 256 Bit",
      "options": [
        "128, 192 und 256 Bit",
        "25, 465 und 995 Bit",
        "50, 51 und 500 Bit",
        "64, 110 und 143 Bit"
      ]
    },
    {
      "id": "q43",
      "group": "VPN Details",
      "prompt": "Was ist der Unterschied zwischen Routing und Bridging?",
      "answer": "Routing arbeitet auf IP-Ebene, Bridging auf Ethernet-Ebene",
      "options": [
        "Routing arbeitet auf IP-Ebene, Bridging auf Ethernet-Ebene",
        "Beide sind SMTP-Ports",
        "Routing arbeitet nur auf MAC-Ebene",
        "Bridging ist DNS"
      ]
    }
  ],
  "diagrams": [
    {
      "title": "E-Mail-System",
      "desc": "Beschrifte den Weg vom Sender zum Empfänger. DNS ist eine Abfrage des Absender-Mailservers, kein Mailtransport.",
      "nodes": [
        "Sender-PC",
        "SMTP",
        "Absender-Mailserver",
        "SMTP",
        "Empfänger-Mailserver / Mailbox",
        "POP3 oder IMAP",
        "Empfänger-PC"
      ],
      "extra": [
        [
          "DNS-Abfrage am Absender-Mailserver",
          "MX → A/AAAA"
        ],
        [
          "Mailbox",
          "Speicherbereich für Nachrichten"
        ]
      ],
      "options": [
        "Sender-PC",
        "SMTP",
        "Absender-Mailserver",
        "Empfänger-Mailserver / Mailbox",
        "POP3 oder IMAP",
        "Empfänger-PC",
        "MX → A/AAAA",
        "Speicherbereich für Nachrichten",
        "HTTPS",
        "DHCP"
      ]
    },
    {
      "title": "Firmen-VPN",
      "desc": "Beschrifte die Verbindungen aus der Mitschrift: Graz und Homeoffice zur Firmenzentrale Wien.",
      "nodes": [
        "Zweigstelle Graz",
        "Site-to-Site-VPN",
        "VPN-Gateway Wien",
        "Internes LAN"
      ],
      "extra": [
        [
          "Homeoffice / VPN-Client → Gateway Wien",
          "Remote-Access-VPN"
        ],
        [
          "Interne Dienste",
          "File-Server, DBs, Web APIs"
        ],
        [
          "Geschäftspartner → Wien",
          "VPN-Tunnel"
        ]
      ],
      "options": [
        "Zweigstelle Graz",
        "Site-to-Site-VPN",
        "VPN-Gateway Wien",
        "Internes LAN",
        "Remote-Access-VPN",
        "File-Server, DBs, Web APIs",
        "VPN-Tunnel",
        "MX-Record",
        "POP3"
      ]
    },
    {
      "title": "Cloud-based VPN",
      "desc": "Ein zentraler VPN-Service verbindet die Standorte und Remote Worker. Die Ressourcen sind privat.",
      "nodes": [
        "Firma Wien",
        "VPN-Tunnel",
        "Cloud VPN-Service",
        "VPN-Tunnel",
        "Zweigstelle Graz"
      ],
      "extra": [
        [
          "Remote Worker → Cloud-Service",
          "Remote-Access-VPN"
        ],
        [
          "Cloud-Ressourcen",
          "Private IPs"
        ],
        [
          "Nachteil",
          "Laufende Kosten"
        ]
      ],
      "options": [
        "Firma Wien",
        "VPN-Tunnel",
        "Cloud VPN-Service",
        "Zweigstelle Graz",
        "Remote-Access-VPN",
        "Private IPs",
        "Laufende Kosten",
        "SMTP",
        "Öffentliche IP zwingend"
      ]
    },
    {
      "title": "IPsec: Tunnelmodus",
      "desc": "Baue das ESP-Paket in der richtigen Reihenfolge. Das ursprüngliche Paket und der ESP-Trailer sind verschlüsselt.",
      "nodes": [
        "Neuer IP-Header",
        "ESP-Header",
        "Original-IP-Header",
        "TCP-Header",
        "Daten",
        "ESP-Trailer",
        "ESP-Authentifizierung"
      ],
      "extra": [
        [
          "Äußerer IP-Header",
          "Sichtbar"
        ],
        [
          "Original-IP-Header bis ESP-Trailer",
          "Verschlüsselt"
        ]
      ],
      "options": [
        "Neuer IP-Header",
        "ESP-Header",
        "Original-IP-Header",
        "TCP-Header",
        "Daten",
        "ESP-Trailer",
        "ESP-Authentifizierung",
        "Sichtbar",
        "Verschlüsselt"
      ]
    },
    {
      "title": "IPsec: Transportmodus",
      "desc": "Der ursprüngliche IP-Header bleibt sichtbar. Verschlüsselt sind TCP-Header, Daten und ESP-Trailer.",
      "nodes": [
        "Original-IP-Header",
        "ESP-Header",
        "TCP-Header",
        "Daten",
        "ESP-Trailer",
        "ESP-Authentifizierung"
      ],
      "extra": [
        [
          "Original-IP-Header",
          "Sichtbar"
        ],
        [
          "TCP-Header bis ESP-Trailer",
          "Verschlüsselt"
        ]
      ],
      "options": [
        "Original-IP-Header",
        "ESP-Header",
        "TCP-Header",
        "Daten",
        "ESP-Trailer",
        "ESP-Authentifizierung",
        "Sichtbar",
        "Verschlüsselt",
        "Neuer IP-Header"
      ]
    }
  ]
};
