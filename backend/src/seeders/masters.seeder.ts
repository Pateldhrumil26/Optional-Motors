import { logger } from '@/config/logger';
import { MASTER_TYPES, MasterRecord } from '@/modules/masters/master.model';

const LEGACY_CATEGORY_CODES = [
  'car-accessories',
  'interior-accessories',
  'exterior-accessories',
  'lighting',
  'car-electronics',
];

const LEGACY_CATALOG_CODES = [
  'CAT-2026',
  'CAT-MOTO-2026',
  'CAT-LIGHT-2026',
  'CAT-INTERIOR-2026',
  'CAT-TECH-2026',
];

const LEGACY_SPACE_CODES = ['car', 'bike', 'motorcycle', 'universal'];

export const seedMasters = async (): Promise<void> => {
  await MasterRecord.deleteMany({ type: { $nin: [...MASTER_TYPES] } });

  // Clean up legacy automotive masters so Saturn Light masters take effect seamlessly
  await MasterRecord.deleteMany({
    type: 'categories',
    code: { $in: LEGACY_CATEGORY_CODES },
  });
  await MasterRecord.deleteMany({
    type: 'catalogs',
    code: { $in: LEGACY_CATALOG_CODES },
  });
  await MasterRecord.deleteMany({
    type: 'vehicle-types',
    code: { $in: LEGACY_SPACE_CODES },
  });

  const defaultCategories = [
    {
      type: 'categories' as const,
      title: 'Chandeliers',
      code: 'chandeliers',
      description: 'Crystal, blown-glass, and double-height statement chandeliers.',
      isActive: true,
      sortOrder: 1,
    },
    {
      type: 'categories' as const,
      title: 'Pendant Lights',
      code: 'pendant-lights',
      description: '3CCT linear dining pendants and sculptural suspended luminaires.',
      isActive: true,
      sortOrder: 2,
    },
    {
      type: 'categories' as const,
      title: 'Wall Lights',
      code: 'wall-lights',
      description: 'Fluted alabaster sconces, mirror lights, and bedside wall fixtures.',
      isActive: true,
      sortOrder: 3,
    },
    {
      type: 'categories' as const,
      title: 'Table & Floor Lamps',
      code: 'table-and-floor-lamps',
      description: 'Spun-brass table lamps and minimalist arched standing floor lamps.',
      isActive: true,
      sortOrder: 4,
    },
    {
      type: 'categories' as const,
      title: 'Architectural & Track',
      code: 'architectural-and-track',
      description: '48V Nanoslim magnetic LED tracks and anti-glare COB downlights.',
      isActive: true,
      sortOrder: 5,
    },
    {
      type: 'categories' as const,
      title: 'Outdoor Lights',
      code: 'outdoor-lights',
      description: 'IP65 architectural facade wall washers and landscape bollards.',
      isActive: true,
      sortOrder: 6,
    },
  ];

  for (const cat of defaultCategories) {
    await MasterRecord.updateOne(
      { type: 'categories', code: cat.code },
      { $setOnInsert: cat },
      { upsert: true },
    );
  }

  const defaultCatalogs = [
    {
      type: 'catalogs' as const,
      title: '2026 Signature Chandeliers & Foyer Lookbook',
      code: 'CAT-SL-CHANDELIER',
      description:
        'Statement K9 crystal rings and multi-drop blown glass chandeliers crafted for luxury living rooms and double-height duplex stairwells.',
      image: '/images/products/sl-101.jpg',
      data: {
        category: 'Chandeliers',
        productsName: 'Aurelia Crystal Ring Chandelier, Cascade Duplex Chandelier',
        brand: 'Saturn Light Atelier',
        vehicleType: 'Living & Dining',
        compatibleModels: 'Living Rooms, Double-Height Foyers & Hotel Lobbies',
        images: [
          '/images/products/sl-101.jpg',
          '/images/products/sl-106.jpg',
          '/images/products/sl-102.jpg',
        ],
      },
      isActive: true,
      sortOrder: 1,
    },
    {
      type: 'catalogs' as const,
      title: 'Architectural Linear & Dining Pendants Edition',
      code: 'CAT-SL-PENDANT',
      description:
        'Sleek 3CCT dimmable suspended linear luminaires in matte black and brushed brass for dining islands and executive boardrooms.',
      image: '/images/products/sl-102.jpg',
      data: {
        category: 'Pendant Lights',
        productsName: 'Lumea 3CCT Linear Pendant, Suspended Bar Luminaires',
        brand: 'Saturn Light Studio',
        vehicleType: 'Living & Dining',
        compatibleModels: 'Dining Tables, Kitchen Islands & Executive Studios',
        images: [
          '/images/products/sl-102.jpg',
          '/images/products/sl-105.jpg',
        ],
      },
      isActive: true,
      sortOrder: 2,
    },
    {
      type: 'catalogs' as const,
      title: 'Spanish Alabaster Sconces & Sculptural Lamps',
      code: 'CAT-SL-ALABASTER',
      description:
        'Natural fluted alabaster wall sconces, spun-brass dome table lamps, and opal glass floor lamps for serene bedrooms and lounges.',
      image: '/images/products/sl-103.jpg',
      data: {
        category: 'Wall Lights',
        productsName: 'Halo Alabaster Wall Sconce, Solis Table Lamp, Arc Floor Lamp',
        brand: 'Saturn Light Atelier',
        vehicleType: 'Bedroom & Lounge',
        compatibleModels: 'Master Bedrooms, Lounges, Corridors & Boutique Suites',
        images: [
          '/images/products/sl-103.jpg',
          '/images/products/sl-104.jpg',
          '/images/products/sl-107.jpg',
        ],
      },
      isActive: true,
      sortOrder: 3,
    },
    {
      type: 'catalogs' as const,
      title: 'Nanoslim 48V Magnetic Track & COB Specification Guide',
      code: 'CAT-SL-ARCHITECTURAL',
      description:
        'Technical architectural lighting portfolio featuring 48V magnetic ceiling tracks and UGR < 16 deep-recessed anti-glare COB downlights.',
      image: '/images/products/sl-105.jpg',
      data: {
        category: 'Architectural & Track',
        productsName: 'Nanoslim 48V Magnetic Track Kit, Nova Anti-Glare COB Downlights',
        brand: 'Saturn Architectural',
        vehicleType: 'Commercial & Office',
        compatibleModels: 'Architect Residences, Retail Flagships, Galleries & Offices',
        images: [
          '/images/products/sl-105.jpg',
          '/images/products/sl-108.jpg',
        ],
      },
      isActive: true,
      sortOrder: 4,
    },
    {
      type: 'catalogs' as const,
      title: 'IP65 Exterior Facade & Landscape Illumination',
      code: 'CAT-SL-OUTDOOR',
      description:
        'Weather-sealed architectural up-down facade washers and marine-grade pathway bollards engineered for monsoon durability.',
      image: '/images/products/sl-109.jpg',
      data: {
        category: 'Outdoor Lights',
        productsName: 'Terra IP65 Facade Wall Light, Horizon Landscape Bollard',
        brand: 'Saturn Exterior',
        vehicleType: 'Outdoor & Facade',
        compatibleModels: 'Villa Facades, Courtyards, Terraces & Landscaped Pathways',
        images: [
          '/images/products/sl-109.jpg',
          '/images/products/sl-110.jpg',
        ],
      },
      isActive: true,
      sortOrder: 5,
    },
  ];

  let addedCatalogs = 0;
  for (const cat of defaultCatalogs) {
    const existing = await MasterRecord.findOne({
      type: 'catalogs',
      code: cat.code,
    });
    if (!existing) {
      await MasterRecord.create(cat);
      addedCatalogs += 1;
    } else if (
      existing.data &&
      typeof existing.data.brand === 'string' &&
      /staturn/i.test(existing.data.brand)
    ) {
      existing.data = { ...existing.data, brand: cat.data.brand };
      existing.markModified('data');
      await existing.save();
    }
  }
  if (addedCatalogs > 0) {
    logger.info(`Seeded ${addedCatalogs} Saturn Light Catalog Master records`);
  }

  const defaultSpaceTypes = [
    {
      type: 'vehicle-types' as const,
      title: 'Living & Dining',
      code: 'living-dining',
      isActive: true,
      sortOrder: 1,
    },
    {
      type: 'vehicle-types' as const,
      title: 'Bedroom & Lounge',
      code: 'bedroom-lounge',
      isActive: true,
      sortOrder: 2,
    },
    {
      type: 'vehicle-types' as const,
      title: 'Hospitality & Hotel',
      code: 'hospitality-hotel',
      isActive: true,
      sortOrder: 3,
    },
    {
      type: 'vehicle-types' as const,
      title: 'Commercial & Office',
      code: 'commercial-office',
      isActive: true,
      sortOrder: 4,
    },
    {
      type: 'vehicle-types' as const,
      title: 'Outdoor & Facade',
      code: 'outdoor-facade',
      isActive: true,
      sortOrder: 5,
    },
  ];

  for (const st of defaultSpaceTypes) {
    await MasterRecord.updateOne(
      { type: 'vehicle-types', code: st.code },
      { $setOnInsert: st },
      { upsert: true },
    );
  }
};
