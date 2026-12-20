import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { RegisterForm } from '@/features/auth/RegisterForm';

export const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: function RegisterPage() {
    const { redirect } = registerRoute.useSearch();
    return <RegisterForm redirectTo={redirect} />;
  },
});
