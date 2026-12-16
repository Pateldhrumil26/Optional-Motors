import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { LegalPageView } from '@/features/legal/LegalPageView';

export const legalIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/legal',
  component: () => <LegalPageView slug="terms-and-conditions" />,
});

export const legalDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/legal/$slug',
  component: function LegalDetailPage() {
    const { slug } = legalDetailRoute.useParams();
    return <LegalPageView slug={slug} />;
  },
});
