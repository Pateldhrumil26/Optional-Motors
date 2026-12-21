import { connectDatabase, disconnectDatabase } from '@/config/database';
import { logger } from '@/config/logger';
import { seedAdmin } from '@/seeders/admin.seeder';
import { seedCms } from '@/modules/cms/cms.seeder';
import { seedLegalPages } from '@/seeders/legal.seeder';
import { seedMasters } from '@/seeders/masters.seeder';
import { seedProducts } from '@/seeders/products.seeder';
import { seedReviews } from '@/seeders/reviews.seeder';

export const runSeeders = async (): Promise<void> => {
  await seedAdmin();
  await seedProducts();
  await seedReviews();
  await seedMasters();
  await seedLegalPages();
  await seedCms();
};

if (require.main === module) {
  connectDatabase()
    .then(runSeeders)
    .then(() => {
      logger.info('Database seeding completed');
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error('Seeding failed:', err);
      process.exit(1);
    });
}
