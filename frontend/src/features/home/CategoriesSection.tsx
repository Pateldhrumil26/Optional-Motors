import { ArrowRight } from 'lucide-react';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { ProductCategory } from '@/types';

const CATEGORIES: Array<{
  name: ProductCategory;
  eyebrow: string;
  image: string;
}> = [
  {
    name: 'Chandeliers',
    eyebrow: 'Crystal & Duplex',
    image: '/images/products/sl-101.jpg',
  },
  {
    name: 'Pendant Lights',
    eyebrow: '3CCT Dining & Bar',
    image: '/images/products/sl-102.jpg',
  },
  {
    name: 'Wall Lights',
    eyebrow: 'Spanish Alabaster',
    image: '/images/products/sl-103.jpg',
  },
  {
    name: 'Table & Floor Lamps',
    eyebrow: 'Brass & Opal Glass',
    image: '/images/products/sl-104.jpg',
  },
  {
    name: 'Architectural & Track',
    eyebrow: '48V Magnetic & COB',
    image: '/images/products/sl-105.jpg',
  },
  {
    name: 'Outdoor Lights',
    eyebrow: 'IP65 Facade & Garden',
    image: '/images/products/sl-109.jpg',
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
    <section
      className="section categories-section bordered-section"
      id="categories"
    >
      <div className="container">
        <div className="section-header section-header--center" data-reveal="">
          <span className="section-tag">Curated Luminaires</span>
          <h2 className="section-title">
            Shop By <strong>Category</strong>
          </h2>
        </div>

        <div className="category-cards-grid">
          {CATEGORIES.map(({ name, eyebrow, image }, idx) => (
            <button
              key={name}
              type="button"
              className="collection-media-card group"
              data-reveal=""
              style={{
                ['--reveal-delay' as string]: `${idx * 60}ms`,
              }}
              onClick={() => handleCategoryJump(name)}
            >
              <img
                src={image}
                alt={name}
                loading="lazy"
                className="collection-media-card__img"
              />
              <span className="collection-media-card__overlay" />
              <div className="collection-media-card__content">
                <span className="collection-media-card__sub">{eyebrow}</span>
                <h3 className="collection-media-card__title">{name}</h3>
                <span className="collection-media-card__cta">
                  Explore <ArrowRight size={12} strokeWidth={1.6} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
