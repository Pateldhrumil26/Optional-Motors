import { createRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { rootRoute } from '@/app/__root';
import { ProductCard } from '@/components/products/ProductCard';
import { EmptyState, GlobalBreadcrumbs, Skeleton } from '@/components/ui';
import { fetchProducts } from '@/services/storefront.service';
import type { Product } from '@/types';

function SalePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchProducts()
      .then((list) => {
        const discounted = list.filter((p) => {
          const finalPrice = p.discountedPrice ?? p.price;
          return (
            (p.mrp && p.mrp > finalPrice) ||
            (p.discountPercent && p.discountPercent > 0) ||
            Boolean(p.bogoLabel)
          );
        });
        setProducts(discounted.length > 0 ? discounted : list);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Sale & Offers' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem' }}
          data-reveal=""
        >
          <span className="section-tag" style={{ color: 'var(--brand-orange)' }}>
            Limited Studio Pricing
          </span>
          <h1 className="section-title">
            Explore <strong>Hot Selling &amp; Sale</strong>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 560 }}>
            Save on curated chandeliers, 3CCT linear pendants, alabaster wall
            sconces, and architectural lighting while stock lasts.
          </p>
        </div>

        {loading ? (
          <div className="product-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height="340px" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState message="No sale items are active right now. Check back soon!" />
        )}
      </div>
    </section>
  );
}

export const saleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sale',
  component: SalePage,
});
