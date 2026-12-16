import { Car, Monitor, Sun, Wrench, Zap } from 'lucide-react';
import { GlobalCard } from '@/components/ui';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { ProductCategory } from '@/types';

const CATEGORIES: Array<{
  name: ProductCategory;
  desc: string;
  Icon: typeof Wrench;
}> = [
  {
    name: 'Car Accessories',
    desc: 'Tire inflators, organizers & daily road essentials',
    Icon: Wrench,
  },
  {
    name: 'Interior Accessories',
    desc: 'Nappa seat covers, 3D TPE floor mats & cabin trim',
    Icon: Car,
  },
  {
    name: 'Exterior Accessories',
    desc: 'Forged carbon spoilers, diffusers & aero styling',
    Icon: Zap,
  },
  {
    name: 'Lighting',
    desc: 'ProBeam LED headlights & fiber-optic ambient kits',
    Icon: Sun,
  },
  {
    name: 'Car Electronics',
    desc: 'Wireless CarPlay displays & 4K dual dash cams',
    Icon: Monitor,
  },
];

export function CategoriesSection() {
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);

  const handleCategoryJump = (category: ProductCategory) => {
    setActiveCategory(category);
    const el = document.getElementById('products');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="section categories-section" id="categories">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-tag">Browse By Department</span>
            <h2 className="section-title">Shop by Category</h2>
          </div>
          <a href="#products" className="section-link">
            Explore All Parts &rarr;
          </a>
        </div>

        <div className="category-cards-grid">
          {CATEGORIES.map(({ name, desc, Icon }) => (
            <GlobalCard
              key={name}
              variant="info"
              padding="md"
              hoverable
              className="category-card"
              role="button"
              tabIndex={0}
              onClick={() => handleCategoryJump(name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCategoryJump(name);
                }
              }}
            >
              <span className="icon-badge" aria-hidden="true">
                <Icon size={22} />
              </span>
              <h3>{name}</h3>
              <p>{desc}</p>
            </GlobalCard>
          ))}
        </div>
      </div>
    </section>
  );
}
