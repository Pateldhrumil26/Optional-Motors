import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { RegisterForm } from '@/features/auth/RegisterForm';

export const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterForm,
});
