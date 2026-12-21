import { Link } from '@tanstack/react-router';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlobalCard } from '@/components/ui';
import {
  fetchBannersApi,
  fetchBlogsApi,
  fetchStoreSettingsApi,
  type BannerItem,
  type BlogPostItem,
  type ShowroomItem,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

const FALLBACK_SPACES: BannerItem[] = [
  {
    id: 'space-home',
    placement: 'space-home',
    eyebrow: 'Residential Spaces',
    title: 'Curated Illumination For',
    highlight: 'Modern Homes',
    subtitle:
      'Layer statement chandeliers, alabaster sconces, and brass floor lamps for warm living rooms and bedrooms.',
    image: '/images/products/sl-106.jpg',
    ctaLabel: 'Explore Home Lights',
    ctaLink: '/products',
    category: 'Chandeliers',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'space-hosp',
    placement: 'space-hospitality',
    eyebrow: 'Hospitality & Dining',
    title: 'Atmospheric Luminaires For',
    highlight: 'Hotels & Restaurants',
    subtitle:
      'High-CRI warm-dim fixtures built for boutique hotel lobbies, duplex stairwells, and fine-dining spaces.',
    image: '/images/products/sl-103.jpg',
    ctaLabel: 'Explore Hospitality',
    ctaLink: '/products',
    category: 'Wall Lights',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'space-comm',
    placement: 'space-commercial',
    eyebrow: 'Commercial & Architecture',
    title: 'Precision Tracks & Optics For',
    highlight: 'Studios & Offices',
    subtitle:
      '48V Nanoslim magnetic track systems and deep-baffle anti-glare COB downlights for galleries and workspaces.',
    image: '/images/products/sl-108.jpg',
    ctaLabel: 'Explore Commercial',
    ctaLink: '/products',
    category: 'Architectural & Track',
    sortOrder: 1,
    isActive: true,
  },
];

export function SpaceSpotlightsSection() {
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const storeSettings = useStorefrontStore((s) => s.storeSettings);
  const [spaceBanners, setSpaceBanners] = useState<BannerItem[]>(FALLBACK_SPACES);
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [showrooms, setShowrooms] = useState<ShowroomItem[]>([]);

  useEffect(() => {
    void fetchBannersApi()
      .then((all) => {
        const spaces = all.filter((b) => b.placement !== 'hero');
        if (spaces.length > 0) setSpaceBanners(spaces);
      })
      .catch(() => {});

    void fetchBlogsApi()
      .then((list) => setBlogs(list.slice(0, 3)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (storeSettings?.showrooms && storeSettings.showrooms.length > 0) {
      setShowrooms(storeSettings.showrooms);
      return;
    }
    void fetchStoreSettingsApi()
      .then((s) => {
        if (s.showrooms && s.showrooms.length > 0) setShowrooms(s.showrooms);
      })
      .catch(() => {});
  }, [storeSettings]);

  const partners = storeSettings?.partners || [];

  return (
    <>
      {/* Ankur-Style Space Spotlights */}
      <section className="section bordered-section" id="spaces">
        <div className="container">
          <div className="section-header section-header--center" data-reveal="">
            <span className="section-tag">Illuminating Every Environment</span>
            <h2 className="section-title">
              Shop By <strong>Space</strong>
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {spaceBanners.map((b) => (
              <div
                key={b.id}
                className="prestige-banner"
                style={{ minHeight: 330 }}
                data-reveal=""
              >
                <img
                  src={b.image}
                  alt={b.title}
                  className="prestige-banner__img"
                  loading="lazy"
                />
                <div className="prestige-banner__overlay" />
                <div className="prestige-banner__content" style={{ padding: '2rem 1.5rem' }}>
                  <span className="prestige-banner__eyebrow">{b.eyebrow}</span>
                  <h3 className="prestige-banner__title" style={{ fontSize: '1.35rem' }}>
                    {b.title} {b.highlight && <strong>{b.highlight}</strong>}
                  </h3>
                  <p className="prestige-banner__desc" style={{ fontSize: '0.84rem', marginBottom: '1rem' }}>
                    {b.subtitle}
                  </p>
                  <Link
                    to={(b.ctaLink || '/products') as '/products'}
                    className="om-btn om-btn-sm prestige-btn-white"
                    onClick={() =>
                      setActiveCategory((b.category || 'All') as CategoryFilter)
                    }
                  >
                    {b.ctaLabel}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Showrooms (Managed live from Admin Store Settings) */}
      {showrooms.length > 0 && (
        <section className="section bordered-section" id="showrooms">
          <div className="container">
            <div className="section-header section-header--center" data-reveal="">
              <span className="section-tag">Experience In Person</span>
              <h2 className="section-title">
                Visit Our <strong>Showrooms</strong>
              </h2>
            </div>

            <div className="reviews-grid">
              {showrooms.map((sr, idx) => (
                <GlobalCard key={idx} variant="info" padding="lg" hoverable data-reveal="">
                  <h3
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      letterSpacing: '0.1em',
                      color: 'var(--brand-blue)',
                      marginBottom: '0.55rem',
                    }}
                  >
                    {sr.name}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.45rem', marginBottom: '0.45rem' }}>
                    <MapPin size={15} style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{sr.address}</span>
                  </p>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.45rem', marginBottom: '0.35rem' }}>
                    <Phone size={14} style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{sr.phone}</span>
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {sr.hours}
                  </p>
                  {sr.mapUrl && (
                    <a
                      href={sr.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="prestige-link"
                      style={{ marginTop: '0.65rem', display: 'inline-flex' }}
                    >
                      Get Direction <ArrowRight size={12} />
                    </a>
                  )}
                </GlobalCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Our Partners (Managed live from Admin Store Settings) */}
      {partners.length > 0 && (
        <section className="section bordered-section" id="partners">
          <div className="container">
            <div className="section-header section-header--center" data-reveal="">
              <span className="section-tag">Trusted Nationwide</span>
              <h2 className="section-title">
                Our <strong>Partners &amp; Clients</strong>
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '0.85rem',
              }}
              data-reveal=""
            >
              {partners.map((partner, idx) => (
                <div
                  key={`${partner.name}-${idx}`}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem 0.9rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    background: 'var(--surface-card)',
                    minHeight: 76,
                  }}
                >
                  {partner.logoUrl ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      style={{ maxHeight: 34, maxWidth: '100%', objectFit: 'contain', marginBottom: 4 }}
                      loading="lazy"
                    />
                  ) : (
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        letterSpacing: '0.06em',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {partner.name}
                    </span>
                  )}
                  {partner.sector && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {partner.sector}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Articles / Lighting Guides (Managed live from Admin Blogs CMS) */}
      {blogs.length > 0 && (
        <section className="section bordered-section" id="guides">
          <div className="container">
            <div className="section-header section-header--center" data-reveal="">
              <span className="section-tag">Saturn Light Journal</span>
              <h2 className="section-title">
                Featured <strong>Articles &amp; Guides</strong>
              </h2>
            </div>

            <div className="sl-blog-grid">
              {blogs.map((post) => (
                <Link
                  key={post.id}
                  to="/blogs/$slug"
                  params={{ slug: post.slug }}
                  className="sl-blog-card"
                  data-reveal=""
                >
                  <div className="sl-blog-card__media">
                    <img src={post.coverImage} alt={post.title} loading="lazy" />
                  </div>
                  <div className="sl-blog-card__body">
                    <span className="sl-blog-card__meta">{post.category}</span>
                    <h3 className="sl-blog-card__title">{post.title}</h3>
                    <p className="sl-blog-card__excerpt">{post.excerpt}</p>
                    <span className="prestige-link" style={{ width: 'fit-content', marginTop: '0.35rem' }}>
                      Read More <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="section-cta-center" data-reveal="">
              <Link to="/blogs" className="om-btn om-btn-outline om-btn-md">
                View All Articles
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
