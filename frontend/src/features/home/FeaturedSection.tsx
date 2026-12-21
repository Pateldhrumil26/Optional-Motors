import { Link } from '@tanstack/react-router';
import { ProductCard } from '@/components/products/ProductCard';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { Product } from '@/types';

interface FeaturedSectionProps {
  products: Product[];
}

export function FeaturedSection({ products }: FeaturedSectionProps) {
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const bestSellers = products.filter((p) => p.isBestSeller || p.featured).slice(0, 4);
  const listToShow = bestSellers.length > 0 ? bestSellers : products.slice(0, 4);
  const hotSelling = products.filter((p) => p.isHotSelling).slice(0, 4);

  return (
    <>
      <section
        className="section featured-section bordered-section"
        id="featured"
      >
        <div className="container">
          <div className="section-header section-header--center" data-reveal="">
            <span className="section-tag">Signature Editions</span>
            <h2 className="section-title">
              Explore <strong>Best Sellers</strong>
            </h2>
          </div>

          <div className="product-grid">
            {listToShow.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="section-cta-center" data-reveal="">
            <Link
              to="/products"
              className="om-btn om-btn-primary om-btn-md"
              onClick={() => setActiveCategory('All')}
            >
              Explore Best Sellers
            </Link>
          </div>
        </div>
      </section>

      {hotSelling.length > 0 && (
        <section
          className="section bordered-section"
          id="hot-selling"
        >
          <div className="container">
            <div className="section-header section-header--center" data-reveal="">
              <span className="section-tag">Trending Now</span>
              <h2 className="section-title">
                Explore <strong>Hot Selling</strong>
              </h2>
            </div>

            <div className="product-grid">
              {hotSelling.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ankur Lighting Style Image-With-Text-Overlay Editorial Banner */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="prestige-banner" data-reveal="">
            <img
              src="/images/products/sl-106.jpg"
              alt="Saturn Light Duplex & Hospitality Statement Chandeliers"
              className="prestige-banner__img"
              loading="lazy"
            />
            <div className="prestige-banner__overlay" />
            <div className="prestige-banner__content">
              <span className="prestige-banner__eyebrow">
                Residential &amp; Hospitality Spaces
              </span>
              <h2 className="prestige-banner__title">
                Illuminate Double-Height Foyers &amp; <strong>Living Spaces</strong>
              </h2>
              <p className="prestige-banner__desc">
                From cascading blown-amber glass duplex chandeliers to carved
                Spanish alabaster sconces and 48V magnetic tracks — crafted for
                architects, interior designers, and discerning homeowners.
              </p>
              <Link
                to="/products"
                className="om-btn om-btn-md prestige-btn-white"
                onClick={() => setActiveCategory('Chandeliers')}
              >
                Explore All Home Lights
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
