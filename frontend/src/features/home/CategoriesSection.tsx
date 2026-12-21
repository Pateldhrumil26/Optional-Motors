import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { ProductCategory } from '@/types';

const FALLBACK_CATEGORIES: Array<{
  name: string;
  eyebrow: string;
  image: string;
}> = [
  { name: 'Chandeliers', eyebrow: 'Crystal & Duplex', image: '/images/products/sl-101.jpg' },
  { name: 'Pendant Lights', eyebrow: '3CCT Dining & Bar', image: '/images/products/sl-102.jpg' },
  { name: 'Wall Lights', eyebrow: 'Spanish Alabaster', image: '/images/products/sl-103.jpg' },
  { name: 'Table & Floor Lamps', eyebrow: 'Brass & Opal Glass', image: '/images/products/sl-104.jpg' },
  { name: 'Architectural & Track', eyebrow: '48V Magnetic & COB', image: '/images/products/sl-105.jpg' },
  { name: 'Outdoor Lights', eyebrow: 'IP65 Facade & Garden', image: '/images/products/sl-109.jpg' },
];

export function CategoriesSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const siteMasters = useStorefrontStore((s) => s.siteMasters);

  const categories =
    siteMasters?.categories && siteMasters.categories.length > 0
      ? siteMasters.categories.map((c, idx) => ({
          name: c.title,
          eyebrow: c.subtitle || 'Curated Collection',
          image: c.image || `/images/products/sl-${101 + (idx % 6)}.jpg`,
        }))
      : FALLBACK_CATEGORIES;

  const handleCategoryJump = (category: string) => {
    setActiveCategory(category as ProductCategory);
    const el = document.getElementById('products');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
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

        <div className="sl-carousel-wrap" data-reveal="">
          <button
            type="button"
            className="sl-carousel-btn sl-carousel-btn--prev"
            aria-label="Scroll categories left"
            onClick={() => scrollTrack(-1)}
          >
            <ChevronLeft size={18} strokeWidth={1.6} />
          </button>

          <div className="sl-carousel-track" ref={trackRef}>
            {categories.map(({ name, eyebrow, image }) => (
              <button
                key={name}
                type="button"
                className="collection-media-card group"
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

          <button
            type="button"
            className="sl-carousel-btn sl-carousel-btn--next"
            aria-label="Scroll categories right"
            onClick={() => scrollTrack(1)}
          >
            <ChevronRight size={18} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </section>
  );
}
