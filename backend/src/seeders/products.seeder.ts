import { logger } from '@/config/logger';
import { Product, type VehicleType } from '@/modules/products/product.model';

export const DEFAULT_PRODUCTS = [
  {
    productId: 'om-101',
    sku: 'OM-LED-101',
    name: 'ProBeam H7 LED Headlight Kit',
    brand: 'ProBeam Illumination',
    category: 'Lighting',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'Swift, Baleno, i20, Creta, Nexon',
    mrp: 4499,
    price: 3499,
    discountPercent: 22,
    description:
      '12,000LM 6000K cool-white dual-chip LED bulbs with aviation aluminum cooling.',
    image: '/images/products/om-101.jpg',
    images: [
      '/images/products/om-101.jpg',
      '/images/products/om-106.jpg',
      '/images/products/om-104.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'om-102',
    sku: 'OM-EXT-102',
    name: 'Forged Carbon Trunk Spoiler',
    brand: 'Optional Motors OEM+',
    category: 'Exterior Accessories',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'City, Verna, Virtus, Slavia, Civic',
    mrp: 8499,
    price: 6999,
    discountPercent: 18,
    description:
      'UV-protected glossy forged carbon fiber rear lip spoiler for sporty aerodynamics.',
    image: '/images/products/om-102.jpg',
    images: [
      '/images/products/om-102.jpg',
      '/images/products/om-103.jpg',
      '/images/products/om-108.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'om-103',
    sku: 'OM-INT-103',
    name: 'Nappa Leather Seat Covers',
    brand: 'Optional Motors OEM+',
    category: 'Interior Accessories',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'Creta, Seltos, Brezza, Grand Vitara',
    mrp: 6999,
    price: 5499,
    discountPercent: 21,
    description:
      'Quilted black Nappa leatherette seat covers with signature orange contrast stitching.',
    image: '/images/products/om-103.jpg',
    images: [
      '/images/products/om-103.jpg',
      '/images/products/om-108.jpg',
      '/images/products/om-106.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'om-104',
    sku: 'OM-ELE-104',
    name: '9-Inch Wireless CarPlay Display',
    brand: 'Optional Motors Tech',
    category: 'Car Electronics',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'Universal 12V Dashboard Fit',
    mrp: 14999,
    price: 11999,
    discountPercent: 20,
    description:
      'HD IPS floating touchscreen with wireless Apple CarPlay, Android Auto & Bluetooth 5.3.',
    image: '/images/products/om-104.jpg',
    images: [
      '/images/products/om-104.jpg',
      '/images/products/om-105.jpg',
      '/images/products/om-101.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'om-105',
    sku: 'OM-ELE-105',
    name: '4K Dual-Channel Dash Cam',
    brand: 'Optional Motors Tech',
    category: 'Car Electronics',
    vehicleType: 'Universal' as VehicleType,
    compatibleModels: 'All Cars & SUVs',
    mrp: 9499,
    price: 7499,
    discountPercent: 21,
    description:
      'Ultra-HD front & rear recording with night vision, G-sensor, and parking monitor.',
    image: '/images/products/om-105.jpg',
    images: [
      '/images/products/om-105.jpg',
      '/images/products/om-104.jpg',
      '/images/products/om-107.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'om-106',
    sku: 'OM-LED-106',
    name: 'Amber Fiber Ambient Light Kit',
    brand: 'ProBeam Illumination',
    category: 'Lighting',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'Universal Interior Trim',
    mrp: 2999,
    price: 2199,
    discountPercent: 27,
    description:
      '6-in-1 interior dashboard and door-trim LED fiber optic strips with app control.',
    image: '/images/products/om-106.jpg',
    images: [
      '/images/products/om-106.jpg',
      '/images/products/om-101.jpg',
      '/images/products/om-103.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'om-107',
    sku: 'OM-ACC-107',
    name: 'Cordless Digital Tire Inflator',
    brand: 'Optional Motors OEM+',
    category: 'Car Accessories',
    vehicleType: 'Universal' as VehicleType,
    compatibleModels: 'Cars, Bikes & Motorcycles',
    mrp: 3499,
    price: 2799,
    discountPercent: 20,
    description:
      'Portable 150 PSI smart air compressor with auto shut-off and orange LED gauge.',
    image: '/images/products/om-107.jpg',
    images: [
      '/images/products/om-107.jpg',
      '/images/products/om-105.jpg',
      '/images/products/om-108.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'om-108',
    sku: 'OM-INT-108',
    name: '3D All-Weather TPE Floor Mats',
    brand: 'Optional Motors OEM+',
    category: 'Interior Accessories',
    vehicleType: 'Car' as VehicleType,
    compatibleModels: 'Thar, Scorpio-N, XUV700, Safari, Harrier',
    mrp: 4299,
    price: 3299,
    discountPercent: 23,
    description:
      'Laser-measured heavy-duty waterproof floor liners with anti-slip backing.',
    image: '/images/products/om-108.jpg',
    images: [
      '/images/products/om-108.jpg',
      '/images/products/om-103.jpg',
      '/images/products/om-102.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'om-109',
    sku: 'OM-BIKE-109',
    name: 'CNC Aluminum Bar-End Mirrors',
    brand: 'Optional Motors Moto',
    category: 'Bike',
    vehicleType: 'Motorcycle' as VehicleType,
    compatibleModels: 'Royal Enfield, KTM Duke, Yamaha R15, MT-15',
    mrp: 2499,
    price: 1899,
    discountPercent: 24,
    description:
      'Anti-glare blue-tinted wide-angle CNC machined bar-end mirrors for 22mm handlebars.',
    image: '/images/products/om-109.jpg',
    images: [
      '/images/products/om-109.jpg',
      '/images/products/om-101.jpg',
      '/images/products/om-107.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'om-110',
    sku: 'OM-BIKE-110',
    name: 'Magnetic Waterproof Bike Tank Bag',
    brand: 'Optional Motors Moto',
    category: 'Accessories',
    vehicleType: 'Bike' as VehicleType,
    compatibleModels: 'Universal Metal Fuel Tanks',
    mrp: 3199,
    price: 2499,
    discountPercent: 22,
    description:
      '14L touring tank bag with clear touchscreen phone pouch, rain cover, and reflective piping.',
    image: '/images/products/om-110.jpg',
    images: [
      '/images/products/om-110.jpg',
      '/images/products/om-108.jpg',
      '/images/products/om-103.jpg',
    ],
    featured: false,
    inStock: true,
  },
];

export const seedProducts = async (): Promise<void> => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
    logger.info(`Seeded ${DEFAULT_PRODUCTS.length} Optional Motors products`);
    return;
  }

  let added = 0;
  for (const item of DEFAULT_PRODUCTS) {
    const existing = await Product.findOne({ productId: item.productId });
    if (!existing) {
      await Product.create(item);
      added++;
    } else if (
      !existing.sku ||
      !existing.mrp ||
      !existing.images?.length ||
      existing.image?.endsWith('.svg')
    ) {
      if (!existing.sku) existing.sku = item.sku;
      if (!existing.brand) existing.brand = item.brand;
      if (!existing.vehicleType) existing.vehicleType = item.vehicleType;
      if (!existing.compatibleModels) {
        existing.compatibleModels = item.compatibleModels;
      }
      if (!existing.mrp) existing.mrp = item.mrp;
      if (existing.image?.endsWith('.svg')) {
        existing.image = item.image;
        existing.images = item.images;
      } else if (!existing.images || existing.images.length === 0) {
        existing.images = item.images;
      }
      await existing.save();
    }
  }

  if (added > 0) {
    logger.info(`Added ${added} new seeded products (total 10 catalog items)`);
  }
};
