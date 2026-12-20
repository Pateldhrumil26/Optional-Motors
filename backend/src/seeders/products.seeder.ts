import { logger } from '@/config/logger';
import { Product, type VehicleType } from '@/modules/products/product.model';

const LEGACY_AUTOMOTIVE_PRODUCT_IDS = [
  'om-101',
  'om-102',
  'om-103',
  'om-104',
  'om-105',
  'om-106',
  'om-107',
  'om-108',
  'om-109',
  'om-110',
];

export const DEFAULT_PRODUCTS = [
  {
    productId: 'sl-101',
    sku: 'SL-CHD-101',
    name: 'Aurelia Double-Ring Crystal LED Chandelier',
    brand: 'Saturn Light Atelier',
    category: 'Chandeliers',
    vehicleType: 'Living & Dining' as VehicleType,
    compatibleModels: '3CCT (3000K / 4000K / 6000K) • Living Room & Foyer',
    mrp: 38999,
    price: 32499,
    discountPercent: 17,
    description:
      'Hand-cut K9 crystal double-ring suspended LED chandelier in brushed champagne brass with 3CCT remote dimming.',
    image: '/images/products/sl-101.jpg',
    images: [
      '/images/products/sl-101.jpg',
      '/images/products/sl-106.jpg',
      '/images/products/sl-102.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'sl-102',
    sku: 'SL-PND-102',
    name: 'Lumea 3CCT Architectural Linear Pendant',
    brand: 'Saturn Light Studio',
    category: 'Pendant Lights',
    vehicleType: 'Living & Dining' as VehicleType,
    compatibleModels: '1200mm Linear • Dining Table, Island & Boardroom',
    mrp: 19999,
    price: 16499,
    discountPercent: 18,
    description:
      'Minimalist matte-black and brushed-brass suspended linear LED pendant with warm, neutral, and daylight switching.',
    image: '/images/products/sl-102.jpg',
    images: [
      '/images/products/sl-102.jpg',
      '/images/products/sl-105.jpg',
      '/images/products/sl-101.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'sl-103',
    sku: 'SL-WAL-103',
    name: 'Halo Fluted Alabaster Brass Wall Sconce',
    brand: 'Saturn Light Atelier',
    category: 'Wall Lights',
    vehicleType: 'Bedroom & Lounge' as VehicleType,
    compatibleModels: '2700K Warm CRI 95+ • Bedroom, Hallway & Hotel Suite',
    mrp: 11499,
    price: 8999,
    discountPercent: 22,
    description:
      'Carved Spanish white alabaster marble wall sconce set in solid brushed brass casting a soft diffused architectural glow.',
    image: '/images/products/sl-103.jpg',
    images: [
      '/images/products/sl-103.jpg',
      '/images/products/sl-104.jpg',
      '/images/products/sl-107.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'sl-104',
    sku: 'SL-LMP-104',
    name: 'Solis Brushed Brass Dome Table Lamp',
    brand: 'Saturn Light Studio',
    category: 'Table & Floor Lamps',
    vehicleType: 'Bedroom & Lounge' as VehicleType,
    compatibleModels: 'Touch Stepless Dimmer • Bedside, Study & Console',
    mrp: 9499,
    price: 7499,
    discountPercent: 21,
    description:
      'Sculptural spun-brass mushroom dome table lamp with glare-free downward reflection and weighted cylindrical base.',
    image: '/images/products/sl-104.jpg',
    images: [
      '/images/products/sl-104.jpg',
      '/images/products/sl-107.jpg',
      '/images/products/sl-103.jpg',
    ],
    featured: true,
    inStock: true,
  },
  {
    productId: 'sl-105',
    sku: 'SL-TRK-105',
    name: 'Nanoslim 48V Magnetic LED Track Kit',
    brand: 'Saturn Architectural',
    category: 'Architectural & Track',
    vehicleType: 'Commercial & Office' as VehicleType,
    compatibleModels: '2m Recessed Track + Linear Flood + 2 Gimbal Spots',
    mrp: 18499,
    price: 14999,
    discountPercent: 19,
    description:
      'Ultra-slim recessed matte-black 48V magnetic ceiling track system with snap-in linear diffuser and CRI 97 spotlights.',
    image: '/images/products/sl-105.jpg',
    images: [
      '/images/products/sl-105.jpg',
      '/images/products/sl-108.jpg',
      '/images/products/sl-102.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'sl-106',
    sku: 'SL-CHD-106',
    name: 'Cascade Duplex Blown-Glass Chandelier',
    brand: 'Saturn Light Atelier',
    category: 'Chandeliers',
    vehicleType: 'Hospitality & Hotel' as VehicleType,
    compatibleModels: '2.4m Adjustable Drop • Duplex Staircase & Lobby',
    mrp: 54999,
    price: 45999,
    discountPercent: 16,
    description:
      'Dramatic multi-drop blown amber and smoked glass globe chandelier designed for double-height stairwells and lobbies.',
    image: '/images/products/sl-106.jpg',
    images: [
      '/images/products/sl-106.jpg',
      '/images/products/sl-101.jpg',
      '/images/products/sl-103.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'sl-107',
    sku: 'SL-LMP-107',
    name: 'Arc Minimalist Opal Globe Floor Lamp',
    brand: 'Saturn Light Studio',
    category: 'Table & Floor Lamps',
    vehicleType: 'Living & Dining' as VehicleType,
    compatibleModels: '1650mm Height • Reading Corner & Lounge Seating',
    mrp: 14999,
    price: 11999,
    discountPercent: 20,
    description:
      'Slender matte-charcoal and warm brass arched standing lamp crowned with a mouth-blown frosted opal glass sphere.',
    image: '/images/products/sl-107.jpg',
    images: [
      '/images/products/sl-107.jpg',
      '/images/products/sl-104.jpg',
      '/images/products/sl-103.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'sl-108',
    sku: 'SL-ARC-108',
    name: 'Nova Deep-Recessed Anti-Glare COB Downlight (Pack of 2)',
    brand: 'Saturn Architectural',
    category: 'Architectural & Track',
    vehicleType: 'Commercial & Office' as VehicleType,
    compatibleModels: '12W × 2 • 75mm Cutout • UGR < 16 Anti-Glare Baffle',
    mrp: 4499,
    price: 3499,
    discountPercent: 22,
    description:
      'Die-cast aluminum architectural ceiling COB downlights with champagne-gold deep reflector baffle and Osram LED driver.',
    image: '/images/products/sl-108.jpg',
    images: [
      '/images/products/sl-108.jpg',
      '/images/products/sl-105.jpg',
      '/images/products/sl-109.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'sl-109',
    sku: 'SL-OUT-109',
    name: 'Terra IP65 Up-Down Architectural Facade Light',
    brand: 'Saturn Exterior',
    category: 'Outdoor Lights',
    vehicleType: 'Outdoor & Facade' as VehicleType,
    compatibleModels: 'IP65 Weatherproof • Exterior Facade, Terrace & Pillar',
    mrp: 4999,
    price: 3899,
    discountPercent: 22,
    description:
      'Powder-coated architectural charcoal die-cast wall washer projecting crisp adjustable dual 3000K beams on stone facades.',
    image: '/images/products/sl-109.jpg',
    images: [
      '/images/products/sl-109.jpg',
      '/images/products/sl-110.jpg',
      '/images/products/sl-108.jpg',
    ],
    featured: false,
    inStock: true,
  },
  {
    productId: 'sl-110',
    sku: 'SL-OUT-110',
    name: 'Horizon IP65 Landscape Pathway Bollard',
    brand: 'Saturn Exterior',
    category: 'Outdoor Lights',
    vehicleType: 'Outdoor & Facade' as VehicleType,
    compatibleModels: '600mm Bollard • Garden Walkway, Driveway & Courtyard',
    mrp: 6999,
    price: 5499,
    discountPercent: 21,
    description:
      'Minimalist marine-grade dark aluminum garden bollard casting a 360-degree downward warm architectural wash.',
    image: '/images/products/sl-110.jpg',
    images: [
      '/images/products/sl-110.jpg',
      '/images/products/sl-109.jpg',
      '/images/products/sl-107.jpg',
    ],
    featured: false,
    inStock: true,
  },
];

export const seedProducts = async (): Promise<void> => {
  // Remove legacy Optional Motors automotive seed items if present
  const removedLegacy = await Product.deleteMany({
    productId: { $in: LEGACY_AUTOMOTIVE_PRODUCT_IDS },
  });
  if (removedLegacy.deletedCount && removedLegacy.deletedCount > 0) {
    logger.info(
      `Removed ${removedLegacy.deletedCount} legacy automotive products during Saturn Light migration`,
    );
  }

  let added = 0;
  for (const item of DEFAULT_PRODUCTS) {
    const existing = await Product.findOne({ productId: item.productId });
    if (!existing) {
      await Product.create(item);
      added++;
    } else {
      let dirty = false;
      if (existing.brand && /staturn/i.test(existing.brand)) {
        existing.brand = item.brand;
        dirty = true;
      }
      if (!existing.sku || !existing.mrp || !existing.images?.length) {
        existing.sku = existing.sku || item.sku;
        existing.brand = existing.brand || item.brand;
        existing.vehicleType = existing.vehicleType || item.vehicleType;
        existing.compatibleModels =
          existing.compatibleModels || item.compatibleModels;
        existing.mrp = existing.mrp || item.mrp;
        if (!existing.images || existing.images.length === 0) {
          existing.images = item.images;
        }
        dirty = true;
      }
      if (dirty) await existing.save();
    }
  }

  if (added > 0) {
    logger.info(`Seeded ${added} Saturn Light architectural lighting products`);
  }
};
