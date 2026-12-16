import { Router } from 'express';
import * as reviewController from '@/modules/reviews/review.controller';

export const reviewsRouter = Router();

reviewsRouter.get('/', reviewController.getReviews);
