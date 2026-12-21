import { Link } from '@tanstack/react-router';
import { Award, Compass, ShieldCheck, Sparkles, Truck, Zap } from 'lucide-react';
import { GlobalCard } from '@/components/ui';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const FALLBACK_MARQUEE_ITEMS = [
  'K9 Crystal Ring Chandeliers',
  '3CCT Linear Dining Pendants',
  'Carved Spanish Alabaster Sconces',
  '48V Nanoslim Magnetic Tracks',
  'UGR < 16 Anti-Glare COB Downlights',
  'IP65 Architectural Facade Washers',
  'CRI 95+ True-Color Illumination',
];

const FALLBACK_PILLARS = [
  {
    title: '2-Year LED Warranty',
    desc: 'Comprehensive warranty coverage on integrated LED arrays and flicker-free drivers across our collection.',
    icon: 'award',
  },
  {
    title: 'CRI 95+ Photometrics',
    desc: 'High color-rendering chips and anti-glare baffles engineered to enrich natural stone, wood, and textiles.',
    icon: 'shield',
  },
  {
    title: 'Lighting Design Advisory',
    desc: 'Architect & homeowner assistance with Kelvin temperature pairing, room lux sizing, and track layouts.',
    icon: 'compass',
  },
  {
    title: 'Crate-Safe Dispatch',
    desc: 'Multi-layer shock-insulated packaging shipped nationwide within 24–48 hours with transit replacement cover.',
    icon: 'truck',
  },
];

const FALLBACK_STORY = {
  eyebrow: 'Saturn Light',
  title: 'Architectural Luminaires & Bespoke Decorative Lighting.',
  highlight: 'Crafted For Modern Spaces.',
  paragraphs: [
    'We illuminate residences, duplex penthouses, boutique hotels, restaurants, and executive studios across India — from a single bedside alabaster sconce to a complete architectural lighting scheme.',
    'Every Saturn Light luminaire pairs timeless materials — solid brushed brass, hand-cut crystal, natural Spanish alabaster, and die-cast aluminum — with high-CRI flicker-free LED optics.',
  ],
  stats: [
    { value: '45+', label: 'Years Lighting Craft' },
    { value: '500+', label: 'Curated Luminaires' },
    { value: 'CRI 95+', label: 'True-Color Optics' },
    { value: '2-Year', label: 'LED & Driver Warranty' },
  ],
};

function getPillarIcon(name: string) {
  switch (name?.toLowerCase()) {
    case 'shield':
      return ShieldCheck;
    case 'compass':
      return Compass;
    case 'truck':
      return Truck;
    case 'zap':
      return Zap;
    case 'sparkles':
      return Sparkles;
    default:
      return Award;
  }
}

export function AboutSummarySection() {
  const storeSettings = useStorefrontStore((s) => s.storeSettings);

  const pillars =
    storeSettings?.whyChooseUs && storeSettings.whyChooseUs.length > 0
      ? storeSettings.whyChooseUs
      : FALLBACK_PILLARS;

  const marqueeItems =
    storeSettings?.marqueeItems && storeSettings.marqueeItems.length > 0
      ? storeSettings.marqueeItems
      : FALLBACK_MARQUEE_ITEMS;

  const story = storeSettings?.brandStory?.title
    ? storeSettings.brandStory
    : FALLBACK_STORY;

  return (
    <>
      {/* Ankur Lighting "Why Choose Us" Pillar Showcase */}
      <section className="section bordered-section" id="why-choose-us">
        <div className="container">
          <div className="section-header section-header--center" data-reveal="">
            <span className="section-tag">
              The {storeSettings?.brandName || 'Saturn'} Standard
            </span>
            <h2 className="section-title">
              Why <strong>Choose Us</strong>
            </h2>
          </div>

          <div className="pillars-grid">
            {pillars.map(({ title, desc, icon }, idx) => {
              const Icon = getPillarIcon(icon);
              return (
                <GlobalCard
                  key={title}
                  variant="info"
                  padding="lg"
                  hoverable
                  className="feature-box"
                  data-reveal=""
                  style={{
                    ['--reveal-delay' as string]: `${idx * 70}ms`,
                  }}
                >
                  <span className="icon-badge" aria-hidden="true">
                    <Icon size={19} strokeWidth={1.5} />
                  </span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </GlobalCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ankur Lighting Infinite Scrolling Marquee (scrolling-content) */}
      <section
        className="prestige-marquee-section"
        aria-label="Lighting craft highlights"
      >
        <div className="prestige-marquee-track">
          {[0, 1].map((loopIdx) => (
            <div
              className="prestige-marquee-group"
              key={loopIdx}
              aria-hidden={loopIdx === 1}
            >
              {marqueeItems.map((text) => (
                <span className="prestige-marquee-item" key={text}>
                  <span>{text}</span>
                  <span className="prestige-marquee-dot" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Ankur Lighting Editorial Heritage & Facts Block (bst) */}
      <section className="section bst-section" id="about">
        <div className="container">
          <div className="bst-grid">
            <div data-reveal="">
              <p className="bst-eyebrow">{story.eyebrow}</p>
              <h2 className="bst-title">
                {story.title}{' '}
                {story.highlight && <strong>{story.highlight}</strong>}
              </h2>
              <div className="bst-body">
                {story.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {story.stats && story.stats.length > 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                    gap: '0.85rem',
                    marginTop: '1.35rem',
                  }}
                >
                  {story.stats.map((st) => (
                    <div
                      key={st.label}
                      style={{
                        border: '1px solid var(--border-color)',
                        padding: '0.65rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 700,
                          color: 'var(--brand-blue)',
                        }}
                      >
                        {st.value}
                      </div>
                      <div
                        style={{
                          fontSize: '0.74rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginTop: '1.65rem' }}>
                <Link to="/about" className="section-link">
                  Discover {storeSettings?.brandName || 'Saturn Light'} &rarr;
                </Link>
              </div>
            </div>

            <div className="bst-facts" data-reveal="">
              <div className="bst-fact">
                <p className="bst-fact__label">Photometric QC</p>
                <p className="bst-fact__body">
                  100% pre-dispatch bench testing for CRI 95+ color fidelity,
                  flicker-free dimming, and driver stability.
                </p>
              </div>
              <div className="bst-fact">
                <p className="bst-fact__label">Lighting Studio</p>
                <p className="bst-fact__body">
                  {storeSettings?.address ||
                    'VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415'}
                  . {storeSettings?.hours || 'Monday to Saturday, 10:00 AM – 8:00 PM.'}
                </p>
              </div>
              <div className="bst-fact">
                <p className="bst-fact__label">The Range</p>
                <p className="bst-fact__body">
                  Chandeliers, pendants &amp; alabaster sconces; 48V magnetic
                  tracks &amp; anti-glare COB downlights; outdoor &amp; facade
                  luminaires.
                </p>
              </div>
              <div className="bst-fact">
                <p className="bst-fact__label">Beyond Supply</p>
                <p className="bst-fact__body">
                  Room sizing &amp; Kelvin advisory, architect BOQ schedules,
                  custom suspension drop lengths, and 2-year warranty support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
