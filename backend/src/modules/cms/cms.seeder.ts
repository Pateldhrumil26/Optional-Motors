import { logger } from '@/config/logger';
import { Banner } from '@/modules/cms/banner.model';
import { BlogPost } from '@/modules/cms/blog.model';
import { Project } from '@/modules/cms/project.model';
import { StoreSettings } from '@/modules/cms/storeSettings.model';

export async function seedCms(): Promise<void> {
  // 1. Store Settings singleton
  const existingSettings = await StoreSettings.findOne({ key: 'default' });
  if (!existingSettings) {
    await StoreSettings.create({
      key: 'default',
      brandName: 'Saturn Light',
      tagline: 'Brightness For Today & Tomorrow',
      announcementMessages: [
        'Saturn Light — Brightness For Today & Tomorrow • Free Insured Delivery Over ₹2,999',
        'Use Code SATURN10 for Instant Savings • 2-Year LED Warranty Across India',
        'Luxury Chandeliers, 3CCT Pendants & 48V Magnetic Tracks • Studio Dispatch',
      ],
      promoCode: 'SATURN10',
      freeShippingThreshold: 2999,
      phone: '+91 97261 52534',
      whatsapp: '919726152534',
      email: 'support@saturnlight.com',
      hours: 'Mon–Sat, 10:00 AM – 8:00 PM IST',
      address:
        'VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415',
      mapUrl: 'https://maps.google.com/?q=Vishala+Estate+Kathwada+GIDC+Odhav+Ahmedabad+Gujarat+382415',
      showrooms: [
        {
          name: 'Ahmedabad Flagship Studio',
          address:
            'VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415',
          phone: '+91 97261 52534',
          hours: 'Mon–Sat, 10:00 AM – 8:00 PM IST',
          mapUrl: 'https://maps.google.com/?q=Vishala+Estate+Kathwada+GIDC+Odhav+Ahmedabad+Gujarat+382415',
        },
        {
          name: 'Mumbai Trade Gallery',
          address:
            'Suite 18, Raghuvanshi Mills Design Quarter, Lower Parel, Mumbai 400013',
          phone: '+91 98765 43211',
          hours: 'Tue–Sun, 10:30 AM – 7:30 PM IST',
          mapUrl: 'https://maps.google.com/?q=Lower+Parel+Mumbai+400013',
        },
        {
          name: 'Bengaluru Experience Center',
          address:
            '774, 100 Feet Road, Indiranagar Stage 2, Bengaluru, Karnataka 560038',
          phone: '+91 98765 43212',
          hours: 'Mon–Sat, 10:00 AM – 8:00 PM IST',
          mapUrl: 'https://maps.google.com/?q=Indiranagar+Bengaluru+560038',
        },
      ],
    });
    logger.info('Seeded Saturn Light Store Settings');
  }

  // 2. Hero Slides & Editorial Space Banners
  const bannerCount = await Banner.countDocuments();
  if (bannerCount === 0) {
    await Banner.insertMany([
      {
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
      {
        placement: 'space-home',
        eyebrow: 'Residential Spaces',
        title: 'Curated Illumination For',
        highlight: 'Modern Homes',
        subtitle:
          'Layer statement chandeliers, carved alabaster wall sconces, and sculpted floor lamps for warm, welcoming living rooms and bedrooms.',
        image: '/images/products/sl-106.jpg',
        ctaLabel: 'Explore Home Lights',
        ctaLink: '/products',
        category: 'Chandeliers',
        sortOrder: 1,
        isActive: true,
      },
      {
        placement: 'space-hospitality',
        eyebrow: 'Hospitality & Dining',
        title: 'Atmospheric Luminaires For',
        highlight: 'Hotels & Restaurants',
        subtitle:
          'High-CRI warm-dim fixtures built for boutique hotel lobbies, duplex stairwells, fine-dining rooms, and spa lounges.',
        image: '/images/products/sl-103.jpg',
        ctaLabel: 'Explore Hospitality',
        ctaLink: '/products',
        category: 'Wall Lights',
        sortOrder: 1,
        isActive: true,
      },
      {
        placement: 'space-commercial',
        eyebrow: 'Commercial & Architecture',
        title: 'Precision Tracks & Optics For',
        highlight: 'Studios & Offices',
        subtitle:
          '48V Nanoslim magnetic track systems and deep-baffle anti-glare COB downlights engineered for galleries, retail flagships, and workspaces.',
        image: '/images/products/sl-108.jpg',
        ctaLabel: 'Explore Commercial',
        ctaLink: '/products',
        category: 'Architectural & Track',
        sortOrder: 1,
        isActive: true,
      },
    ]);
    logger.info('Seeded Saturn Light Hero & Space Banners');
  }

  // 3. Featured Blogs / Lighting Guides
  const blogCount = await BlogPost.countDocuments();
  if (blogCount === 0) {
    await BlogPost.insertMany([
      {
        title: 'How to Choose the Right Chandelier Size for Double-Height Foyers',
        slug: 'choose-chandelier-size-double-height-foyers',
        category: 'Design Guide',
        excerpt:
          'Practical room-proportion formulas, ceiling drop heights, and Kelvin pairing tips from Saturn Light studio specialists.',
        coverImage: '/images/products/sl-106.jpg',
        author: 'Saturn Light Studio',
        status: 'published',
        featured: true,
        content: `<h2>Proportion First, Drama Second</h2><p>In a double-height staircase or lobby, a fixture that looks large in a showroom can vanish against tall plaster walls. As a rule of thumb, add your foyer length and width in feet to estimate the ideal chandelier diameter in inches.</p><h2>Choosing Suspension Drop Height</h2><ul><li>Keep the lowest glass globe at least 7.5 to 8 feet above the ground floor landing.</li><li>For dramatic duplexes, stagger globes across two-thirds of the vertical volume so light cascades naturally to upper corridors.</li></ul><h2>Warm Color Temperature (2700K–3000K)</h2><p>Blown amber and smoked glass diffusers sing at 2700K–3000K, turning stone and travertine walls into a serene sculptural centerpiece.</p>`,
      },
      {
        title: '48V Magnetic Track Lighting vs Recessed COB Downlights',
        slug: 'magnetic-track-lighting-vs-cob-downlights',
        category: 'Architectural',
        excerpt:
          'Understand when to specify ultra-slim 48V magnetic tracks, linear diffusers, and UGR < 16 anti-glare downlights in modern ceilings.',
        coverImage: '/images/products/sl-105.jpg',
        author: 'Saturn Architectural Team',
        status: 'published',
        featured: true,
        content: `<h2>Flexibility Meets Minimalism</h2><p>48V Nanoslim magnetic track systems allow architects to mix ambient linear bars, adjustable gimbal spotlights, and pendant drops on a single flush ceiling channel — and reposition them effortlessly as art or furniture moves.</p><h2>Where Deep-Recessed COBs Shine</h2><ul><li>Corridors, wardrobes, and open kitchens where calm, glare-free pools of light are desired.</li><li>Specify UGR &lt; 16 champagne or black reflector baffles with CRI 95+ chips for true marble and timber color fidelity.</li></ul>`,
      },
      {
        title: '3CCT Lighting Explained: Warm, Neutral & Daylight in One Fixture',
        slug: '3cct-lighting-explained-guide',
        category: 'Smart Tech',
        excerpt:
          'Discover how switchable 3000K / 4000K / 6000K LED luminaires adapt dining spaces, home offices, and bedrooms throughout the day.',
        coverImage: '/images/products/sl-102.jpg',
        author: 'Saturn Light Atelier',
        status: 'published',
        featured: true,
        content: `<h2>One Luminaire, Three Atmospheres</h2><p>3CCT pendants and chandeliers integrate dual-tone LED arrays so you can shift your room's mood instantly without changing bulbs.</p><ul><li><strong>3000K Warm White:</strong> Relaxing golden light for dinners, bedrooms, and evening entertaining.</li><li><strong>4000K Neutral White:</strong> Balanced, natural light ideal for kitchens, dressing mirrors, and daytime living.</li><li><strong>6000K Crisp Daylight:</strong> Energizing clarity for focused reading, art studios, and task zones.</li></ul>`,
      },
    ]);
    logger.info('Seeded Saturn Light Blog Articles');
  }

  // 4. Portfolio Projects
  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    await Project.insertMany([
      {
        title: 'The Aura Grand Lobby & Banquet',
        slug: 'the-aura-grand-lobby-banquet',
        sector: 'Hospitality',
        location: 'Mumbai, Maharashtra',
        client: 'Aura Boutique Hotels',
        description:
          'Custom 12-foot cascading K9 crystal chandelier paired with warm-dim 2700K Spanish alabaster wall sconces across a double-height reception atrium.',
        image: '/images/products/sl-101.jpg',
        featured: true,
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Vertex Tech Executive Studio',
        slug: 'vertex-tech-executive-studio',
        sector: 'Commercial',
        location: 'Bengaluru, Karnataka',
        client: 'Vertex Labs',
        description:
          'Recessed 48V Nanoslim magnetic track system with UGR < 16 anti-glare COB downlights and 3CCT linear conference pendants.',
        image: '/images/products/sl-105.jpg',
        featured: true,
        sortOrder: 2,
        isActive: true,
      },
      {
        title: 'Saffron Duplex Penthouse',
        slug: 'saffron-duplex-penthouse',
        sector: 'Residential',
        location: 'Ahmedabad, Gujarat',
        client: 'Private Residence',
        description:
          'Complete residential lighting scheme featuring sculpted dining pendants, brushed brass bedside domes, and IP65 terrace facade washers.',
        image: '/images/products/sl-106.jpg',
        featured: true,
        sortOrder: 3,
        isActive: true,
      },
    ]);
    logger.info('Seeded Saturn Light Portfolio Projects');
  }
}
