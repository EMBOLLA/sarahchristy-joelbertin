/**
 * French is the reference dictionary: its shape defines the `Dictionary` type,
 * so a key missing in another language is a compile error, not a runtime blank.
 */
export const fr = {
  meta: {
    title: "Sarah Christy & Joël Bertin — Faire-part",
    description: "Toutes les informations sur notre mariage, et votre billet d'entrée.",
  },
  hero: {
    scrollHint: "Faites défiler pour ouvrir",
    invitation: "ont la joie de vous convier à leur mariage",
    cta: "Obtenir mon billet",
    address: "Faire-part de mariage",
    altCouple: "Joël et Sarah, face à face, main dans la main",
  },
  invitation: {
    eyebrow: "Avec toute leur affection",
    place: "Mairie de Mbouda",
  },
  saveTheDate: {
    eyebrow: "Save the date",
    alt: "Joël et Sarah montrent leurs paumes : « Save the date » et « 27.03.27 » écrits à la main",
  },
  story: {
    title: "Notre histoire",
    // TODO(mariés) : remplacer par leur vraie histoire.
    chapters: {
      meeting: { kicker: "Chapitre I", title: "La rencontre", body: "Texte à venir — le jour où leurs chemins se sont croisés." },
      together: { kicker: "Chapitre II", title: "Pas à pas", body: "Texte à venir — les années partagées et les souvenirs qui les ont rapprochés." },
      proposal: { kicker: "Chapitre III", title: "La demande", body: "Texte à venir — le moment de la demande… et du oui." },
    },
  },
  countdown: {
    title: "Le grand jour",
    today: "C'est aujourd'hui !",
    past: "Merci d'avoir partagé ce jour avec nous",
    addToCalendar: "Ajouter au calendrier",
    calendarApple: "Calendrier (iPhone, Outlook)",
    calendarGoogle: "Google Agenda",
    units: {
      days: { one: "jour", other: "jours" },
      hours: { one: "heure", other: "heures" },
      minutes: { one: "minute", other: "minutes" },
      seconds: { one: "seconde", other: "secondes" },
    },
  },
  schedule: {
    title: "Programme",
    now: "En ce moment",
    items: {
      ceremony: { title: "Cérémonie", description: "Échange des consentements" },
      cocktail: { title: "Vin d'honneur", description: "Rafraîchissements et photos" },
      dinner: { title: "Dîner", description: "Placement à table" },
      party: { title: "Soirée dansante", description: "Jusqu'au bout de la nuit" },
    },
  },
  venue: {
    title: "Lieux",
    ceremony: "Cérémonie",
    reception: "Réception",
    openIn: "Ouvrir dans",
  },
  dressCode: {
    title: "Dress code",
    body: "Tenue de soirée. Une touche de terracotta ou d'or sera très appréciée.",
  },
  rsvp: {
    title: "Votre billet",
    intro: "Saisissez votre nom tel qu'il figure sur votre invitation. Si vous venez en couple, le nom de l'un ou de l'autre suffit.",
    fullName: "Nom et prénom",
    fullNamePlaceholder: "Ex. Marie Dupont",
    submit: "Trouver mon billet",
    submitting: "Recherche…",
    errors: {
      nameRequired: "Indiquez un nom et un prénom.",
      nameTooLong: "Ce nom est trop long.",
      generic: "Une erreur est survenue. Réessayez dans un instant.",
    },
    notFound: {
      title: "Nous ne trouvons pas ce nom",
      body: "Vérifiez l'orthographe, ou essayez le nom de votre conjoint(e). En cas de doute, le protocole vous aidera avec plaisir.",
      contact: "Écrire au protocole",
    },
    found: {
      title: "Bienvenue !",
      body: "Voici votre billet. Téléchargez-le ou présentez cet écran à l'entrée : le code sera scanné par le protocole.",
      download: "Télécharger le billet (PDF)",
      notYou: "Ce n'est pas vous ? Chercher un autre nom",
    },
    remembered: "Votre billet est enregistré sur cet appareil.",
  },
  faq: {
    title: "Questions",
    empty: "Les réponses à vos questions arrivent bientôt.",
  },
  contact: {
    title: "Une question ?",
    body: "Le protocole est joignable sur WhatsApp.",
    cta: "Écrire au protocole",
  },
  weddingDay: {
    banner: "C'est aujourd'hui ! Bienvenue à notre mariage",
  },
  check: {
    valid: "Billet valide",
    invalid: "Billet introuvable",
    solo: "Solo",
    couple: "Couple",
  },
  ticketPdf: {
    heading: "Billet d'entrée",
    table: "Table",
    tableTbd: "Table communiquée à l'accueil",
    admits: { solo: "Valable pour 1 personne", couple: "Valable pour 2 personnes" },
    scanHint: "À présenter à l'entrée",
    reference: "Réf.",
  },
  footer: {
    credit: "Photographies : Spart Vision Photographie",
  },
  language: {
    switchTo: "English",
  },
} as const;

type Widen<T> = T extends string ? string : { readonly [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof fr>;
