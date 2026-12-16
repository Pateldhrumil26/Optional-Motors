import { logger } from '@/config/logger';
import { Review } from '@/modules/reviews/review.model';

export const DEFAULT_REVIEWS = [
  {
    author: 'Rohan Desai',
    vehicle: 'Volkswagen Virtus GT',
    city: 'Surat',
    rating: 5,
    quote:
      'The ProBeam H7 LED kit completely transformed highway night driving on my Virtus. Zero glare for oncoming traffic and super clean plug-and-play install.',
    verified: true,
  },
  {
    author: 'Karan Mehta',
    vehicle: 'Hyundai Creta',
    city: 'Ahmedabad',
    rating: 5,
    quote:
      'Ordered the Nappa Leather Seat Covers with orange stitching and 3D floor mats. Packaging was solid and the cabin looks straight out of a factory sport trim.',
    verified: true,
  },
  {
    author: 'Vikram Joshi',
    vehicle: 'Honda City',
    city: 'Pune',
    rating: 5,
    quote:
      'The 9-inch Wireless CarPlay screen boots fast and connects automatically every morning. Easily the best value upgrade I have added to my car.',
    verified: true,
  },
];

export const seedReviews = async (): Promise<void> => {
  const count = await Review.countDocuments();
  if (count > 0) return;

  await Review.insertMany(DEFAULT_REVIEWS);
  logger.info(`Seeded ${DEFAULT_REVIEWS.length} verified driver reviews`);
};
