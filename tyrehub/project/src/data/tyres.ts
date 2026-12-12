export type TyreCategory = 'Passenger' | 'SUV & 4x4' | 'Performance' | 'Light Truck';
export type Terrain = 'All-Season' | 'Summer' | 'Winter' | 'All-Terrain';
export type TyreCondition = 'New' | 'Used';

export interface Tyre {
  id: string;
  name: string;
  brand: string;
  size: string;
  category: TyreCategory;
  terrain: Terrain;
  condition: TyreCondition;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  inStock: boolean;
  warrantyKm: number;
  fuelEfficiency: 'A' | 'B' | 'C' | 'D' | 'E';
  wetGrip: 'A' | 'B' | 'C' | 'D' | 'E';
  noiseDb: number;
  features: string[];
  description: string;
  treadDepthMm: number;
  loadIndex: number;
  speedRating: string;
  /** Remaining tread depth as a percentage — only meaningful for used tyres. */
  treadRemaining?: number;
  /** Optional product photo URLs. Falls back to tyre icon when absent. */
  imageUrls?: string[];
}

export const brands = [
  { name: 'Bridgestone', country: 'Japan', established: 1931 },
  { name: 'Michelin', country: 'France', established: 1889 },
  { name: 'Pirelli', country: 'Italy', established: 1872 },
  { name: 'Goodyear', country: 'USA', established: 1898 },
  { name: 'Continental', country: 'Germany', established: 1871 },
  { name: 'Dunlop', country: 'United Kingdom', established: 1889 },
  { name: 'Hankook', country: 'South Korea', established: 1941 },
  { name: 'Yokohama', country: 'Japan', established: 1917 },
];

