import { createRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { rootRoute } from '@/app/__root';
import { ContactSection } from '@/features/home/ContactSection';

function ContactPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return <ContactSection />;
}

export const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact',
  component: ContactPage,
});
