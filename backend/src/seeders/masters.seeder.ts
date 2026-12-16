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

  const catalogCount = await MasterRecord.countDocuments({
    type: 'catalogs',
  });
  if (catalogCount === 0) {
    await MasterRecord.insertMany([
      {
        type: 'catalogs',
        title: '2026 Performance & Styling Collection',
        code: 'CAT-2026',
        description:
          'Flagship accessories curated for modern hatchbacks, sedans, and SUVs.',
        image: '/images/products/om-102.jpg',
        data: {
          category: 'Exterior Accessories',
          brand: 'Optional Motors OEM+',
          vehicleType: 'Car',
          compatibleModels: 'Virtus, Slavia, Creta, City, Thar',
          productIds: ['om-101', 'om-102', 'om-103', 'om-104'],
        },
        isActive: true,
        sortOrder: 1,
      },
      {
        type: 'catalogs',
        title: '2026 Touring & Moto Essentials',
        code: 'CAT-MOTO-2026',
        description:
          'CNC bar-end mirrors, waterproof tank bags, and portable tire inflators for riders.',
        image: '/images/products/om-109.jpg',
        data: {
          category: 'Car Accessories',
          brand: 'Optional Motors Moto',
          vehicleType: 'Motorcycle',
          compatibleModels: 'Royal Enfield, KTM Duke, Yamaha R15, MT-15',
          productIds: ['om-107', 'om-109', 'om-110'],
        },
        isActive: true,
        sortOrder: 2,
      },
    ]);
    logger.info('Seeded Catalog Master records');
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
