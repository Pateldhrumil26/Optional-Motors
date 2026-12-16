import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/types';

interface FeaturedSectionProps {
  products: Product[];
}

export function FeaturedSection({ products }: FeaturedSectionProps) {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const listToShow = featured.length > 0 ? featured : products.slice(0, 4);

  return (
    <section className="section featured-section" id="featured">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-tag">Editor&apos;s Picks</span>
            <h2 className="section-title">Featured Upgrades</h2>
          </div>
          <a href="#products" className="section-link">
            View Full Catalog &rarr;
          </a>
        </div>
        <div className="product-grid">
          {listToShow.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
