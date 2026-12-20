import type { Language } from '../markets';

const en = {
  nav: { shop: 'Shop all', cart: 'Cart', skip: 'Skip to content', market: 'Market', home: 'Home' },
  home: {
    heroTitle: 'Objects for slower days',
    heroBody: 'Stoneware, washed linen and home fragrance made in small runs by workshops in Portugal and Lithuania.',
    heroCta: 'Shop the collection',
    featured: 'Most loved',
    collections: 'Collections',
  },
  collection: {
    sort: 'Sort by',
    sorts: {
      featured: 'Featured',
      newest: 'Newest',
      'price-asc': 'Price: low to high',
      'price-desc': 'Price: high to low',
    },
    count: (n: number) => (n === 1 ? '1 product' : `${String(n)} products`),
    empty: 'Nothing here yet.',
    all: 'All products',
  },
  product: {
    addToCart: 'Add to cart',
    adding: 'Adding…',
    soldOut: 'Sold out',
    added: 'Added to your cart.',
    limit: 'You already have the maximum of 20 in your cart.',
    details: 'Details',
    related: 'You may also like',
    from: 'From',
    sale: 'Sale',
    quantity: 'Quantity',
    regularPrice: 'Regular price',
    salePrice: 'Sale price',
  },
  cart: {
    title: 'Your cart',
    empty: 'Your cart is empty.',
    continue: 'Continue shopping',
    subtotal: 'Subtotal',
    taxIncluded: 'Prices include VAT. Shipping is calculated at checkout.',
    taxExcluded: 'Taxes and shipping are calculated at checkout.',
    checkout: 'Checkout',
    remove: 'Remove',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
    items: (n: number) => (n === 1 ? '1 item' : `${String(n)} items`),
    error: 'The cart could not be updated. Please try again.',
    updated: 'Cart updated.',
    removed: 'Item removed from your cart.',
    limit: 'The maximum per item is 20.',
    unavailable: 'Your cart cannot be loaded right now. Your items are safe; please try again in a moment.',
    quantity: 'Quantity',
  },
  checkout: {
    title: 'Demo checkout',
    body: 'This storefront runs in demo mode, so there is no payment step. With a Shopify store connected, this button goes to Shopify Checkout with the same cart.',
    back: 'Back to cart',
  },
  footer: {
    note: 'Velorn is a fictional brand. This storefront is a portfolio project.',
    demo: 'Demo data',
    live: 'Connected to Shopify',
  },
  notFound: { title: 'Page not found', body: 'The page you are looking for does not exist.', back: 'Back to the shop' },
  error: { title: 'Something went wrong', body: 'This page could not be loaded.', retry: 'Try again' },
};

export type Dictionary = typeof en;

const de: Dictionary = {
  nav: {
    shop: 'Alle Produkte',
    cart: 'Warenkorb',
    skip: 'Zum Inhalt springen',
    market: 'Land/Sprache',
    home: 'Startseite',
  },
  home: {
    heroTitle: 'Dinge für langsamere Tage',
    heroBody:
      'Steinzeug, gewaschenes Leinen und Raumduft – in kleinen Serien von Werkstätten in Portugal und Litauen gefertigt.',
    heroCta: 'Zur Kollektion',
    featured: 'Beliebt',
    collections: 'Kollektionen',
  },
  collection: {
    sort: 'Sortieren nach',
    sorts: {
      featured: 'Empfohlen',
      newest: 'Neueste',
      'price-asc': 'Preis: aufsteigend',
      'price-desc': 'Preis: absteigend',
    },
    count: (n: number) => (n === 1 ? '1 Produkt' : `${String(n)} Produkte`),
    empty: 'Hier gibt es noch nichts.',
    all: 'Alle Produkte',
  },
  product: {
    addToCart: 'In den Warenkorb',
    adding: 'Wird hinzugefügt …',
    soldOut: 'Ausverkauft',
    added: 'Zum Warenkorb hinzugefügt.',
    limit: 'Du hast bereits die Höchstmenge von 20 im Warenkorb.',
    details: 'Details',
    related: 'Das könnte dir auch gefallen',
    from: 'Ab',
    sale: 'Sale',
    quantity: 'Menge',
    regularPrice: 'Regulärer Preis',
    salePrice: 'Angebotspreis',
  },
  cart: {
    title: 'Dein Warenkorb',
    empty: 'Dein Warenkorb ist leer.',
    continue: 'Weiter einkaufen',
    subtotal: 'Zwischensumme',
    taxIncluded: 'Inkl. MwSt., zzgl. Versand. Versand wird an der Kasse berechnet.',
    taxExcluded: 'Steuern und Versand werden an der Kasse berechnet.',
    checkout: 'Zur Kasse',
    remove: 'Entfernen',
    decrease: 'Menge verringern',
    increase: 'Menge erhöhen',
    items: (n: number) => (n === 1 ? '1 Artikel' : `${String(n)} Artikel`),
    error: 'Der Warenkorb konnte nicht aktualisiert werden. Bitte versuche es erneut.',
    updated: 'Warenkorb aktualisiert.',
    removed: 'Artikel aus dem Warenkorb entfernt.',
    limit: 'Die Höchstmenge pro Artikel ist 20.',
    unavailable:
      'Dein Warenkorb kann gerade nicht geladen werden. Deine Artikel sind sicher; bitte versuche es gleich noch einmal.',
    quantity: 'Menge',
  },
  checkout: {
    title: 'Demo-Kasse',
    body: 'Dieser Shop läuft im Demo-Modus, daher gibt es keinen Bezahlschritt. Mit einem verbundenen Shopify-Shop führt dieser Button mit demselben Warenkorb zu Shopify Checkout.',
    back: 'Zurück zum Warenkorb',
  },
  footer: {
    note: 'Velorn ist eine fiktive Marke. Dieser Shop ist ein Portfolio-Projekt.',
    demo: 'Demo-Daten',
    live: 'Mit Shopify verbunden',
  },
  notFound: {
    title: 'Seite nicht gefunden',
    body: 'Die gesuchte Seite gibt es nicht.',
    back: 'Zurück zum Shop',
  },
  error: {
    title: 'Etwas ist schiefgelaufen',
    body: 'Diese Seite konnte nicht geladen werden.',
    retry: 'Erneut versuchen',
  },
};

const DICTIONARIES: Record<Language, Dictionary> = { en, de };

export const getDictionary = (language: Language): Dictionary => DICTIONARIES[language];
