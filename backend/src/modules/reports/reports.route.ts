import { Router } from 'express';
import * as reportsController from '@/modules/reports/reports.controller';
import { reportFilterQuerySchema } from '@/modules/reports/reports.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const reportsRouter = Router();

reportsRouter.use(authenticate, authorize('admin'));

reportsRouter.get('/overview', validate(reportFilterQuerySchema), reportsController.getOverview);
reportsRouter.get('/sales', validate(reportFilterQuerySchema), reportsController.getSales);
reportsRouter.get('/products', validate(reportFilterQuerySchema), reportsController.getProducts);
reportsRouter.get('/customers', validate(reportFilterQuerySchema), reportsController.getCustomers);
reportsRouter.get('/customers/:customerId/orders', reportsController.getCustomerOrders);
reportsRouter.get('/categories', validate(reportFilterQuerySchema), reportsController.getCategories);
reportsRouter.get('/orders', validate(reportFilterQuerySchema), reportsController.getOrders);
reportsRouter.get('/payments', validate(reportFilterQuerySchema), reportsController.getPayments);
reportsRouter.get('/catalogs', validate(reportFilterQuerySchema), reportsController.getCatalogs);
reportsRouter.get('/vehicles', validate(reportFilterQuerySchema), reportsController.getVehicles);
reportsRouter.get('/locations', validate(reportFilterQuerySchema), reportsController.getLocations);
reportsRouter.get('/profit-discounts', validate(reportFilterQuerySchema), reportsController.getProfitDiscounts);
reportsRouter.get('/registrations', validate(reportFilterQuerySchema), reportsController.getRegistrations);
reportsRouter.get('/reviews', reportsController.getReviews);
