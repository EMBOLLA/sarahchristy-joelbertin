import type { Dictionary } from "./fr";

export const en = {
  meta: {
    title: "Sarah Christy & Joël Bertin — Wedding invitation",
    description: "Everything about our wedding, and your entry ticket.",
  },
  hero: {
    scrollHint: "Scroll to open",
    invitation: "are delighted to invite you to their wedding",
    cta: "Get my ticket",
    address: "Wedding invitation",
    altCouple: "Joël and Sarah, face to face, holding hands",
  },
  invitation: {
    eyebrow: "With all their love",
    place: "Mbouda Town Hall",
  },
  saveTheDate: {
    eyebrow: "Save the date",
    alt: "Joël and Sarah show their palms: “Save the date” and “27.03.27” handwritten",
  },
  story: {
    title: "Our story",
    chapters: {
      meeting: { kicker: "Chapter I", title: "How they met", body: "Text coming soon — the day their paths crossed." },
      together: { kicker: "Chapter II", title: "Step by step", body: "Text coming soon — the years shared and the memories that brought them closer." },
      proposal: { kicker: "Chapter III", title: "The proposal", body: "Text coming soon — the question… and the yes." },
    },
  },
  countdown: {
    title: "The big day",
    today: "It's today!",
    past: "Thank you for sharing this day with us",
    addToCalendar: "Add to calendar",
    calendarApple: "Calendar (iPhone, Outlook)",
    calendarGoogle: "Google Calendar",
    units: {
      days: { one: "day", other: "days" },
      hours: { one: "hour", other: "hours" },
      minutes: { one: "minute", other: "minutes" },
      seconds: { one: "second", other: "seconds" },
    },
  },
  schedule: {
    title: "Programme",
    now: "Happening now",
    items: {
      ceremony: { title: "Ceremony", description: "Exchange of vows" },
      cocktail: { title: "Cocktail", description: "Drinks and photos" },
      dinner: { title: "Dinner", description: "Seated dinner" },
      party: { title: "Party", description: "Until the end of the night" },
    },
  },
  venue: {
    title: "Venues",
    ceremony: "Ceremony",
    reception: "Reception",
    openIn: "Open in",
  },
  dressCode: {
    title: "Dress code",
    body: "Evening attire. A touch of terracotta or gold will be warmly appreciated.",
  },
  rsvp: {
    title: "Your ticket",
    intro: "Enter your name as it appears on your invitation. If you are coming as a couple, either name works.",
    fullName: "Full name",
    fullNamePlaceholder: "e.g. Mary Smith",
    submit: "Find my ticket",
    submitting: "Searching…",
    errors: {
      nameRequired: "Please enter a first and last name.",
      nameTooLong: "This name is too long.",
      generic: "Something went wrong. Please try again in a moment.",
    },
    notFound: {
      title: "We can't find this name",
      body: "Check the spelling, or try your partner's name. If in doubt, the protocol team will be glad to help.",
      contact: "Message the protocol team",
    },
    found: {
      title: "Welcome!",
      body: "Here is your ticket. Download it or show this screen at the entrance: the code will be scanned by the protocol team.",
      download: "Download ticket (PDF)",
      notYou: "Not you? Search another name",
    },
    remembered: "Your ticket is saved on this device.",
  },
  faq: {
    title: "Questions",
    empty: "Answers to your questions are coming soon.",
  },
  contact: {
    title: "Any question?",
    body: "The protocol team is reachable on WhatsApp.",
    cta: "Message the protocol team",
  },
  weddingDay: {
    banner: "It's today! Welcome to our wedding",
  },
  check: {
    valid: "Valid ticket",
    invalid: "Ticket not found",
    solo: "Single",
    couple: "Couple",
  },
  ticketPdf: {
    heading: "Entry ticket",
    table: "Table",
    tableTbd: "Table given at the entrance",
    admits: { solo: "Admits 1 person", couple: "Admits 2 people" },
    scanHint: "Show at the entrance",
    reference: "Ref.",
  },
  footer: {
    credit: "Photography: Spart Vision Photographie",
  },
  language: {
    switchTo: "Français",
  },
} as const satisfies Dictionary;
