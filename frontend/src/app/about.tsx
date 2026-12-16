import { createRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { rootRoute } from '@/app/__root';
import { AboutPageContent } from '@/features/about/AboutPageContent';

function AboutPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return <AboutPageContent />;
}

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
});
