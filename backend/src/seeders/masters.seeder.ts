import { logger } from '@/config/logger';
import { MASTER_TYPES, MasterRecord } from '@/modules/masters/master.model';

export const seedMasters = async (): Promise<void> => {
  await MasterRecord.deleteMany({ type: { $nin: [...MASTER_TYPES] } });

  const categoryCount = await MasterRecord.countDocuments({
    type: 'categories',
  });
  if (categoryCount === 0) {
    await MasterRecord.insertMany([
      {
        type: 'categories',
        title: 'Car Accessories',
        code: 'car-accessories',
        description: 'Everyday utility and safety gear for every drive.',
        isActive: true,
        sortOrder: 1,
      },
      {
        type: 'categories',
        title: 'Interior Accessories',
        code: 'interior-accessories',
        description: 'Ergonomic comfort, mats, and cabin enhancements.',
        isActive: true,
        sortOrder: 2,
      },
      {
        type: 'categories',
        title: 'Exterior Accessories',
        code: 'exterior-accessories',
        description: 'Aero spoilers, grilles, and protective trim.',
        isActive: true,
        sortOrder: 3,
      },
      {
        type: 'categories',
        title: 'Lighting',
        code: 'lighting',
        description: 'High-lumen LED headlights and ambient cabin kits.',
        isActive: true,
        sortOrder: 4,
      },
      {
        type: 'categories',
        title: 'Car Electronics',
        code: 'car-electronics',
        description: 'Dashcams, TPMS, and smart digital cockpit tech.',
        isActive: true,
        sortOrder: 5,
      },
    ]);
    logger.info('Seeded Category Master records');
  }

  const defaultCatalogs = [
    {
      type: 'catalogs' as const,
      title: '2026 Performance & Styling Collection',
      code: 'CAT-2026',
      description:
        'Flagship exterior styling and aero accessories curated for modern hatchbacks, sedans, and SUVs.',
      image: '/images/products/om-102.jpg',
      data: {
        category: 'Exterior Accessories',
        productsName: 'Carbon Trunk Spoilers, Aero Trim, Side Skirts',
        brand: 'Carbon Trunk Spoilers, Aero Trim, Side Skirts',
        vehicleType: 'Car',
        compatibleModels: 'Virtus, Slavia, Creta, City, Thar',
        images: [
          '/images/products/om-102.jpg',
          '/images/products/om-101.jpg',
          '/images/products/om-103.jpg',
        ],
      },
      isActive: true,
      sortOrder: 1,
    },
    {
      type: 'catalogs' as const,
      title: '2026 Touring & Moto Essentials',
      code: 'CAT-MOTO-2026',
      description:
        'CNC bar-end mirrors, waterproof magnetic tank bags, and portable tire inflators built for highway riders.',
      image: '/images/products/om-109.jpg',
      data: {
        category: 'Car Accessories',
        productsName: 'CNC Bar-End Mirrors, Magnetic Tank Bags, Tire Inflators',
        brand: 'CNC Bar-End Mirrors, Magnetic Tank Bags, Tire Inflators',
        vehicleType: 'Motorcycle',
        compatibleModels: 'Royal Enfield, KTM Duke, Yamaha R15, MT-15',
        images: [
          '/images/products/om-109.jpg',
          '/images/products/om-110.jpg',
          '/images/products/om-107.jpg',
        ],
      },
      isActive: true,
      sortOrder: 2,
    },
    {
      type: 'catalogs' as const,
      title: 'ProBeam LED & Ambient Lighting Lookbook',
      code: 'CAT-LIGHT-2026',
      description:
        'High-output H7/H4 projector LED headlights and multi-color fiber optic cabin ambient lighting systems.',
      image: '/images/products/om-101.jpg',
      data: {
        category: 'Lighting',
        productsName: 'ProBeam H7 LED Headlight Kit, Amber Fiber Ambient Kit',
        brand: 'ProBeam H7 LED Headlight Kit, Amber Fiber Ambient Kit',
        vehicleType: 'Car',
        compatibleModels: 'Swift, Baleno, Creta, Seltos, Scorpio-N',
        images: [
          '/images/products/om-101.jpg',
          '/images/products/om-106.jpg',
        ],
      },
      isActive: true,
      sortOrder: 3,
    },
    {
      type: 'catalogs' as const,
      title: 'Luxury Cabin & Interior Comfort Series',
      code: 'CAT-INTERIOR-2026',
      description:
        'Precision-stitched Nappa leather seat covers and 3D all-weather molded TPE floor mats for daily comfort.',
      image: '/images/products/om-103.jpg',
      data: {
        category: 'Interior Accessories',
        productsName: 'Nappa Leather Seat Covers, 3D TPE Floor Mats',
        brand: 'Nappa Leather Seat Covers, 3D TPE Floor Mats',
        vehicleType: 'Universal',
        compatibleModels: 'Creta, Nexon, Venue, Grand Vitara, Brezza',
        images: [
          '/images/products/om-103.jpg',
          '/images/products/om-108.jpg',
        ],
      },
      isActive: true,
      sortOrder: 4,
    },
    {
      type: 'catalogs' as const,
      title: 'Smart Cockpit & Safety Electronics',
      code: 'CAT-TECH-2026',
      description:
        '9-inch wireless CarPlay/Android Auto displays and 4K dual-channel dash cameras with night vision.',
      image: '/images/products/om-104.jpg',
      data: {
        category: 'Car Electronics',
        productsName: '9-Inch Wireless CarPlay Display, 4K Dual-Channel Dash Cam',
        brand: '9-Inch Wireless CarPlay Display, 4K Dual-Channel Dash Cam',
        vehicleType: 'Car',
        compatibleModels: 'All 12V Cars & SUVs (Universal Fitment)',
        images: [
          '/images/products/om-104.jpg',
          '/images/products/om-105.jpg',
        ],
      },
      isActive: true,
      sortOrder: 5,
    },
  ];

  const existingCatalogs = await MasterRecord.find({ type: 'catalogs' });
  const existingTitles = new Set(
    existingCatalogs.map((c) => c.title.trim().toLowerCase()),
  );
  const existingCodes = new Set(
    existingCatalogs.map((c) => (c.code || '').trim().toUpperCase()),
  );

  let addedCatalogs = 0;
  for (const cat of defaultCatalogs) {
    const existing = existingCatalogs.find(
      (c) =>
        c.title.trim().toLowerCase() === cat.title.trim().toLowerCase() ||
        (c.code || '').trim().toUpperCase() === cat.code.toUpperCase(),
    );
    if (!existing) {
      await MasterRecord.create(cat);
      addedCatalogs += 1;
    } else {
      const existingData = (existing.data || {}) as Record<string, unknown>;
      const hasImages =
        Array.isArray(existingData.images) && existingData.images.length > 0;
      const hasProductsName =
        typeof existingData.productsName === 'string' &&
        existingData.productsName.trim().length > 0;
      if (!hasImages || !hasProductsName || !existing.image) {
        existing.image = existing.image || cat.image;
        existing.description = existing.description || cat.description;
        existing.isActive = true;
        existing.data = {
          ...cat.data,
          ...existingData,
          productsName: hasProductsName
            ? existingData.productsName
            : cat.data.productsName,
          images: hasImages ? existingData.images : cat.data.images,
        };
        existing.markModified('data');
        await existing.save();
      }
    }
  }
  if (addedCatalogs > 0) {
    logger.info(`Seeded ${addedCatalogs} Catalog Master records`);
  }

  const vehicleTypeCount = await MasterRecord.countDocuments({
    type: 'vehicle-types',
  });
  if (vehicleTypeCount === 0) {
    await MasterRecord.insertMany([
      { type: 'vehicle-types', title: 'Car', code: 'car', isActive: true, sortOrder: 1 },
      { type: 'vehicle-types', title: 'Bike', code: 'bike', isActive: true, sortOrder: 2 },
      {
        type: 'vehicle-types',
        title: 'Motorcycle',
        code: 'motorcycle',
        isActive: true,
        sortOrder: 3,
      },
      {
        type: 'vehicle-types',
        title: 'Universal',
        code: 'universal',
        isActive: true,
        sortOrder: 4,
      },
    ]);
    logger.info('Seeded Vehicle Type Master records');
  }
};