export const tyres: Tyre[] = [
  {
    id: 'bridgestone-turanza-serenity',
    name: 'Turanza Serenity Plus',
    brand: 'Bridgestone',
    size: '225/45 R17 94V',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'New',
    price: 189,
    originalPrice: 229,
    rating: 4.7,
    reviews: 412,
    inStock: true,
    warrantyKm: 60000,
    fuelEfficiency: 'B',
    wetGrip: 'A',
    noiseDb: 68,
    features: ['NanoPro-Tech compound', 'Quiet ride acoustic design', 'Reduced rolling resistance'],
    description:
      'Engineered for Australian sedans, the Turanza Serenity Plus delivers a whisper-quiet ride with confident wet-weather braking. Ideal for daily commuters who value comfort without compromising safety.',
    treadDepthMm: 8.0,
    loadIndex: 94,
    speedRating: 'V',
  },
  {
    id: 'michelin-primacy-4',
    name: 'Primacy 4',
    brand: 'Michelin',
    size: '235/55 R18 100V',
    category: 'SUV & 4x4',
    terrain: 'All-Season',
    condition: 'New',
    price: 269,
    rating: 4.8,
    reviews: 638,
    inStock: true,
    warrantyKm: 70000,
    fuelEfficiency: 'B',
    wetGrip: 'A',
    noiseDb: 67,
    features: ['EverGrip technology', '20% more tread life', 'Superior wet braking'],
    description:
      'The Michelin Primacy 4 offers long-lasting performance for SUVs, with EverGrip technology maintaining grip as the tyre wears. A premium choice for family safety on long road trips.',
    treadDepthMm: 8.5,
    loadIndex: 100,
    speedRating: 'V',
  },
  {
    id: 'pirelli-p-zero',
    name: 'P Zero Corsa',
    brand: 'Pirelli',
    size: '245/35 R20 95Y',
    category: 'Performance',
    terrain: 'Summer',
    condition: 'New',
    price: 389,
    originalPrice: 449,
    rating: 4.9,
    reviews: 274,
    inStock: true,
    warrantyKm: 40000,
    fuelEfficiency: 'C',
    wetGrip: 'A',
    noiseDb: 72,
    features: ['Motorsport-derived compound', 'High-speed stability', 'Precision cornering'],
    description:
      'Track-bred performance for the road. The P Zero Corsa combines a motorsport compound with an asymmetric tread for razor-sharp steering response and unshakeable high-speed control.',
    treadDepthMm: 7.5,
    loadIndex: 95,
    speedRating: 'Y',
  },
  {
    id: 'goodyear-wrangler-duratrac',
    name: 'Wrangler Duratrac',
    brand: 'Goodyear',
    size: '265/65 R17 117S',
    category: 'SUV & 4x4',
    terrain: 'All-Terrain',
    condition: 'New',
    price: 329,
    rating: 4.6,
    reviews: 521,
    inStock: true,
    warrantyKm: 80000,
    fuelEfficiency: 'E',
    wetGrip: 'C',
    noiseDb: 74,
    features: ['TractiveGroove technology', 'Self-cleaning tread', 'Severe snow rated'],
    description:
      'Built for the outback. The Wrangler Duratrac handles gravel, mud and bitumen with equal confidence, making it the go-to all-terrain tyre for Australian 4x4 adventurers.',
    treadDepthMm: 13.0,
    loadIndex: 117,
    speedRating: 'S',
  },
  {
    id: 'continental-contisportcontact',
    name: 'ContiSportContact 6',
    brand: 'Continental',
    size: '225/40 R18 92Y',
    category: 'Performance',
    terrain: 'Summer',
    condition: 'New',
    price: 299,
    rating: 4.7,
    reviews: 189,
    inStock: true,
    warrantyKm: 50000,
    fuelEfficiency: 'C',
    wetGrip: 'A',
    noiseDb: 71,
    features: ['Black Chili compound', 'Shortened braking distance', 'Dynamic cornering grip'],
    description:
      "The ContiSportContact 6 blends precision and power, using Continental's Black Chili compound for maximum grip in both dry and wet conditions on performance vehicles.",
    treadDepthMm: 7.8,
    loadIndex: 92,
    speedRating: 'Y',
  },
  {
    id: 'dunlop-sp-sport-bluresponse',
    name: 'SP Sport BluResponse',
    brand: 'Dunlop',
    size: '205/55 R16 91H',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'New',
    price: 149,
    originalPrice: 179,
    rating: 4.4,
    reviews: 356,
    inStock: true,
    warrantyKm: 55000,
    fuelEfficiency: 'B',
    wetGrip: 'B',
    noiseDb: 69,
    features: ['Fuel-saving compound', 'Blade block tread', 'Reduced cabin noise'],
    description:
      'A fuel-efficient all-rounder for hatchbacks and small sedans. The BluResponse lowers rolling resistance while maintaining reliable grip for everyday Australian driving.',
    treadDepthMm: 7.6,
    loadIndex: 91,
    speedRating: 'H',
  },
  {
    id: 'hankook-ventus-s1-noble2',
    name: 'Ventus S1 Noble2 H452',
    brand: 'Hankook',
    size: '235/45 R18 98V',
    category: 'Performance',
    terrain: 'All-Season',
    condition: 'New',
    price: 199,
    rating: 4.5,
    reviews: 203,
    inStock: true,
    warrantyKm: 50000,
    fuelEfficiency: 'C',
    wetGrip: 'B',
    noiseDb: 70,
    features: ['High-grip silica compound', 'Optimised pitch sequence', 'Strong high-speed handling'],
    description:
      'The Ventus S1 Noble2 pairs a high-grip silica compound with an optimised tread pattern for balanced performance, comfort and value in the performance all-season class.',
    treadDepthMm: 7.7,
    loadIndex: 98,
    speedRating: 'V',
  },
  {
    id: 'yokohama-geolandar-a-t',
    name: 'Geolandar A/T G015',
    brand: 'Yokohama',
    size: '275/65 R18 116T',
    category: 'SUV & 4x4',
    terrain: 'All-Terrain',
    condition: 'New',
    price: 349,
    rating: 4.6,
    reviews: 167,
    inStock: false,
    warrantyKm: 80000,
    fuelEfficiency: 'D',
    wetGrip: 'C',
    noiseDb: 73,
    features: ['Earth-1 compound', 'Dual sidewall protectors', 'All-terrain versatility'],
    description:
      "The Geolandar A/T G015 is an all-terrain tyre built for durability, with Yokohama's Earth-1 compound and rugged sidewall protectors that shrug off outback hazards.",
    treadDepthMm: 12.5,
    loadIndex: 116,
    speedRating: 'T',
  },
  {
    id: 'bridgestone-dueler-a-t',
    name: 'Dueler A/T 001',
    brand: 'Bridgestone',
    size: '255/60 R18 112H',
    category: 'Light Truck',
    terrain: 'All-Terrain',
    condition: 'New',
    price: 289,
    rating: 4.5,
    reviews: 144,
    inStock: true,
    warrantyKm: 65000,
    fuelEfficiency: 'D',
    wetGrip: 'C',
    noiseDb: 72,
    features: ['Heavy-duty casing', 'Chip-resistant tread', 'Strong load capacity'],
    description:
      'Designed for light commercial vehicles working hard on and off the road. The Dueler A/T 001 offers a chip-resistant tread and reinforced casing for tough Australian conditions.',
    treadDepthMm: 11.0,
    loadIndex: 112,
    speedRating: 'H',
  },
  {
    id: 'michelin-pilot-sport-4s',
    name: 'Pilot Sport 4S',
    brand: 'Michelin',
    size: '275/35 R19 100Y',
    category: 'Performance',
    terrain: 'Summer',
    condition: 'New',
    price: 429,
    rating: 4.9,
    reviews: 488,
    inStock: true,
    warrantyKm: 45000,
    fuelEfficiency: 'C',
    wetGrip: 'A',
    noiseDb: 71,
    features: ['Bi-compound tread', 'Premium contact patch', 'Exceptional wet & dry grip'],
    description:
      'The benchmark ultra-high-performance tyre. The Pilot Sport 4S uses a bi-compound tread to deliver outstanding grip in both wet and dry conditions for sports cars and super sedans.',
    treadDepthMm: 7.4,
    loadIndex: 100,
    speedRating: 'Y',
  },
  {
    id: 'goodyear-efficientgrip-2',
    name: 'EfficientGrip Performance 2',
    brand: 'Goodyear',
    size: '215/50 R17 91W',
    category: 'Passenger',
    terrain: 'Summer',
    condition: 'New',
    price: 179,
    rating: 4.6,
    reviews: 297,
    inStock: true,
    warrantyKm: 75000,
    fuelEfficiency: 'A',
    wetGrip: 'B',
    noiseDb: 68,
    features: ['Fuel-saving design', 'Long-lasting tread', 'Quiet comfort'],
    description:
      'One of the longest-lasting tyres in its class. The EfficientGrip Performance 2 balances fuel economy, longevity and a refined ride for the discerning daily driver.',
    treadDepthMm: 8.2,
    loadIndex: 91,
    speedRating: 'W',
  },
  {
    id: 'continental-ecocontact6',
    name: 'EcoContact 6',
    brand: 'Continental',
    size: '195/65 R15 91H',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'New',
    price: 129,
    originalPrice: 159,
    rating: 4.3,
    reviews: 224,
    inStock: true,
    warrantyKm: 50000,
    fuelEfficiency: 'A',
    wetGrip: 'B',
    noiseDb: 69,
    features: ['Green Chili compound', 'Low rolling resistance', 'Lightweight construction'],
    description:
      "The EcoContact 6 is engineered for efficiency, using Continental's Green Chili compound to reduce fuel consumption while preserving grip for everyday motoring.",
    treadDepthMm: 7.6,
    loadIndex: 91,
    speedRating: 'H',
  },
  {
    id: 'used-bridgestone-turanza-225-45-r17',
    name: 'Turanza Serenity Plus (Used)',
    brand: 'Bridgestone',
    size: '225/45 R17 94V',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'Used',
    price: 79,
    originalPrice: 189,
    rating: 4.2,
    reviews: 38,
    inStock: true,
    warrantyKm: 0,
    fuelEfficiency: 'B',
    wetGrip: 'A',
    noiseDb: 68,
    treadRemaining: 65,
    features: ['65% tread remaining', 'No puncture repairs', 'Evenly worn', 'Roadworthy condition'],
    description:
      'A quality used Bridgestone Turanza with approximately 65% tread remaining. Inspected and roadworthy — a budget-friendly option for a spare set or second vehicle.',
    treadDepthMm: 5.2,
    loadIndex: 94,
    speedRating: 'V',
  },
  {
    id: 'used-michelin-primacy-235-55-r18',
    name: 'Primacy 4 (Used)',
    brand: 'Michelin',
    size: '235/55 R18 100V',
    category: 'SUV & 4x4',
    terrain: 'All-Season',
    condition: 'Used',
    price: 110,
    originalPrice: 269,
    rating: 4.3,
    reviews: 24,
    inStock: true,
    warrantyKm: 0,
    fuelEfficiency: 'B',
    wetGrip: 'A',
    noiseDb: 67,
    treadRemaining: 70,
    features: ['70% tread remaining', 'No sidewall damage', 'Even wear pattern', 'Roadworthy condition'],
    description:
      'A used Michelin Primacy 4 in great condition with around 70% tread left. Ideal for SUV owners wanting premium grip at a fraction of the new price.',
    treadDepthMm: 6.0,
    loadIndex: 100,
    speedRating: 'V',
  },
  {
    id: 'used-dunlop-bluresponse-205-55-r16',
    name: 'SP Sport BluResponse (Used)',
    brand: 'Dunlop',
    size: '205/55 R16 91H',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'Used',
    price: 49,
    originalPrice: 149,
    rating: 4.0,
    reviews: 52,
    inStock: true,
    warrantyKm: 0,
    fuelEfficiency: 'B',
    wetGrip: 'B',
    noiseDb: 69,
    treadRemaining: 50,
    features: ['50% tread remaining', 'One professional puncture repair', 'Even wear', 'Roadworthy condition'],
    description:
      'An affordable used Dunlop BluResponse with roughly 50% tread remaining. A sensible choice for a runabout or learner vehicle.',
    treadDepthMm: 3.8,
    loadIndex: 91,
    speedRating: 'H',
  },
  {
    id: 'used-goodyear-wrangler-265-65-r17',
    name: 'Wrangler Duratrac (Used)',
    brand: 'Goodyear',
    size: '265/65 R17 117S',
    category: 'SUV & 4x4',
    terrain: 'All-Terrain',
    condition: 'Used',
    price: 139,
    originalPrice: 329,
    rating: 4.1,
    reviews: 19,
    inStock: true,
    warrantyKm: 0,
    fuelEfficiency: 'E',
    wetGrip: 'C',
    noiseDb: 74,
    treadRemaining: 60,
    features: ['60% tread remaining', 'No off-road damage', 'Chunky tread intact', 'Roadworthy condition'],
    description:
      'A used Goodyear Wrangler Duratrac with about 60% of its aggressive tread remaining. Ready for more outback kilometres without the new-tyre price tag.',
    treadDepthMm: 7.8,
    loadIndex: 117,
    speedRating: 'S',
  },
  {
    id: 'used-continental-ecocontact-195-65-r15',
    name: 'EcoContact 6 (Used)',
    brand: 'Continental',
    size: '195/65 R15 91H',
    category: 'Passenger',
    terrain: 'All-Season',
    condition: 'Used',
    price: 39,
    originalPrice: 129,
    rating: 3.9,
    reviews: 41,
    inStock: true,
    warrantyKm: 0,
    fuelEfficiency: 'A',
    wetGrip: 'B',
    noiseDb: 69,
    treadRemaining: 45,
    features: ['45% tread remaining', 'No repairs', 'Even wear', 'Roadworthy condition'],
    description:
      'A budget used Continental EcoContact 6 with around 45% tread left. Great for a spare pair or a cheap commuter setup.',
    treadDepthMm: 3.4,
    loadIndex: 91,
    speedRating: 'H',
  },
];

