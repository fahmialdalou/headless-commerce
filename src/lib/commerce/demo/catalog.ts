import type { CurrencyCode, Language } from '../../markets';

/** Prices are set per currency (like Shopify Markets price lists), not converted at runtime. */
export type PriceList = Record<CurrencyCode, string>;

type Text = Record<Language, string>;

export type DemoVariant = {
  id: string;
  sku: string;
  options: Record<string, string>;
  price: PriceList;
  compareAt?: PriceList;
  available: boolean;
};

export type DemoProduct = {
  handle: string;
  collection: string;
  productType: Text;
  title: Text;
  description: Text;
  details: Record<Language, string[]>;
  options: Array<{ name: Text; values: Array<{ value: string; label: Text }> }>;
  variants: DemoVariant[];
  /** Image file names in /public/images/products, first is featured. */
  images: string[];
  imageAlt: Text;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  featuredRank: number;
};

export type DemoCollection = { handle: string; title: Text; description: Text; image: string; updatedAt: string };

export const BRAND = {
  name: 'Velorn',
  tagline: { en: 'Objects for slower days', de: 'Dinge für langsamere Tage' },
} as const;

const price = (EUR: string, GBP: string, USD: string): PriceList => ({ EUR, GBP, USD });

export const COLLECTIONS: DemoCollection[] = [
  {
    handle: 'ceramics',
    title: { en: 'Ceramics', de: 'Keramik' },
    description: {
      en: 'Stoneware thrown in small batches, glazed by hand and fired twice. Every piece varies slightly.',
      de: 'Steinzeug in kleinen Serien gedreht, von Hand glasiert und zweimal gebrannt. Jedes Stück ist ein wenig anders.',
    },
    image: 'collection-ceramics.webp',
    updatedAt: '2026-11-02T09:00:00Z',
  },
  {
    handle: 'linen',
    title: { en: 'Linen & Textiles', de: 'Leinen & Textilien' },
    description: {
      en: 'European flax, stone-washed for softness from the first night.',
      de: 'Europäischer Flachs, stonewashed – weich ab der ersten Nacht.',
    },
    image: 'collection-linen.webp',
    updatedAt: '2026-10-18T09:00:00Z',
  },
  {
    handle: 'home-fragrance',
    title: { en: 'Home Fragrance', de: 'Raumduft' },
    description: {
      en: 'Rapeseed wax candles and room sprays blended in small runs.',
      de: 'Kerzen aus Rapswachs und Raumsprays, in kleinen Chargen gemischt.',
    },
    image: 'collection-home-fragrance.webp',
    updatedAt: '2026-11-20T09:00:00Z',
  },
];

const colour = (values: Array<[string, string, string]>) => ({
  name: { en: 'Colour', de: 'Farbe' },
  values: values.map(([value, en, de]) => ({ value, label: { en, de } })),
});

