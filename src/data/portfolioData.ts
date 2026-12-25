export interface ServiceItem {
  id: string;
  number: string;
  name: string;
  price: number;
  durationMinutes: number;
  description: string;
}

export interface BarberProfile {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  serviceIds?: string[];
}

export interface StyleLookItem {
  id?: string;
  source?: 'local' | 'saas';
  number: string;
  category: 'Signature' | 'Ritual' | 'Grooming';
  name: string;
  serviceId: string;
  summary: string;
  durationLabel: string;
  col1Images: [string, string];
  col2Image: string;
}

export const HERO_PORTRAIT_URL =
  '/src/assets/images/barber_hero_portrait_1796809474100.jpg';

const IMG_SKIN_FADE = '/src/assets/images/barber_skin_fade_1796809474030.jpg';
const IMG_HOT_SHAVE = '/src/assets/images/barber_hot_shave_1796809474964.jpg';
const IMG_BEARD_SCULPT = '/src/assets/images/barber_beard_sculpt_1796809475079.jpg';
const IMG_TOOLS_KIT = '/src/assets/images/barber_tools_kit_1796809474684.jpg';
const IMG_CHAIR_INTERIOR = '/src/assets/images/barber_chair_interior_1796809475819.jpg';
const IMG_POMPADOUR_CUT = '/src/assets/images/barber_pompadour_cut_1796810100502.jpg';
const IMG_BUZZ_LINEUP = '/src/assets/images/barber_buzz_lineup_1796810100618.jpg';
const IMG_SCISSOR_CROP = '/src/assets/images/barber_scissor_crop_1796810101344.jpg';
const IMG_SLICK_BACK = '/src/assets/images/barber_slick_back_1796810101504.jpg';
const IMG_SCALP_RITUAL = '/src/assets/images/barber_scalp_ritual_1796810101912.jpg';

export const MARQUEE_ROW_1_IMAGES: { src: string; alt: string }[] = [
  { src: IMG_SKIN_FADE, alt: 'Precision skin fade in progress' },
  { src: IMG_POMPADOUR_CUT, alt: 'Modern textured pompadour fade' },
  { src: IMG_TOOLS_KIT, alt: 'Japanese shears and matte clippers' },
  { src: IMG_HOT_SHAVE, alt: 'Classic hot towel straight-razor shave' },
  { src: IMG_BUZZ_LINEUP, alt: 'Razor-sharp buzz cut hairline' },
  { src: IMG_CHAIR_INTERIOR, alt: 'Obsidian barbershop interior chairs' },
  { src: IMG_BEARD_SCULPT, alt: 'Detailed razor beard sculpting' },
  { src: IMG_SCISSOR_CROP, alt: 'Master barber scissor crop work' },
  { src: HERO_PORTRAIT_URL, alt: 'Master barber portrait' },
  { src: IMG_SLICK_BACK, alt: 'Tailored gentleman slick-back taper' },
  { src: IMG_SCALP_RITUAL, alt: 'Steam towel charcoal facial ritual' },
];

export const MARQUEE_ROW_2_IMAGES: { src: string; alt: string }[] = [
  { src: IMG_SCALP_RITUAL, alt: 'Warm eucalyptus steam towel therapy' },
  { src: IMG_CHAIR_INTERIOR, alt: 'Luxury grooming stations' },
  { src: IMG_BEARD_SCULPT, alt: 'Sculpted beard and fade' },
  { src: IMG_SLICK_BACK, alt: 'Classic gentleman taper cut' },
  { src: IMG_TOOLS_KIT, alt: 'Straight razor and shave brush' },
  { src: IMG_SCISSOR_CROP, alt: 'Hand-textured French crop haircut' },
  { src: IMG_BUZZ_LINEUP, alt: 'Geometric hairline lineup' },
  { src: IMG_SKIN_FADE, alt: 'Zero-gap clipper detailing' },
  { src: IMG_POMPADOUR_CUT, alt: 'Textured pompadour volume styling' },
  { src: IMG_HOT_SHAVE, alt: 'Traditional straight razor shave' },
];

export const ABOUT_TEXT =
  "With over ten years behind the chair, we combine classic straight-razor tradition with sharp modern fades and beard tailoring. Every cut is built around your structure and style. Book your chair online in seconds and step out at your sharpest!";

