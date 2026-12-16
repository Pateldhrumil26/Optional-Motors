import {
  Award,
  CheckCircle2,
  Headphones,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { GlobalButtonLink, GlobalCard } from '@/components/ui';

export function AboutPageContent() {
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="hero-eyebrow">
            Our Story &amp; Engineering Standards
          </span>
          <h1 className="page-hero-title">
            Driven by Craft. Built for Every Mile.
          </h1>
          <p className="page-hero-subtitle">
            Optional Motors is your trusted destination for high-performance
            automotive lighting, bespoke interior upgrades, aerodynamic exterior
            styling, and smart car electronics.
          </p>
          <div className="hero-cta-group">
            <GlobalButtonLink href="/#products" variant="primary" size="lg">
              Explore Products
            </GlobalButtonLink>
            <GlobalButtonLink href="/#contact" variant="outline" size="lg">
              Contact Our Team
            </GlobalButtonLink>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div className="about-content">
            <span className="section-tag">Who We Are</span>
            <h2 className="section-title">Beyond Factory Stock</h2>
            <p>
              Started by automotive enthusiasts and electrical engineers,
              Optional Motors bridges the gap between generic aftermarket parts
              and expensive OEM upgrades. We believe every driver deserves crisp
              night visibility, ergonomic cabin comfort, and reliable tech.
            </p>
            <p>
              Every accessory in our catalog undergoes strict quality checks for
              heat resistance, plug-and-play compatibility, and long-term
              durability on real roads.
            </p>
            <div className="about-metrics">
              <GlobalCard variant="stats" padding="sm">
                <span className="stat-value">15,000+</span>
                <span className="stat-label">Vehicles Upgraded</span>
              </GlobalCard>
              <GlobalCard variant="stats" padding="sm">
                <span className="stat-value">98.4%</span>
                <span className="stat-label">On-Time Delivery</span>
              </GlobalCard>
              <GlobalCard variant="stats" padding="sm">
                <span className="stat-value">100%</span>
                <span className="stat-label">Quality Inspected</span>
              </GlobalCard>
            </div>
          </div>

          <GlobalCard
            variant="info"
            padding="sm"
            radius="lg"
            className="about-visual"
          >
            <img
              src="/images/about/workshop.svg"
              alt="Optional Motors Workshop & QC Lab"
              className="about-banner-img"
            />
            <div className="about-visual-caption">
              <span className="icon-badge" aria-hidden="true">
                <CheckCircle2 size={20} />
              </span>
              <p>
                Every batch is bench-tested in Ahmedabad before nationwide
                dispatch.
              </p>
            </div>
          </GlobalCard>
        </div>
      </section>

      <section className="section about-pillars-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Our Standards</span>
              <h2 className="section-title">What Drives Every Product</h2>
            </div>
          </div>
          <div className="pillars-grid">
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <ShieldCheck size={20} />
              </span>
              <h3>Precision Fitment</h3>
              <p>
                Vehicle-tested harnesses, mounts, and laser-measured cabin liners
                for clean OEM-style integration.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Wrench size={20} />
              </span>
              <h3>Tested Durability</h3>
              <p>
                Thermal, vibration, and dust resistance verified for Indian
                highway and monsoon conditions.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Award size={20} />
              </span>
              <h3>1-Year Warranty</h3>
              <p>
                Hassle-free replacement coverage on all lighting and car
                electronics.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Headphones size={20} />
              </span>
              <h3>Garage Support</h3>
              <p>
                Need wiring or installation guidance? Our technicians are ready
                to assist you 6 days a week.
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
            radius="lg"
            className="cta-banner"
          >
            <div>
              <span className="section-tag">Ready to Upgrade?</span>
              <h2 className="section-title">
                Build Your Ideal Driving Setup Today
              </h2>
              <p>
                Browse our full lineup of lighting, interior, exterior, and
                smart car electronics.
              </p>
            </div>
            <GlobalButtonLink href="/#products" variant="primary" size="lg">
              Shop All Products
            </GlobalButtonLink>
          </GlobalCard>
        </div>
      </section>
    </div>
  );
}
