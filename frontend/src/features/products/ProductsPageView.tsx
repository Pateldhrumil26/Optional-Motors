import { Link } from '@tanstack/react-router';
import { BookOpen, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  EmptyState,
  GlobalAlert,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalInput,
  GlobalSelect,
  GlobalTabs,
  Skeleton,
} from '@/components/ui';
import { fetchProducts } from '@/services/storefront.service';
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

export function ProductsPageView() {
  const activeCategory = useStorefrontStore((s) => s.activeCategory);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);
  const masterCategories = useStorefrontStore((s) => s.siteMasters?.categories);

  const dynamicTabs = useMemo(() => {
    if (masterCategories && masterCategories.length > 0) {
      return [
        { id: 'All', label: 'All' },
        ...masterCategories.map((c) => ({ id: c.title, label: c.title })),
      ];
    }
    return FILTER_TABS;
  }, [masterCategories]);

  const [products, setProducts] = useState<Product[]>([]);
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void fetchProducts()
      .then((list) => setProducts(list))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Failed to load products',
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Collections' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem', marginBottom: '2rem' }}
          data-reveal=""
        >
          <span className="section-tag">Saturn Light Gallery</span>
          <h1 className="section-title">
            {activeCategory === 'All' ? (
              <>
                All <strong>Lighting Collections</strong>
              </>
            ) : (
              <>
                Explore <strong>{activeCategory}</strong>
              </>
            )}
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.85rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '1.25rem',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border-color)',
          }}
          data-reveal=""
        >
          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <GlobalInput
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chandeliers, 3CCT pendants, alabaster sconces, magnetic tracks..."
              aria-label="Search lighting products"
              leftIcon={
                <Search size={17} strokeWidth={1.5} aria-hidden="true" />
              }
            />
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
              }}
            >
              {filtered.length}{' '}
              {filtered.length === 1 ? 'Luminaire' : 'Luminaires'}
            </span>
            <div style={{ width: 210 }}>
              <GlobalSelect
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={[
                  { value: 'featured', label: 'Featured First' },
                  { value: 'price-asc', label: 'Price: Low to High' },
                  { value: 'price-desc', label: 'Price: High to Low' },
                ]}
              />
            </div>
            <Link to="/catalog">
              <GlobalButton
                variant="outline"
                leftIcon={<BookOpen size={15} strokeWidth={1.5} />}
              >
                Catalogues
              </GlobalButton>
            </Link>
          </div>
        </div>

        <GlobalTabs
          tabs={dynamicTabs}
          activeId={activeCategory}
          onChange={(id) => setActiveCategory(id as CategoryFilter)}
        />

        {error && (
          <div style={{ margin: '1rem 0' }}>
            <GlobalAlert tone="danger">{error}</GlobalAlert>
          </div>
        )}

        {loading ? (
          <div className="product-grid" style={{ marginTop: '1.25rem' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} height="340px" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState message="No luminaires matched your filter. Try another category or search term." />
        )}
      </div>
    </section>
  );
}
