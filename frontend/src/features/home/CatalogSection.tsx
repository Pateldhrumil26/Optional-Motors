import { Search } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import { EmptyState, GlobalInput, GlobalTabs } from '@/components/ui';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter, Product } from '@/types';

const FILTER_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Car Accessories', label: 'Car Accessories' },
  { id: 'Interior Accessories', label: 'Interior Accessories' },
  { id: 'Exterior Accessories', label: 'Exterior Accessories' },
  { id: 'Lighting', label: 'Lighting' },
  { id: 'Car Electronics', label: 'Car Electronics' },
];

interface CatalogSectionProps {
  products: Product[];
}

export function CatalogSection({ products }: CatalogSectionProps) {
  const activeCategory = useStorefrontStore((s) => s.activeCategory);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);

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
    <section className="section products-section" id="products">
      <div className="container">
        <div className="section-header catalog-header">
          <div>
            <span className="section-tag">Catalog</span>
            <h2 className="section-title">Shop Automotive Accessories</h2>
          </div>

          <div className="catalog-controls">
            <GlobalInput
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search parts, lights, electronics..."
              aria-label="Search products"
              leftIcon={<Search size={18} aria-hidden="true" />}
              containerClassName="!mb-0"
            />
          </div>
        </div>

        <GlobalTabs
          tabs={FILTER_TABS}
          activeId={activeCategory}
          onChange={(id) => setActiveCategory(id as CategoryFilter)}
        />

        {filtered.length > 0 ? (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState message="No products matched your filter. Try another category or search term." />
        )}
      </div>
    </section>
  );
}
