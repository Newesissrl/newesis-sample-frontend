export const LOCALES = ["en", "it"];
export const DEFAULT_LOCALE = "en";

export const TITLE_SUFFIX = "Newesis Srl - Be Professional Have Fun!";

export const texts = {
  en: {
    ogLocale: "en_GB",
    skip: "Skip to content",
    homeLabel: "Newesis, home page",
    mainMenu: "Main menu",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    aboutUs: "About us",
    workWithUs: "Work with us",
    clients: "Our Clients",
    handbook: "Newesis Handbook",
    services: "Our Services",
    people: "Our People",
    projects: "Our Projects",
    openPositions: "Open Positions",
    homeTitle:
      "Newesis Srl | DevOps and Cloud Engineering Services | Be Professional Have Fun!",
    homeDescription:
      "Newesis Srl: DevOps and Cloud Engineering Services, DevOps as a Service, Managed Kubernetes Platform.",
    kind: "DevOps and Cloud Engineering Services",
    intro:
      "Newesis is a pure technology based Cloud Native company, created from the strong international experiences of its founders, having as a target mission critical projects.",
    videoLabel: "Newesis corporate video",
    clientsDescription: (n, names) =>
      `${n} clients and projects by Newesis: ${names}.`,
    clientLogos: "Client logos",
    pause: "Pause",
    resume: "Play",
    nextService: "Next service",
    nextPerson: "Next person",
    nextProject: "Next project",
    published: "Published",
    months:
      "January February March April May June July August September October November December",
    contents: "Contents",
    watch: "Watch the episode",
    roleDetails: "Role details",
    applyWithForm: "Apply with the form",
    selectCountry: "Select country...",
    select: "Select...",
    optional: "optional",
    privacyPolicy: "Privacy policy",
    formSent: "Thanks for your submission.",
    formError: [
      "The form could not be sent. Write to ",
      " and attach your CV.",
    ],
    linkedin: "LinkedIn Page",
    youtube: "YouTube Channel",
    x: "X Account",
    vat: "PIVA 12028300015",
    toTop: "Back to top",
    notFound: "This page does not exist",
    notFoundText:
      "The address may have changed. Start again from the home page or from the menu.",
    toHome: "Go to the home page",
    notTranslated: "This page isn't available in English",
    notTranslatedText:
      "You can read it in Italian, or start again from the home page.",
    otherLanguage: "Read it in Italian",
    unavailable: "The site is not available at the moment",
    unavailableText: "Please try again in a few minutes.",
    closeAlert: "Close the message",
  },
  it: {
    ogLocale: "it_IT",
    skip: "Vai al contenuto",
    homeLabel: "Newesis, pagina iniziale",
    mainMenu: "Menu principale",
    language: "Lingua",
    openMenu: "Apri il menu",
    closeMenu: "Chiudi il menu",
    aboutUs: "Chi siamo",
    workWithUs: "Lavora con noi",
    clients: "I nostri clienti",
    handbook: "Il manuale di Newesis",
    services: "I nostri servizi",
    people: "Le nostre persone",
    projects: "I nostri progetti",
    openPositions: "Posizioni aperte",
    homeTitle:
      "Newesis Srl | Servizi di DevOps e Cloud Engineering | Be Professional Have Fun!",
    homeDescription:
      "Newesis Srl: servizi di DevOps e Cloud Engineering, DevOps as a Service, piattaforma Kubernetes gestita.",
    kind: "Servizi di DevOps e Cloud Engineering",
    intro:
      "Newesis è un'azienda Cloud Native puramente tecnologica, nata dalle solide esperienze internazionali dei suoi fondatori e dedicata ai progetti mission critical.",
    videoLabel: "Video istituzionale Newesis",
    clientsDescription: (n, names) =>
      `${n} clienti e progetti di Newesis: ${names}.`,
    clientLogos: "Loghi dei clienti",
    pause: "Pausa",
    resume: "Riprendi",
    nextService: "Prossimo servizio",
    nextPerson: "Prossima persona",
    nextProject: "Prossimo progetto",
    published: "Pubblicato il",
    months:
      "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre",
    contents: "Indice",
    watch: "Guarda l'episodio",
    roleDetails: "Dettagli del ruolo",
    applyWithForm: "Candidati con il modulo",
    selectCountry: "Seleziona Paese...",
    select: "Seleziona...",
    optional: "facoltativo",
    privacyPolicy: "Privacy policy",
    formSent: "Grazie per aver inviato i dati",
    formError: ["Il modulo non è partito. Scrivi a ", " e allega il tuo CV."],
    linkedin: "Pagina LinkedIn",
    youtube: "Canale YouTube",
    x: "Account X",
    vat: "P.IVA 12028300015",
    toTop: "Torna su",
    notFound: "Questa pagina non esiste",
    notFoundText:
      "L'indirizzo potrebbe essere cambiato. Riparti dalla pagina iniziale o dal menu.",
    toHome: "Vai alla pagina iniziale",
    notTranslated: "Questa pagina non è disponibile in italiano",
    notTranslatedText:
      "Puoi leggerla in inglese o ripartire dalla pagina iniziale.",
    otherLanguage: "Leggila in inglese",
    unavailable: "Il sito non è disponibile in questo momento",
    unavailableText: "Riprova tra qualche minuto.",
    closeAlert: "Chiudi il messaggio",
  },
};

/** "2024-03-22T..." as "22 March 2024". */
export const longDate = (iso, locale) => {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${day} ${texts[locale].months.split(" ")[month - 1]} ${year}`;
};

/** The address of a page in a language: English at the root, Italian in /it. */
export const pathIn = (locale, path) =>
  locale === DEFAULT_LOCALE ? path : `/${locale}${path === "/" ? "" : path}`;
