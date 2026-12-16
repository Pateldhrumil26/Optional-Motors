import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';

export const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reset-password',
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: function ResetPasswordPage() {
    const { token } = resetPasswordRoute.useSearch();
    return <ResetPasswordForm initialToken={token} />;
  },
});
