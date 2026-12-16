import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';

export const forgotPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/forgot-password',
  component: ForgotPasswordForm,
});
