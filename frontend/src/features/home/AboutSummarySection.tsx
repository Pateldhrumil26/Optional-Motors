import { Award, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { GlobalCard } from '@/components/ui';

export function AboutSummarySection() {
  return (
    <section className="section about-section" id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-content">
            <span className="section-tag">About Optional Motors</span>
            <h2 className="section-title">
              Built for Drivers Who Never Settle for Stock
            </h2>
            <p>
              Optional Motors was founded with one mission: to bring
              track-inspired aesthetics, dependable electronics, and everyday
              driving comfort to modern car owners. Every item in our lineup is
              curated for durability, clean fitment, and standout style.
            </p>
            <p>
              Whether you are upgrading your headlights for clearer night
              visibility, protecting your cabin with precision-molded mats, or
              adding wireless CarPlay to your dashboard, we deliver quality gear
              straight to your garage.
            </p>
          </div>
          <div className="about-features">
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <ShieldCheck size={20} />
              </span>
              <h3>Tested Fitment</h3>
              <p>
                Curated accessories engineered for universal and popular vehicle
                platforms.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Truck size={20} />
              </span>
              <h3>Fast Delivery</h3>
              <p>
                Protected packaging and quick nationwide shipping right to your
                PIN code.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Award size={20} />
              </span>
              <h3>1-Year Warranty</h3>
              <p>
                Hassle-free replacement coverage on lighting and car electronics.
              </p>
            </GlobalCard>
            <GlobalCard variant="info" padding="md" hoverable className="feature-box">
              <span className="icon-badge" aria-hidden="true">
                <Wrench size={20} />
              </span>
              <h3>Expert Support</h3>
              <p>
                Real automotive specialists ready to help with installation
                questions.
              </p>
            </GlobalCard>
          </div>
        </div>
      </div>
    </section>
  );
}
