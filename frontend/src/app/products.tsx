import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { ProductDetailsView } from '@/features/products/ProductDetailsView';
import { ProductsPageView } from '@/features/products/ProductsPageView';

export const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  component: ProductsPageView,
});

export const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: function ProductDetailPage() {
    const { productId } = productDetailRoute.useParams();
    return <ProductDetailsView productId={productId} />;
  },
});