export const SERVICES: ServiceItem[] = [
  {
    id: 'signature-haircut',
    number: '01',
    name: 'Signature Haircut',
    price: 35,
    durationMinutes: 45,
    description:
      'Precision scissor and clipper cut tailored to your head shape, finished with a hot towel neck shave and matte styling.',
  },
  {
    id: 'skin-fade',
    number: '02',
    name: 'Skin Fade & Lineup',
    price: 40,
    durationMinutes: 45,
    description:
      'Seamless zero-to-texture gradient fade with razor-crisp temple and hairline detailing for an effortless, clean silhouette.',
  },
  {
    id: 'beard-sculpt',
    number: '03',
    name: 'Beard Sculpt & Trim',
    price: 25,
    durationMinutes: 30,
    description:
      'Structured beard shaping, symmetrical cheek and neck razor lineup, warm steam compress, and cedarwood conditioning oil.',
  },
  {
    id: 'hot-towel-shave',
    number: '04',
    name: 'Hot Towel Shave',
    price: 35,
    durationMinutes: 40,
    description:
      'Traditional straight-razor shave layered with eucalyptus steam towels, rich badger-brushed lather, and cooling tonic.',
  },
  {
    id: 'full-grooming',
    number: '05',
    name: 'Full Grooming Package',
    price: 65,
    durationMinutes: 75,
    description:
      'Complete executive session combining our signature haircut, beard sculpt, hot towel ritual, and invigorating scalp massage.',
  },
  {
    id: 'scissor-crop',
    number: '06',
    name: 'Scissor Textured Crop',
    price: 42,
    durationMinutes: 45,
    description:
      'All-shear directional layering for natural crown movement, paired with a clean low taper and sea-salt matte finish.',
  },
  {
    id: 'pompadour-taper',
    number: '07',
    name: 'Classic Pompadour & Taper',
    price: 45,
    durationMinutes: 50,
    description:
      'Structured front volume blow-dried and sculpted over a balanced mid taper fade with subtle pomade hold and crisp neckline.',
  },
  {
    id: 'buzz-lineup',
    number: '08',
    name: 'Buzz Cut & Razor Lineup',
    price: 28,
    durationMinutes: 30,
    description:
      'Uniform precision guard work paired with a clean temple taper, foil finish, and architectural straight-razor hairline detailing.',
  },
  {
    id: 'steam-facial',
    number: '09',
    name: 'Black Mask & Steam Facial',
    price: 32,
    durationMinutes: 35,
    description:
      'Detoxifying activated-charcoal peel-off mask, essential oil steam infusion, gentle exfoliation, and hydrating cold-towel close.',
  },
  {
    id: 'slick-back-beard',
    number: '10',
    name: 'Executive Slick-Back & Beard',
    price: 55,
    durationMinutes: 60,
    description:
      'Sharp gentleman slick-back taper combined with custom beard tapering, hot-towel straight-razor cheek lines, and tonic finish.',
  },
];

export const BARBERS: BarberProfile[] = [
  {
    id: 'jack',
    name: 'Jack Vance',
    specialty: 'Master Barber & Scissor Cuts',
    experience: '10 yrs',
  },
  {
    id: 'mateo',
    name: 'Mateo Silva',
    specialty: 'Skin Fades & Lineups',
    experience: '7 yrs',
  },
  {
    id: 'omar',
    name: 'Omar Khalid',
    specialty: 'Beard Sculpt & Hot Shaves',
    experience: '8 yrs',
  },
];

