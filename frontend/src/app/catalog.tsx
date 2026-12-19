import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { CatalogDetailView } from '@/features/catalog/CatalogDetailView';
import { CatalogPageView } from '@/features/catalog/CatalogPageView';

export const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/catalog',
  validateSearch: (search: Record<string, unknown>): { code?: string } =>
    typeof search.code === 'string' ? { code: search.code } : {},
  component: function CatalogPage() {
    const { code } = catalogRoute.useSearch();
    if (code) {
      return <CatalogDetailView catalogId={code} />;
    }
    return <CatalogPageView />;
  },
});

export const catalogDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/catalog/$catalogId',
  component: function CatalogDetailPage() {
    const { catalogId } = catalogDetailRoute.useParams();
    return <CatalogDetailView catalogId={catalogId} />;
  },
});
