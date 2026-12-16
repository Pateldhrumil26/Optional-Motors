import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { LoginForm } from '@/features/auth/LoginForm';

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: function LoginPage() {
    const { redirect } = loginRoute.useSearch();
    return <LoginForm redirectTo={redirect} />;
  },
});
