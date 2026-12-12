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
    name: null,          // z. B. 'Standesamt Musterstadt'
    adresse: null,       // z. B. 'Rathausplatz 1, 12345 Musterstadt'
    karte: null,         // Link zu Google/Apple Maps
    empfang: null        // Ort des Sektempfangs, falls abweichend
  },

  rueckmeldung: {
    bis: '10. Januar 2027',  // Vorschlag – bei Bedarf anpassen
    email: null,             // z. B. 'wir@example.de' → öffnet das Mailprogramm
    whatsapp: null           // internationale Nummer ohne +, z. B. '491701234567'
  },

  link: null,  // öffentlicher Einladungslink, erscheint dann auf der Druckkarte

  privat: true // Einladungslink vorerst nur für das Paar sichtbar
};
