import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { CatalogPageView } from '@/features/catalog/CatalogPageView';

export const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/catalog',
  validateSearch: (search: Record<string, unknown>): { code?: string } =>
    typeof search.code === 'string' ? { code: search.code } : {},
  component: function CatalogPage() {
    const { code } = catalogRoute.useSearch();
    return <CatalogPageView initialCode={code} />;
  },
});
