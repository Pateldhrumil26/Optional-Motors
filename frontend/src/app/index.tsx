import { createRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { rootRoute } from '@/app/__root';
import { AboutSummarySection } from '@/features/home/AboutSummarySection';
import { CatalogSection } from '@/features/home/CatalogSection';
import { CategoriesSection } from '@/features/home/CategoriesSection';
import { ContactSection } from '@/features/home/ContactSection';
import { FaqSection } from '@/features/home/FaqSection';
import { FeaturedSection } from '@/features/home/FeaturedSection';
import { HeroSection } from '@/features/home/HeroSection';
import { NewsletterSection } from '@/features/home/NewsletterSection';
import { ReviewsSection } from '@/features/home/ReviewsSection';
import { fetchProducts, fetchReviews } from '@/services/storefront.service';
import type { Product, Review } from '@/types';

function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setProducts(data);
        }
      })
      .catch(() => {
        if (active) setProducts([]);
      });

    fetchReviews()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setReviews(data);
        }
      })
      .catch(() => {
        if (active) setReviews([]);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <FeaturedSection products={products} />
      <CategoriesSection />
      <CatalogSection products={products} />
      <AboutSummarySection />
      <ReviewsSection reviews={reviews} />
      <FaqSection />
      <NewsletterSection />
      <ContactSection />
    </>
  );
}

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});
