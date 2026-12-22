/* Alle Angaben der Einladung an einer Stelle.
   Offene Punkte stehen auf null und werden auf der Seite als
   „wird noch bekanntgegeben“ angezeigt. */
window.HOCHZEIT = {
  paar: { a: 'Vasco', b: 'Viktoria', monogramm: 'V&V' },

  // Trauung 11:15–12:00 Uhr, anschließend Sektempfang
  datum: '2027-02-12',
  beginn: '2027-02-12T11:15:00+01:00',
  trauungEnde: '2027-02-12T12:00:00+01:00',
  empfangEnde: '2027-02-12T13:00:00+01:00',

  ort: {
    name: 'Standesamt',
    adresse: 'Eberhardstraße 6 | 70173 Stuttgart',
    karte: null,         // Link zu Google/Apple Maps
    empfang: null        // Ort des Sektempfangs, falls abweichend
  },

  rueckmeldung: {
    bis: '17. Januar 2027',  // gilt für Website und Druckkarten
    email: null,             // z. B. 'wir@example.de' → öffnet das Mailprogramm
    whatsapp: null           // internationale Nummer ohne +, z. B. '491701234567'
  },

  link: null,  // öffentlicher Einladungslink, erscheint dann auf der Druckkarte

  // Nur für Vorschauen ohne Server: 'essen' zeigt die Einladung mit Essen.
  // Auf der echten Seite null lassen – dort entscheidet der persönliche Link.
  variante: null,

  privat: true // Einladungslink vorerst nur für das Paar sichtbar
};
