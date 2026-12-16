import { GlobalButtonLink } from '@/components/ui';

export function HeroSection() {
  return (
    <section className="hero" id="home">
      <div className="hero-overlay" />
      <div className="container hero-content">
        <span className="hero-eyebrow">Precision Automotive Upgrades</span>
        <h1 className="hero-title">Upgrade Your Drive with Optional Motors</h1>
        <p className="hero-subtitle">
          Discover engineered car accessories, high-output LED lighting, custom
          interior styling, aerodynamic exterior parts, and smart car
          electronics built for enthusiasts.
        </p>
        <div className="hero-cta-group">
          <GlobalButtonLink href="#products" variant="primary" size="lg">
            Shop Now
          </GlobalButtonLink>
          <GlobalButtonLink href="#featured" variant="outline" size="lg">
            Explore Featured
          </GlobalButtonLink>
        </div>
        <div className="hero-stats">
          <div className="stat-item">
            <span className="stat-value">500+</span>
            <span className="stat-label">OEM &amp; Aftermarket Parts</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">4.9/5</span>
            <span className="stat-label">Driver Rating</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">24h</span>
            <span className="stat-label">Express Dispatch</span>
          </div>
        </div>
      </div>
    </section>
  );
}
