import { logger } from '@/config/logger';
import { Review } from '@/modules/reviews/review.model';

const LEGACY_REVIEW_VEHICLES = [
  'Volkswagen Virtus GT',
  'Hyundai Creta',
  'Honda City',
];

export const DEFAULT_REVIEWS = [
  {
    author: 'Ar. Meera Kapoor',
    vehicle: 'Duplex Residence Project',
    city: 'New Delhi',
    rating: 5,
    quote:
      'We specified the Aurelia Double-Ring Chandelier and Halo Alabaster Sconces for a client duplex. The brass finish and warm 2700K diffusion rival imported European fixtures.',
    verified: true,
  },
  {
    author: 'Siddharth Malhotra',
    vehicle: 'Dining & Living Renovation',
    city: 'Mumbai',
    rating: 5,
    quote:
      'The Lumea 3CCT Linear Pendant above our dining table completely elevated the room. Switching from warm evening amber to crisp daylight takes a single tap.',
    verified: true,
  },
  {
    author: 'Rohan & Priya Nair',
    vehicle: 'Villa Facade & Lounge',
    city: 'Bengaluru',
    rating: 5,
    quote:
      'Installed the Nanoslim 48V Magnetic Track indoors and Terra IP65 wall washers across our stone facade. Packaging was crate-grade and zero glare across the ceiling.',
    verified: true,
  },
];

export const seedReviews = async (): Promise<void> => {
  await Review.deleteMany({ vehicle: { $in: LEGACY_REVIEW_VEHICLES } });

  const count = await Review.countDocuments();
  if (count > 0) return;

  await Review.insertMany(DEFAULT_REVIEWS);
  logger.info(`Seeded ${DEFAULT_REVIEWS.length} Saturn Light client reviews`);
};
