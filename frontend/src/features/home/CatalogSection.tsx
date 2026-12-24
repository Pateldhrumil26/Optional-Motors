import { Link } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import { EmptyState, GlobalInput, GlobalTabs } from '@/components/ui';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter, Product } from '@/types';

const FILTER_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Chandeliers', label: 'Chandeliers' },
  { id: 'Pendant Lights', label: 'Pendant Lights' },
  { id: 'Wall Lights', label: 'Wall Lights' },
  { id: 'Table & Floor Lamps', label: 'Table & Floor Lamps' },
  { id: 'Architectural & Track', label: 'Architectural & Track' },
  { id: 'Outdoor Lights', label: 'Outdoor Lights' },
];

interface CatalogSectionProps {
  products: Product[];
}

export function CatalogSection({ products }: CatalogSectionProps) {
  const activeCategory = useStorefrontStore((s) => s.activeCategory);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);
  const masterCategories = useStorefrontStore((s) => s.siteMasters?.categories);

  const dynamicTabs =
    masterCategories && masterCategories.length > 0
      ? [
          { id: 'All', label: 'All' },
          ...masterCategories.map((c) => ({ id: c.title, label: c.title })),
        ]
      : FILTER_TABS;

  const term = searchQuery.trim().toLowerCase();
  const filtered = products.filter((item) => {
    const matchesCategory =
      activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch =
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  return (
    <section
      className="section products-section bordered-section"
      id="products"
    >
      <div className="container">
        <div className="section-header section-header--center" data-reveal="">
          <span className="section-tag">Complete Luminaire Gallery</span>
          <h2 className="section-title">
            Explore <strong>New Arrivals &amp; Collections</strong>
          </h2>
        </div>

        <div
          style={{
            maxWidth: 460,
            margin: '0 auto 1.5rem',
          }}
          data-reveal=""
        >
          <GlobalInput
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by chandelier, pendant, alabaster, magnetic track..."
            aria-label="Search lighting products"
            leftIcon={<Search size={17} strokeWidth={1.5} aria-hidden="true" />}
            containerClassName="!mb-0"
          />
        </div>

        <div data-reveal="">
          <GlobalTabs
            tabs={dynamicTabs}
            activeId={activeCategory}
            onChange={(id) => setActiveCategory(id as CategoryFilter)}
          />
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="product-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="section-cta-center" data-reveal="">
              <Link to="/catalog" className="om-btn om-btn-outline om-btn-md">
                Explore 2026 Lighting Catalogues
              </Link>
            </div>
          </>
        ) : (
          <EmptyState message="No luminaires matched your filter. Try another category or search term." />
        )}
      </div>
    </section>
  );
}
