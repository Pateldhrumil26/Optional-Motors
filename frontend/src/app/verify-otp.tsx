import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { VerifyOtpPageView } from '@/features/auth/VerifyOtpPageView';

export const verifyOtpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/verify-otp',
  validateSearch: (
    search: Record<string, unknown>,
  ): { email?: string; purpose?: 'register' | 'forgot_password' } => ({
    email: typeof search.email === 'string' ? search.email : undefined,
    purpose:
      search.purpose === 'forgot_password' ? 'forgot_password' : 'register',
  }),
  component: function VerifyOtpPage() {
    const { email, purpose } = verifyOtpRoute.useSearch();
    return <VerifyOtpPageView initialEmail={email} purpose={purpose} />;
  },
});
