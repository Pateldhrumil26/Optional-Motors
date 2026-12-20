import { Link } from '@tanstack/react-router';
import { Award, Compass, ShieldCheck, Truck } from 'lucide-react';
import { GlobalCard } from '@/components/ui';

const MARQUEE_ITEMS = [
  'K9 Crystal Ring Chandeliers',
  '3CCT Linear Dining Pendants',
  'Carved Spanish Alabaster Sconces',
  '48V Nanoslim Magnetic Tracks',
  'UGR < 16 Anti-Glare COB Downlights',
  'IP65 Architectural Facade Washers',
  'CRI 95+ True-Color Illumination',
];

const PILLARS = [
  {
    title: '2-Year LED Warranty',
    desc: 'Comprehensive warranty coverage on integrated LED arrays and flicker-free drivers across our collection.',
    Icon: Award,
  },
  {
    title: 'CRI 95+ Photometrics',
    desc: 'High color-rendering chips and anti-glare baffles engineered to enrich natural stone, wood, and textiles.',
    Icon: ShieldCheck,
  },
  {
    title: 'Lighting Design Advisory',
    desc: 'Architect & homeowner assistance with Kelvin temperature pairing, room lux sizing, and track layouts.',
    Icon: Compass,
  },
  {
    title: 'Crate-Safe Dispatch',
    desc: 'Multi-layer shock-insulated packaging shipped nationwide within 24–48 hours with transit replacement cover.',
    Icon: Truck,
  },
];

export function AboutSummarySection() {
  return (
    <>
      {/* Ankur Lighting "Why Choose Us" 4-Pillar Showcase */}
      <section className="section bordered-section" id="why-choose-us">
        <div className="container">
          <div className="section-header section-header--center" data-reveal="">
            <span className="section-tag">The Saturn Standard</span>
            <h2 className="section-title">
              Why <strong>Choose Us</strong>
            </h2>
          </div>

          <div className="pillars-grid">
            {PILLARS.map(({ title, desc, Icon }, idx) => (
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
            ))}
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
              {MARQUEE_ITEMS.map((text) => (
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
              <p className="bst-eyebrow">Saturn Light</p>
              <h2 className="bst-title">
                Architectural Luminaires &amp; Bespoke Decorative Lighting.{' '}
                <strong>Crafted For Modern Spaces.</strong>
              </h2>
              <div className="bst-body">
                <p>
                  We illuminate residences, duplex penthouses, boutique hotels,
                  restaurants, and executive studios across India — from a
                  single bedside alabaster sconce to a complete architectural
                  lighting scheme.
                </p>
                <p>
                  Every Saturn Light luminaire pairs timeless materials —
                  solid brushed brass, hand-cut crystal, natural Spanish
                  alabaster, and die-cast aluminum — with high-CRI flicker-free
                  LED optics.
                </p>
              </div>
              <div style={{ marginTop: '1.65rem' }}>
                <Link to="/about" className="section-link">
                  Discover Saturn Light &rarr;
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
                  Plot 42, Design &amp; Lighting Precinct, SG Highway,
                  Ahmedabad. Monday to Saturday, 10:00 AM – 8:00 PM.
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
