import { Link } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  secondaryLabel: string;
  category: CategoryFilter;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'slide-chandeliers',
    eyebrow: '2026 Saturn Atelier Collection',
    title: 'Sculptural Crystal &',
    highlight: 'Statement Chandeliers',
    subtitle:
      'Hand-cut K9 crystal rings and cascading blown-glass chandeliers in brushed champagne brass with 3CCT remote dimming.',
    image: '/images/products/sl-101.jpg',
    ctaLabel: 'Explore Chandeliers',
    secondaryLabel: 'Shop All Lighting',
    category: 'Chandeliers',
  },
  {
    id: 'slide-pendants',
    eyebrow: 'Contemporary Dining & Living',
    title: 'Minimalist 3CCT Linear &',
    highlight: 'Suspended Pendants',
    subtitle:
      'Switch effortlessly between 3000K warm evening glow, neutral white, and daylight clarity across dining tables and kitchen islands.',
    image: '/images/products/sl-102.jpg',
    ctaLabel: 'Explore Pendant Lights',
    secondaryLabel: 'View 2026 Lookbooks',
    category: 'Pendant Lights',
  },
  {
    id: 'slide-architectural',
    eyebrow: 'Architectural & Alabaster Series',
    title: 'Spanish Alabaster Sconces &',
    highlight: '48V Magnetic Tracks',
    subtitle:
      'Carved marble wall luminaires, UGR < 16 anti-glare COB downlights, and recessed magnetic track systems for residences and hotels.',
    image: '/images/products/sl-105.jpg',
    ctaLabel: 'Explore Architectural',
    secondaryLabel: 'Shop Best Sellers',
    category: 'Architectural & Track',
  },
];

export function HeroSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [activeIdx]);

  const current = SLIDES[activeIdx];

  return (
    <section
      className="prestige-slideshow"
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured lighting collections slideshow"
    >
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`prestige-slide${idx === activeIdx ? ' is-active' : ''}`}
          aria-hidden={idx !== activeIdx}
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
            {current.title} <strong>{current.highlight}</strong>
          </h1>
          <p className="prestige-slide__subtitle">{current.subtitle}</p>
          <div className="hero-cta-group">
            <Link
              to="/products"
              className="om-btn om-btn-lg prestige-btn-white"
              onClick={() => setActiveCategory(current.category)}
            >
              {current.ctaLabel}
            </Link>
            <a
              href="#products"
              className="om-btn om-btn-lg prestige-btn-glass"
              onClick={() => setActiveCategory('All')}
            >
              {current.secondaryLabel}
            </a>
          </div>
        </div>

        <div className="prestige-slideshow__controls">
          <div
            className="prestige-slideshow__dots"
            role="tablist"
            aria-label="Slide selector"
          >
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                className={`prestige-dot${idx === activeIdx ? ' is-active' : ''}`}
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
                  (prev) => (prev - 1 + SLIDES.length) % SLIDES.length,
                )
              }
            >
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              className="prestige-arrow-btn"
              aria-label="Next slide"
              onClick={() => setActiveIdx((prev) => (prev + 1) % SLIDES.length)}
            >
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
