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
  { id: 'Car Accessories', label: 'Car Accessories' },
  { id: 'Interior Accessories', label: 'Interior Accessories' },
  { id: 'Exterior Accessories', label: 'Exterior Accessories' },
  { id: 'Lighting', label: 'Lighting' },
  { id: 'Car Electronics', label: 'Car Electronics' },
];

export function ProductsPageView() {
  const activeCategory = useStorefrontStore((s) => s.activeCategory);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);
  const masterCategories = useStorefrontStore((s) => s.siteMasters?.categories);
  const masterCatalogs = useStorefrontStore((s) => s.siteMasters?.catalogs);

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
  const [selectedCatalog, setSelectedCatalog] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void fetchProducts()
      .then((list) => setProducts(list))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load products'),
      )
      .finally(() => setLoading(false));
  }, []);

  const activeCatalogProductIds = useMemo(() => {
    if (selectedCatalog === 'all' || !masterCatalogs) return null;
    const cat = masterCatalogs.find((c) => c.id === selectedCatalog);
    const raw = cat?.data?.productIds;
    if (!Array.isArray(raw)) return new Set<string>();
    return new Set(raw.filter((id): id is string => typeof id === 'string'));
  }, [selectedCatalog, masterCatalogs]);

  const filtered = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCatalog =
        !activeCatalogProductIds || activeCatalogProductIds.has(item.id);
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term);
      return matchesCatalog && matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, activeCatalogProductIds, activeCategory, searchQuery, sortBy]);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Products' }]}
        />

        <div className="section-header catalog-header" style={{ marginTop: '0.75rem' }}>
          <div>
            <span className="section-tag">Products &amp; Catalog</span>
            <h1 className="section-title">All Automotive Products</h1>
          </div>

          <div
            className="catalog-controls"
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', width: '100%' }}
          >
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <GlobalInput
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parts, lights, electronics..."
                aria-label="Search products"
                leftIcon={<Search size={18} aria-hidden="true" />}
              />
            </div>
            {masterCatalogs && masterCatalogs.length > 0 && (
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <GlobalSelect
                  aria-label="Filter by catalog"
                  value={selectedCatalog}
                  onChange={(e) => setSelectedCatalog(e.target.value)}
                  options={[
                    { value: 'all', label: `All Catalogs (${products.length})` },
                    ...masterCatalogs.map((c) => {
                      const count = Array.isArray(c.data?.productIds)
                        ? c.data.productIds.length
                        : 0;
                      return {
                        value: c.id,
                        label: `${c.title} (${count})`,
                      };
                    }),
                  ]}
                />
              </div>
            )}
            <div style={{ flex: '1 1 170px', minWidth: 0 }}>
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
              <GlobalButton variant="outline" leftIcon={<BookOpen size={16} />}>
                View Catalogs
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
            {Array.from({ length: 6 }).map((_, i) => (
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
          <EmptyState message="No products matched your filter. Try another category or search term." />
        )}
      </div>
    </section>
  );
}