// Local fallback only (used when the SaaS API is not configured). Quarter-hour
// grid from 09:00 to 18:45 so 15-minute services fit exactly.
export const TIME_SLOTS: string[] = Array.from({ length: 40 }, (_, index) => {
  const total = 9 * 60 + index * 15;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${suffix}`;
});

export const STYLE_LOOKS: StyleLookItem[] = [
  {
    number: '01',
    category: 'Signature',
    name: 'Executive Skin Fade',
    serviceId: 'skin-fade',
    summary:
      'High-contrast zero skin fade blended smoothly into textured crown length, paired with razor-sharp perimeter detailing.',
    durationLabel: '45 min · $40',
    col1Images: [IMG_SKIN_FADE, IMG_TOOLS_KIT],
    col2Image: HERO_PORTRAIT_URL,
  },
  {
    number: '02',
    category: 'Ritual',
    name: 'Hot Towel & Razor',
    serviceId: 'hot-towel-shave',
    summary:
      'Slow-paced straight-razor shave ritual with triple-steamed eucalyptus towels, sandalwood lather, and chilled stone finish.',
    durationLabel: '40 min · $35',
    col1Images: [IMG_HOT_SHAVE, IMG_CHAIR_INTERIOR],
    col2Image: IMG_TOOLS_KIT,
  },
  {
    number: '03',
    category: 'Grooming',
    name: 'Royal Beard Sculpt',
    serviceId: 'beard-sculpt',
    summary:
      'Architectural beard tapering, straight-razor cheek framing, and hydrating botanical balm for clean definition.',
    durationLabel: '30 min · $25',
    col1Images: [IMG_BEARD_SCULPT, IMG_SKIN_FADE],
    col2Image: IMG_HOT_SHAVE,
  },
  {
    number: '04',
    category: 'Signature',
    name: 'Modern Pompadour Taper',
    serviceId: 'pompadour-taper',
    summary:
      'Textured height up front balanced by a seamless mid-drop taper and defined temple corners for effortless presence.',
    durationLabel: '50 min · $45',
    col1Images: [IMG_TOOLS_KIT, IMG_SLICK_BACK],
    col2Image: IMG_POMPADOUR_CUT,
  },
  {
    number: '05',
    category: 'Signature',
    name: 'Precision Buzz & Edge-Up',
    serviceId: 'buzz-lineup',
    summary:
      'Ultra-clean clipper uniformity anchored by a crisp temple skin taper and geometry-checked razor forehead lineup.',
    durationLabel: '30 min · $28',
    col1Images: [IMG_SKIN_FADE, IMG_BEARD_SCULPT],
    col2Image: IMG_BUZZ_LINEUP,
  },
  {
    number: '06',
    category: 'Signature',
    name: 'French Textured Crop',
    serviceId: 'scissor-crop',
    summary:
      'Hand-point-cut fringe texture paired with subtle weight removal and a soft low taper for natural everyday movement.',
    durationLabel: '45 min · $42',
    col1Images: [IMG_TOOLS_KIT, IMG_CHAIR_INTERIOR],
    col2Image: IMG_SCISSOR_CROP,
  },
  {
    number: '07',
    category: 'Signature',
    name: 'Tailored Slick-Back',
    serviceId: 'slick-back-beard',
    summary:
      'Classic swept-back silhouette with graduated side tapering and neatly groomed stubble for an understated editorial finish.',
    durationLabel: '60 min · $55',
    col1Images: [IMG_POMPADOUR_CUT, IMG_BEARD_SCULPT],
    col2Image: IMG_SLICK_BACK,
  },
  {
    number: '08',
    category: 'Ritual',
    name: 'Charcoal Steam Ritual',
    serviceId: 'steam-facial',
    summary:
      'Reclined eucalyptus steam therapy paired with a detoxifying black-charcoal mask, facial pressure massage, and cold compress.',
    durationLabel: '35 min · $32',
    col1Images: [IMG_HOT_SHAVE, IMG_CHAIR_INTERIOR],
    col2Image: IMG_SCALP_RITUAL,
  },
  {
    number: '09',
    category: 'Signature',
    name: 'Master Scissor Cut',
    serviceId: 'signature-haircut',
    summary:
      'Balanced scissor-over-comb silhouette crafted around cowlicks and natural growth patterns, closed with a warm towel neck shave.',
    durationLabel: '45 min · $35',
    col1Images: [IMG_SCISSOR_CROP, IMG_TOOLS_KIT],
    col2Image: IMG_SKIN_FADE,
  },
  {
    number: '10',
    category: 'Grooming',
    name: 'Obsidian Full Grooming',
    serviceId: 'full-grooming',
    summary:
      'Our flagship top-to-finish experience uniting a bespoke haircut, precision beard sculpt, aromatic steam towels, and scalp reset.',
    durationLabel: '75 min · $65',
    col1Images: [IMG_SCALP_RITUAL, IMG_BEARD_SCULPT],
    col2Image: IMG_CHAIR_INTERIOR,
  },
];