export const PRODUCTS: DemoProduct[] = [
  {
    handle: 'arc-stoneware-mug',
    collection: 'ceramics',
    productType: { en: 'Mug', de: 'Becher' },
    title: { en: 'Arc Stoneware Mug', de: 'Arc Steinzeugbecher' },
    description: {
      en: 'A 300 ml mug with a wide, low handle that fits two fingers. The unglazed foot shows the clay underneath.',
      de: 'Ein 300-ml-Becher mit breitem, tiefem Henkel für zwei Finger. Der unglasierte Fuß zeigt den Ton darunter.',
    },
    details: {
      en: ['300 ml', 'Dishwasher and microwave safe', 'Made in Portugal'],
      de: ['300 ml', 'Spülmaschinen- und mikrowellengeeignet', 'Hergestellt in Portugal'],
    },
    options: [
      colour([
        ['chalk', 'Chalk', 'Kreide'],
        ['ash', 'Ash', 'Asche'],
        ['moss', 'Moss', 'Moos'],
      ]),
    ],
    variants: [
      {
        id: 'arc-mug-chalk',
        sku: 'VL-MUG-CHK',
        options: { Colour: 'chalk' },
        price: price('28.00', '24.00', '30.00'),
        available: true,
      },
      {
        id: 'arc-mug-ash',
        sku: 'VL-MUG-ASH',
        options: { Colour: 'ash' },
        price: price('28.00', '24.00', '30.00'),
        available: true,
      },
      {
        id: 'arc-mug-moss',
        sku: 'VL-MUG-MOS',
        options: { Colour: 'moss' },
        price: price('28.00', '24.00', '30.00'),
        available: false,
      },
    ],
    images: ['arc-stoneware-mug-1.webp', 'arc-stoneware-mug-2.webp'],
    imageAlt: { en: 'Arc stoneware mug in a pale glaze', de: 'Arc Steinzeugbecher mit heller Glasur' },
    tags: ['bestseller'],
    createdAt: '2026-03-01T09:00:00Z',
    updatedAt: '2026-11-02T09:00:00Z',
    featuredRank: 1,
  },
  {
    handle: 'tide-serving-bowl',
    collection: 'ceramics',
    productType: { en: 'Bowl', de: 'Schale' },
    title: { en: 'Tide Serving Bowl', de: 'Tide Servierschale' },
    description: {
      en: 'A shallow bowl for salads and shared plates, with a glaze that pools darker at the rim.',
      de: 'Eine flache Schale für Salate und geteilte Gerichte, die Glasur sammelt sich dunkler am Rand.',
    },
    details: { en: ['Ø 24 cm or Ø 30 cm', 'Dishwasher safe'], de: ['Ø 24 cm oder Ø 30 cm', 'Spülmaschinengeeignet'] },
    options: [
      {
        name: { en: 'Size', de: 'Größe' },
        values: [
          { value: 'medium', label: { en: 'Medium · 24 cm', de: 'Mittel · 24 cm' } },
          { value: 'large', label: { en: 'Large · 30 cm', de: 'Groß · 30 cm' } },
        ],
      },
    ],
    variants: [
      {
        id: 'tide-bowl-m',
        sku: 'VL-BWL-M',
        options: { Size: 'medium' },
        price: price('64.00', '56.00', '68.00'),
        available: true,
      },
      {
        id: 'tide-bowl-l',
        sku: 'VL-BWL-L',
        options: { Size: 'large' },
        price: price('86.00', '75.00', '92.00'),
        available: true,
      },
    ],
    images: ['tide-serving-bowl-1.webp'],
    imageAlt: { en: 'Wide shallow serving bowl', de: 'Breite, flache Servierschale' },
    tags: [],
    createdAt: '2026-05-12T09:00:00Z',
    updatedAt: '2026-10-30T09:00:00Z',
    featuredRank: 4,
  },
  {
    handle: 'kiln-dinner-plates',
    collection: 'ceramics',
    productType: { en: 'Plates', de: 'Teller' },
    title: { en: 'Kiln Dinner Plates, Set of 2', de: 'Kiln Speiseteller, 2er-Set' },
    description: {
      en: 'Everyday 27 cm plates with a matte interior that does not show cutlery marks.',
      de: 'Alltagsteller mit 27 cm und matter Innenfläche, auf der Besteck keine Spuren hinterlässt.',
    },
    details: { en: ['Ø 27 cm', 'Set of 2'], de: ['Ø 27 cm', '2 Stück'] },
    options: [],
    variants: [
      { id: 'kiln-plates', sku: 'VL-PLT-2', options: {}, price: price('54.00', '47.00', '58.00'), available: true },
    ],
    images: ['kiln-dinner-plates-1.webp'],
    imageAlt: { en: 'Two stacked dinner plates', de: 'Zwei gestapelte Speiseteller' },
    tags: [],
    createdAt: '2026-02-03T09:00:00Z',
    updatedAt: '2026-09-14T09:00:00Z',
    featuredRank: 7,
  },
  {
    handle: 'still-pour-over-carafe',
    collection: 'ceramics',
    productType: { en: 'Carafe', de: 'Karaffe' },
    title: { en: 'Still Pour-Over Carafe', de: 'Still Pour-Over-Karaffe' },
    description: {
      en: 'A one-litre carafe with a ceramic dripper that sits flush on top.',
      de: 'Eine Ein-Liter-Karaffe mit Keramikfilter, der bündig aufliegt.',
    },
    details: { en: ['1 l', 'Fits size 02 filters'], de: ['1 l', 'Für Filtergröße 02'] },
    options: [],
    variants: [
      { id: 'still-carafe', sku: 'VL-CRF-1', options: {}, price: price('72.00', '63.00', '78.00'), available: true },
    ],
    images: ['still-pour-over-carafe-1.webp'],
    imageAlt: { en: 'Ceramic pour-over carafe with dripper', de: 'Keramik-Karaffe mit Filteraufsatz' },
    tags: ['new'],
    createdAt: '2026-11-15T09:00:00Z',
    updatedAt: '2026-11-15T09:00:00Z',
    featuredRank: 2,
  },
  {
    handle: 'washed-linen-duvet-cover',
    collection: 'linen',
    productType: { en: 'Bedding', de: 'Bettwäsche' },
    title: { en: 'Washed Linen Duvet Cover', de: 'Bettbezug aus gewaschenem Leinen' },
    description: {
      en: 'Heavyweight 185 gsm linen with hidden button closure. Gets softer with every wash.',
      de: 'Schweres Leinen mit 185 g/m² und verdeckter Knopfleiste. Wird mit jeder Wäsche weicher.',
    },
    details: {
      en: ['100% European flax', 'Machine wash at 40 °C'],
      de: ['100 % europäischer Flachs', 'Maschinenwäsche bei 40 °C'],
    },
    options: [
      {
        name: { en: 'Size', de: 'Größe' },
        values: [
          { value: '135x200', label: { en: '135 × 200 cm', de: '135 × 200 cm' } },
          { value: '155x220', label: { en: '155 × 220 cm', de: '155 × 220 cm' } },
        ],
      },
      colour([
        ['oat', 'Oat', 'Hafer'],
        ['slate', 'Slate', 'Schiefer'],
      ]),
    ],
    variants: [
      {
        id: 'duvet-135-oat',
        sku: 'VL-DUV-135-OAT',
        options: { Size: '135x200', Colour: 'oat' },
        price: price('149.00', '129.00', '159.00'),
        available: true,
      },
      {
        id: 'duvet-135-slate',
        sku: 'VL-DUV-135-SLT',
        options: { Size: '135x200', Colour: 'slate' },
        price: price('149.00', '129.00', '159.00'),
        available: true,
      },
      {
        id: 'duvet-155-oat',
        sku: 'VL-DUV-155-OAT',
        options: { Size: '155x220', Colour: 'oat' },
        price: price('179.00', '155.00', '192.00'),
        available: true,
      },
      {
        id: 'duvet-155-slate',
        sku: 'VL-DUV-155-SLT',
        options: { Size: '155x220', Colour: 'slate' },
        price: price('179.00', '155.00', '192.00'),
        available: false,
      },
    ],
    images: ['washed-linen-duvet-cover-1.webp', 'washed-linen-duvet-cover-2.webp'],
    imageAlt: { en: 'Folded linen duvet cover', de: 'Gefalteter Leinenbettbezug' },
    tags: ['bestseller'],
    createdAt: '2026-01-20T09:00:00Z',
    updatedAt: '2026-10-18T09:00:00Z',
    featuredRank: 3,
  },
  {
    handle: 'linen-napkins',
    collection: 'linen',
    productType: { en: 'Table linen', de: 'Tischwäsche' },
    title: { en: 'Linen Napkins, Set of 4', de: 'Leinenservietten, 4er-Set' },
    description: {
      en: 'Generous 45 cm napkins with mitred corners.',
      de: 'Großzügige 45-cm-Servietten mit Briefecken.',
    },
    details: { en: ['45 × 45 cm', 'Set of 4'], de: ['45 × 45 cm', '4 Stück'] },
    options: [
      colour([
        ['oat', 'Oat', 'Hafer'],
        ['clay', 'Clay', 'Ton'],
      ]),
    ],
    variants: [
      {
        id: 'napkins-oat',
        sku: 'VL-NAP-OAT',
        options: { Colour: 'oat' },
        price: price('36.00', '31.00', '39.00'),
        available: true,
      },
      {
        id: 'napkins-clay',
        sku: 'VL-NAP-CLY',
        options: { Colour: 'clay' },
        price: price('36.00', '31.00', '39.00'),
        available: true,
      },
    ],
    images: ['linen-napkins-1.webp'],
    imageAlt: { en: 'Four folded linen napkins', de: 'Vier gefaltete Leinenservietten' },
    tags: [],
    createdAt: '2026-04-08T09:00:00Z',
    updatedAt: '2026-08-21T09:00:00Z',
    featuredRank: 8,
  },
  {
    handle: 'waffle-bath-towel',
    collection: 'linen',
    productType: { en: 'Towel', de: 'Handtuch' },
    title: { en: 'Waffle Bath Towel', de: 'Waffelpiqué-Badetuch' },
    description: {
      en: 'Linen-cotton waffle weave that dries quickly and stays light in a suitcase.',
      de: 'Waffelstruktur aus Leinen und Baumwolle, trocknet schnell und bleibt leicht im Koffer.',
    },
    details: { en: ['70 × 140 cm', '55% linen, 45% cotton'], de: ['70 × 140 cm', '55 % Leinen, 45 % Baumwolle'] },
    options: [],
    variants: [
      {
        id: 'waffle-towel',
        sku: 'VL-TWL-1',
        options: {},
        price: price('45.00', '39.00', '48.00'),
        compareAt: price('55.00', '48.00', '59.00'),
        available: true,
      },
    ],
    images: ['waffle-bath-towel-1.webp'],
    imageAlt: { en: 'Rolled waffle-weave bath towel', de: 'Gerolltes Badetuch in Waffelstruktur' },
    tags: ['sale'],
    createdAt: '2026-06-02T09:00:00Z',
    updatedAt: '2026-11-25T09:00:00Z',
    featuredRank: 6,
  },
  {
    handle: 'cedar-smoke-candle',
    collection: 'home-fragrance',
    productType: { en: 'Candle', de: 'Kerze' },
    title: { en: 'Cedar & Smoke Candle', de: 'Kerze Zeder & Rauch' },
    description: {
      en: 'Rapeseed wax in a reusable stoneware vessel. Cedarwood, birch tar and a little vetiver.',
      de: 'Rapswachs in einem wiederverwendbaren Steinzeuggefäß. Zedernholz, Birkenteer und etwas Vetiver.',
    },
    details: { en: ['220 g', 'About 45 hours'], de: ['220 g', 'Etwa 45 Stunden Brenndauer'] },
    options: [],
    variants: [
      { id: 'cedar-candle', sku: 'VL-CND-CDR', options: {}, price: price('42.00', '36.00', '45.00'), available: true },
    ],
    images: ['cedar-smoke-candle-1.webp'],
    imageAlt: { en: 'Candle in a dark stoneware vessel', de: 'Kerze in einem dunklen Steinzeuggefäß' },
    tags: ['bestseller'],
    createdAt: '2026-09-10T09:00:00Z',
    updatedAt: '2026-11-20T09:00:00Z',
    featuredRank: 5,
  },
  {
    handle: 'fig-leaf-room-spray',
    collection: 'home-fragrance',
    productType: { en: 'Room spray', de: 'Raumspray' },
    title: { en: 'Fig Leaf Room Spray', de: 'Raumspray Feigenblatt' },
    description: {
      en: 'Green fig, cassis and a dry woody base. 100 ml glass bottle.',
      de: 'Grüne Feige, Cassis und eine trockene Holznote. 100-ml-Glasflasche.',
    },
    details: { en: ['100 ml'], de: ['100 ml'] },
    options: [],
    variants: [
      { id: 'fig-spray', sku: 'VL-SPR-FIG', options: {}, price: price('32.00', '28.00', '34.00'), available: true },
    ],
    images: ['fig-leaf-room-spray-1.webp'],
    imageAlt: { en: 'Glass room spray bottle', de: 'Raumspray in Glasflasche' },
    tags: [],
    createdAt: '2026-07-19T09:00:00Z',
    updatedAt: '2026-10-01T09:00:00Z',
    featuredRank: 9,
  },
  {
    handle: 'ceramic-reed-diffuser',
    collection: 'home-fragrance',
    productType: { en: 'Diffuser', de: 'Diffusor' },
    title: { en: 'Ceramic Reed Diffuser', de: 'Keramik-Raumduft mit Stäbchen' },
    description: {
      en: 'Unglazed vessel, eight rattan reeds and 200 ml of our Cedar & Smoke blend.',
      de: 'Unglasiertes Gefäß, acht Rattanstäbchen und 200 ml unserer Mischung Zeder & Rauch.',
    },
    details: { en: ['200 ml', 'About 3 months'], de: ['200 ml', 'Etwa 3 Monate'] },
    options: [],
    variants: [
      { id: 'reed-diffuser', sku: 'VL-DIF-1', options: {}, price: price('58.00', '50.00', '62.00'), available: false },
    ],
    images: ['ceramic-reed-diffuser-1.webp'],
    imageAlt: { en: 'Ceramic diffuser with rattan reeds', de: 'Keramikgefäß mit Rattanstäbchen' },
    tags: [],
    createdAt: '2026-08-05T09:00:00Z',
    updatedAt: '2026-11-01T09:00:00Z',
    featuredRank: 10,
  },
];
