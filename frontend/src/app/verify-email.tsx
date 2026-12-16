import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { VerifyEmailView } from '@/features/auth/VerifyEmailView';

export const verifyEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/verify-email',
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: function VerifyEmailPage() {
    const { token } = verifyEmailRoute.useSearch();
    return <VerifyEmailView initialToken={token} />;
  },
});
