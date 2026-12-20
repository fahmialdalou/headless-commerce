import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const OUT = join(process.cwd(), 'public/images/products');
const W = 1200;
const H = 1500;

const palette = {
  paper: '#efe9e1',
  sand: '#e4d9ca',
  stone: '#cfc6ba',
  chalk: '#f4f1ea',
  ash: '#8d8a85',
  moss: '#7d8466',
  oat: '#d9ccb4',
  slate: '#5f6670',
  clay: '#b9876a',
  ink: '#2f2b27',
  amber: '#c99a52',
  glass: '#c9d2cf',
};

const shadow = (cx: number, cy: number, rx: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="0.10"/>`;

const shapes: Record<string, (tone: string) => string> = {
  mug: (tone) => `${shadow(600, 1060, 260)}
    <path d="M790 640 q170 0 170 150 q0 150 -170 150" fill="none" stroke="${tone}" stroke-width="56"/>
    <rect x="390" y="560" width="420" height="500" rx="46" fill="${tone}"/>
    <rect x="390" y="1000" width="420" height="60" rx="20" fill="${palette.sand}"/>`,
  bowl: (tone) => `${shadow(600, 1010, 380)}
    <path d="M220 700 h760 q-40 300 -380 310 q-340 -10 -380 -310 z" fill="${tone}"/>
    <ellipse cx="600" cy="700" rx="380" ry="60" fill="${palette.chalk}" opacity="0.65"/>`,
  plates: (tone) => `${shadow(600, 1000, 420)}
    <ellipse cx="600" cy="930" rx="420" ry="90" fill="${tone}"/>
    <ellipse cx="600" cy="880" rx="420" ry="90" fill="${palette.chalk}"/>
    <ellipse cx="600" cy="880" rx="300" ry="62" fill="${tone}" opacity="0.35"/>`,
  carafe: (tone) => `${shadow(600, 1080, 240)}
    <path d="M520 420 h160 v160 l150 330 q20 150 -130 160 h-200 q-150 -10 -130 -160 l150 -330 z" fill="${palette.glass}" opacity="0.9"/>
    <path d="M410 870 h380 l30 60 q20 140 -130 140 h-180 q-150 0 -130 -140 z" fill="${tone}" opacity="0.75"/>
    <rect x="500" y="580" width="200" height="40" fill="${palette.oat}"/>`,
  duvet: (tone) => `<rect x="160" y="560" width="880" height="520" rx="30" fill="${tone}"/>
    <path d="M160 700 q440 -80 880 0" fill="none" stroke="${palette.ink}" stroke-width="6" opacity="0.12"/>
    <path d="M160 860 q440 -60 880 20" fill="none" stroke="${palette.ink}" stroke-width="6" opacity="0.10"/>
    <rect x="260" y="470" width="300" height="160" rx="40" fill="${palette.chalk}"/>
    <rect x="640" y="470" width="300" height="160" rx="40" fill="${palette.chalk}"/>`,
  napkins: (tone) => `${shadow(600, 1010, 360)}
    <rect x="300" y="620" width="600" height="380" rx="12" fill="${tone}" transform="rotate(-4 600 810)"/>
    <rect x="330" y="580" width="560" height="360" rx="12" fill="${tone}" opacity="0.8" transform="rotate(3 600 760)"/>
    <path d="M360 640 h480" stroke="${palette.ink}" stroke-width="4" opacity="0.15"/>`,
  towel: (tone) => `<rect x="320" y="380" width="560" height="760" rx="10" fill="${tone}"/>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M320 ${430 + i * 56} h560" stroke="${palette.ink}" stroke-width="3" opacity="0.10"/>`).join('')}
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${370 + i * 58} 380 v760" stroke="${palette.ink}" stroke-width="3" opacity="0.10"/>`).join('')}
    <rect x="280" y="340" width="640" height="60" rx="30" fill="${palette.ink}" opacity="0.75"/>`,
  candle: (tone) => `${shadow(600, 1070, 230)}
    <rect x="400" y="620" width="400" height="450" rx="30" fill="${tone}"/>
    <rect x="400" y="760" width="400" height="160" fill="${palette.chalk}"/>
    <rect x="596" y="560" width="8" height="70" fill="${palette.ink}"/>
    <path d="M600 470 q40 60 0 100 q-40 -40 0 -100 z" fill="${palette.amber}"/>`,
  spray: (tone) => `${shadow(600, 1080, 190)}
    <rect x="460" y="620" width="280" height="460" rx="40" fill="${tone}"/>
    <rect x="540" y="520" width="120" height="110" rx="10" fill="${palette.ink}"/>
    <rect x="580" y="470" width="90" height="60" rx="8" fill="${palette.ink}"/>
    <rect x="460" y="800" width="280" height="140" fill="${palette.chalk}" opacity="0.9"/>`,
  diffuser: (tone) => `${shadow(600, 1080, 220)}
    ${[-70, -40, -10, 25, 60].map((a) => `<path d="M600 760 l${Math.round(Math.sin((a * Math.PI) / 180) * 520)} ${-Math.round(Math.cos((a * Math.PI) / 180) * 520)}" stroke="${palette.ink}" stroke-width="7" opacity="0.8"/>`).join('')}
    <path d="M480 760 h240 q60 120 40 320 h-320 q-20 -200 40 -320 z" fill="${tone}"/>`,
};

const products: Array<{ file: string; shape: keyof typeof shapes; tone: string; bg: string }> = [
  { file: 'arc-stoneware-mug-1', shape: 'mug', tone: palette.chalk, bg: palette.sand },
  { file: 'arc-stoneware-mug-2', shape: 'mug', tone: palette.moss, bg: palette.paper },
  { file: 'tide-serving-bowl-1', shape: 'bowl', tone: palette.clay, bg: palette.paper },
  { file: 'kiln-dinner-plates-1', shape: 'plates', tone: palette.ash, bg: palette.sand },
  { file: 'still-pour-over-carafe-1', shape: 'carafe', tone: palette.amber, bg: palette.stone },
  { file: 'washed-linen-duvet-cover-1', shape: 'duvet', tone: palette.oat, bg: palette.paper },
  { file: 'washed-linen-duvet-cover-2', shape: 'duvet', tone: palette.slate, bg: palette.sand },
  { file: 'linen-napkins-1', shape: 'napkins', tone: palette.clay, bg: palette.paper },
  { file: 'waffle-bath-towel-1', shape: 'towel', tone: palette.oat, bg: palette.stone },
  { file: 'cedar-smoke-candle-1', shape: 'candle', tone: palette.slate, bg: palette.sand },
  { file: 'fig-leaf-room-spray-1', shape: 'spray', tone: palette.moss, bg: palette.paper },
  { file: 'ceramic-reed-diffuser-1', shape: 'diffuser', tone: palette.chalk, bg: palette.stone },
  { file: 'collection-ceramics', shape: 'bowl', tone: palette.ash, bg: palette.sand },
  { file: 'collection-linen', shape: 'napkins', tone: palette.oat, bg: palette.stone },
  { file: 'collection-home-fragrance', shape: 'candle', tone: palette.clay, bg: palette.paper },
  { file: 'hero', shape: 'carafe', tone: palette.moss, bg: palette.sand },
];

const svg = (shape: string, bg: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    <rect y="${H * 0.72}" width="${W}" height="${H * 0.28}" fill="#000" opacity="0.035"/>
    ${shape}
  </svg>`;

await mkdir(OUT, { recursive: true });
for (const product of products) {
  await sharp(Buffer.from(svg(shapes[product.shape]!(product.tone), product.bg)))
    .webp({ quality: 82 })
    .toFile(join(OUT, `${product.file}.webp`));
}
await sharp(Buffer.from(svg('', palette.sand)))
  .webp({ quality: 70 })
  .toFile(join(process.cwd(), 'public/images/placeholder.webp'));
console.log(`Wrote ${String(products.length + 1)} images`);