export function getTyreById(id: string): Tyre | undefined {
  return tyres.find((t) => t.id === id);
}

export function formatAud(value: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export interface ParsedTyreSize {
  width: string;
  aspect: string;
  rim: string;
}

/** Parse a size string like "225/45 R17 94V" into its three filterable components. */
export function parseTyreSize(size: string): ParsedTyreSize {
  const match = size.match(/(\d{3})\s*\/\s*(\d{2,3})\s*R\s*(\d{2}(?:\.\d)?)/i);
  if (!match) return { width: '', aspect: '', rim: '' };
  return { width: match[1], aspect: match[2], rim: match[3] };
}

/** Unique sorted lists for the width / aspect / rim filter dropdowns. */
export const widthOptions = Array.from(
  new Set(tyres.map((t) => parseTyreSize(t.size).width).filter(Boolean))
).sort((a, b) => Number(a) - Number(b));

export const aspectOptions = Array.from(
  new Set(tyres.map((t) => parseTyreSize(t.size).aspect).filter(Boolean))
).sort((a, b) => Number(a) - Number(b));

export const rimOptions = Array.from(
  new Set(tyres.map((t) => parseTyreSize(t.size).rim).filter(Boolean))
).sort((a, b) => Number(a) - Number(b));

export const tyreSizes = Array.from(
  new Set(
    tyres.map((t) => {
      const { width, aspect, rim } = parseTyreSize(t.size);
      return `${width}/${aspect} R${rim}`;
    })
  )
).sort((a, b) => {
  const pa = parseTyreSize(a);
  const pb = parseTyreSize(b);
  return Number(pa.width) - Number(pb.width) || Number(pa.rim) - Number(pb.rim);
});

export const vehicleMakes = [
  'Toyota',
  'Mazda',
  'Hyundai',
  'Ford',
  'Holden',
  'Subaru',
  'Mitsubishi',
  'Nissan',
  'Volkswagen',
  'BMW',
  'Mercedes-Benz',
  'Audi',
];
