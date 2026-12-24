import { Link } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchBannersApi, type BannerItem } from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

const FALLBACK_SLIDES: BannerItem[] = [
  {
    id: 'slide-chandeliers',
    placement: 'hero',
    eyebrow: '2026 Saturn Light Atelier',
    title: 'Sculptural Crystal &',
    highlight: 'Statement Chandeliers',
    subtitle:
      'Brightness For Today & Tomorrow — hand-cut K9 crystal rings and cascading blown-glass chandeliers in brushed brass with 3CCT remote dimming.',
    image: '/images/products/sl-101.jpg',
    ctaLabel: 'Explore Chandeliers',
    ctaLink: '/products',
    category: 'Chandeliers',
    secondaryLabel: 'Shop All Lighting',
    secondaryLink: '/#products',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'slide-pendants',
    placement: 'hero',
    eyebrow: 'Contemporary Dining & Living',
    title: 'Minimalist 3CCT Linear &',
    highlight: 'Suspended Pendants',
    subtitle:
      'Switch effortlessly between 3000K warm evening glow, neutral white, and daylight clarity across dining tables and kitchen islands.',
    image: '/images/products/sl-102.jpg',
    ctaLabel: 'Explore Pendant Lights',
    ctaLink: '/products',
    category: 'Pendant Lights',
    secondaryLabel: 'View Sale Deals',
    secondaryLink: '/sale',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'slide-architectural',
    placement: 'hero',
    eyebrow: 'Architectural & Alabaster Series',
    title: 'Spanish Alabaster Sconces &',
    highlight: '48V Magnetic Tracks',
    subtitle:
      'Carved marble wall luminaires, UGR < 16 anti-glare COB downlights, and recessed magnetic track systems for residences and hotels.',
    image: '/images/products/sl-105.jpg',
    ctaLabel: 'Explore Architectural',
    ctaLink: '/products',
    category: 'Architectural & Track',
    secondaryLabel: 'Custom Lighting',
    secondaryLink: '/custom-lighting',
    sortOrder: 3,
    isActive: true,
  },
];

export function HeroSection() {
  const [slides, setSlides] = useState<BannerItem[]>(FALLBACK_SLIDES);
  const [activeIdx, setActiveIdx] = useState(0);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);

  useEffect(() => {
    void fetchBannersApi('hero')
      .then((list) => {
        if (list.length > 0) setSlides(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [activeIdx, slides.length]);

  const current = slides[activeIdx % slides.length];

  return (
    <section
      className="prestige-slideshow"
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured lighting collections slideshow"
    >
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`prestige-slide${idx === activeIdx % slides.length ? ' is-active' : ''}`}
          aria-hidden={idx !== activeIdx % slides.length}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="prestige-slide__media"
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
          <div className="prestige-slide__overlay" />
        </div>
      ))}

      <div className="container prestige-slideshow__inner">
        <div key={current.id} className="prestige-slide__content">
          <span className="prestige-slide__eyebrow">{current.eyebrow}</span>
          <h1 className="prestige-slide__title">
            {current.title}{' '}
            {current.highlight && <strong>{current.highlight}</strong>}
          </h1>
          <p className="prestige-slide__subtitle">{current.subtitle}</p>
          <div className="hero-cta-group">
            <Link
              to={(current.ctaLink || '/products') as '/products'}
              className="om-btn om-btn-lg prestige-btn-white"
              onClick={() =>
                setActiveCategory((current.category || 'All') as CategoryFilter)
              }
            >
              {current.ctaLabel}
            </Link>
            {current.secondaryLabel && (
              <a
                href={current.secondaryLink || '#products'}
                className="om-btn om-btn-lg prestige-btn-glass"
              >
                {current.secondaryLabel}
              </a>
            )}
          </div>
        </div>

        <div className="prestige-slideshow__controls">
          <div
            className="prestige-slideshow__dots"
            role="tablist"
            aria-label="Slide selector"
          >
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx % slides.length}
                aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                className={`prestige-dot${idx === activeIdx % slides.length ? ' is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="prestige-dot__fill" />
              </button>
            ))}
          </div>

          <div className="prestige-slideshow__arrows">
            <button
              type="button"
              className="prestige-arrow-btn"
              aria-label="Previous slide"
              onClick={() =>
                setActiveIdx(
                  (prev) => (prev - 1 + slides.length) % slides.length,
                )
              }
            >
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              className="prestige-arrow-btn"
              aria-label="Next slide"
              onClick={() => setActiveIdx((prev) => (prev + 1) % slides.length)}
            >
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
