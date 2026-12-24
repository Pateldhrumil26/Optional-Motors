import express, { Router } from 'express';
import { adminRouter } from '@/modules/admin/admin.route';
import { adminCmsRouter, publicCmsRouter } from '@/modules/cms/cms.route';
import { authRouter } from '@/modules/auth/auth.route';
import {
  adminContactsRouter,
  contactRouter,
} from '@/modules/contact/contact.route';
import {
  adminDiscountsRouter,
  publicDiscountsRouter,
} from '@/modules/discounts/discount.route';
import { healthRouter } from '@/modules/health/health.route';
import {
  adminLegalRouter,
  publicLegalRouter,
} from '@/modules/legal/legal.route';
import {
  adminMastersRouter,
  publicMastersRouter,
} from '@/modules/masters/master.route';
import { newsletterRouter } from '@/modules/newsletter/newsletter.route';
import { ordersRouter } from '@/modules/orders/order.route';
import { productsRouter } from '@/modules/products/product.route';
import { reportsRouter } from '@/modules/reports/reports.route';
import { reviewsRouter } from '@/modules/reviews/review.route';
import { shippingRouter } from '@/modules/shipping/shipping.routes';
import { usersRouter } from '@/modules/users/user.route';

const router = express.Router();

interface IRoute {
  path: string;
  route: Router;
}

const routes: IRoute[] = [
  { path: '/health', route: healthRouter },
  { path: '/auth', route: authRouter },
  { path: '/users', route: usersRouter },
  { path: '/admin', route: adminRouter },
  { path: '/admin/cms', route: adminCmsRouter },
  { path: '/cms', route: publicCmsRouter },
  { path: '/admin/contacts', route: adminContactsRouter },
  { path: '/admin/discounts', route: adminDiscountsRouter },
  { path: '/admin/legal', route: adminLegalRouter },
  { path: '/admin/reports', route: reportsRouter },
  { path: '/discounts', route: publicDiscountsRouter },
  { path: '/legal', route: publicLegalRouter },
  { path: '/admin/masters', route: adminMastersRouter },
  { path: '/masters', route: publicMastersRouter },
  { path: '/products', route: productsRouter },
  { path: '/orders', route: ordersRouter },
  { path: '/shipping', route: shippingRouter },
  { path: '/reviews', route: reviewsRouter },
  { path: '/newsletter', route: newsletterRouter },
  { path: '/contact', route: contactRouter },
];

routes.forEach(({ path, route }) => {
  router.use(path, route);
});

export default router;
