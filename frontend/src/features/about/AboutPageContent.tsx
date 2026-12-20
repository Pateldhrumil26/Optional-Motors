import { Link } from '@tanstack/react-router';
import {
  Award,
  CheckCircle2,
  Compass,
  Headphones,
  ShieldCheck,
} from 'lucide-react';
import { GlobalCard } from '@/components/ui';

export function AboutPageContent() {
  return (
    <div>
      <section className="page-hero">
        <div className="container" data-reveal="">
          <span className="section-tag">
            Our Heritage &amp; Photometric Craft
          </span>
          <h1 className="page-hero-title">
            Sculpted In Light. <strong>Crafted For Modern Architecture.</strong>
          </h1>
          <p className="page-hero-subtitle">
            Saturn Light is India&apos;s luxury destination for statement
            crystal chandeliers, 3CCT linear pendants, Spanish alabaster wall
            sconces, 48V magnetic track systems, and architectural facade
            illumination.
          </p>
          <div className="hero-cta-group">
            <Link to="/products" className="om-btn om-btn-primary om-btn-lg">
              Explore Lighting
            </Link>
            <Link to="/contact" className="om-btn om-btn-outline om-btn-lg">
              Book Consultation
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div className="about-content" data-reveal="">
            <span className="section-tag">Who We Are</span>
            <h2 className="section-title">
              Where Materiality Meets <strong>Pure Illumination</strong>
            </h2>
            <p>
              Founded by architectural lighting designers and luminaire
              engineers, Saturn Light brings gallery-grade decorative fixtures
              and precision technical lighting under one roof for residences,
              hospitality spaces, and modern workplaces.
            </p>
            <p>
              Every luminaire in our collection pairs noble finishes — brushed
              champagne brass, K9 optical crystal, carved alabaster, and
              anodized aluminum — with CRI 95+ flicker-free LED engines tested
              for Indian voltage conditions.
            </p>
            <div className="about-metrics">
              <GlobalCard variant="stats" padding="md">
                <span className="stat-value">12,500+</span>
                <span className="stat-label">Spaces Illuminated</span>
              </GlobalCard>
              <GlobalCard variant="stats" padding="md">
                <span className="stat-value">CRI 95+</span>
                <span className="stat-label">True-Color LEDs</span>
              </GlobalCard>
              <GlobalCard variant="stats" padding="md">
                <span className="stat-value">100%</span>
                <span className="stat-label">Crate-Safe Insured</span>
              </GlobalCard>
            </div>
          </div>

          <GlobalCard
            variant="info"
            padding="md"
            className="about-visual"
            data-reveal=""
          >
            <img
              src="/images/products/sl-101.jpg"
              alt="Saturn Light Aurelia Chandelier Studio Showcase"
              className="about-banner-img"
            />
            <div className="about-visual-caption">
              <span className="icon-badge" aria-hidden="true">
                <CheckCircle2 size={18} strokeWidth={1.5} />
              </span>
              <p>
                Every fixture is photometrically tested and shock-crated at our
                Ahmedabad lighting studio before nationwide dispatch.
              </p>
            </div>
          </GlobalCard>
        </div>
      </section>

      <section className="section about-pillars-section">
        <div className="container">
          <div className="section-header section-header--center" data-reveal="">
            <span className="section-tag">Our Standards</span>
            <h2 className="section-title">
              What Defines <strong>Every Luminaire</strong>
            </h2>
          </div>
          <div className="pillars-grid">
            <GlobalCard
              variant="info"
              padding="lg"
              hoverable
              className="feature-box"
              data-reveal=""
            >
              <span className="icon-badge" aria-hidden="true">
                <ShieldCheck size={19} strokeWidth={1.5} />
              </span>
              <h3>CRI 95+ Optics</h3>
              <p>
                High color-rendering LED arrays and UGR &lt; 16 anti-glare
                baffles that render marble, wood, and fabrics naturally.
              </p>
            </GlobalCard>
            <GlobalCard
              variant="info"
              padding="lg"
              hoverable
              className="feature-box"
              data-reveal=""
            >
              <span className="icon-badge" aria-hidden="true">
                <Compass size={19} strokeWidth={1.5} />
              </span>
              <h3>Architectural Advisory</h3>
              <p>
                Complimentary guidance on chandelier scaling, Kelvin color
                selection, and 48V magnetic ceiling layouts.
              </p>
            </GlobalCard>
            <GlobalCard
              variant="info"
              padding="lg"
              hoverable
              className="feature-box"
              data-reveal=""
            >
              <span className="icon-badge" aria-hidden="true">
                <Award size={19} strokeWidth={1.5} />
              </span>
              <h3>2-Year LED Warranty</h3>
              <p>
                Dependable replacement warranty across integrated LED modules
                and surge-protected drivers.
              </p>
            </GlobalCard>
            <GlobalCard
              variant="info"
              padding="lg"
              hoverable
              className="feature-box"
              data-reveal=""
            >
              <span className="icon-badge" aria-hidden="true">
                <Headphones size={19} strokeWidth={1.5} />
              </span>
              <h3>Electrician Concierge</h3>
              <p>
                Need canopy mounting or dimming assistance on site? Our lighting
                technicians are available 6 days a week.
              </p>
            </GlobalCard>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <GlobalCard
            variant="basic"
            padding="lg"
            className="cta-banner"
            data-reveal=""
          >
            <div>
              <span className="section-tag">Transform Your Space</span>
              <h2 className="section-title">
                Curate Your Ideal <strong>Lighting Scheme</strong>
              </h2>
              <p>
                Explore our complete collection of chandeliers, pendants, wall
                sconces, table lamps, magnetic tracks, and outdoor lighting.
              </p>
            </div>
            <Link to="/products" className="om-btn om-btn-primary om-btn-lg">
              Shop All Lighting
            </Link>
          </GlobalCard>
        </div>
      </section>
    </div>
  );
}
