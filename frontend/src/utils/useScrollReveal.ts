import { useEffect } from 'react';

/**
 * Prestige-style IntersectionObserver hook that reveals any element carrying `[data-reveal]`
 * smoothly as it enters the viewport, including dynamically rendered product/catalog cards.
 */
export function useScrollReveal(depKey?: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        el.classList.add('is-revealed');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px -48px 0px',
        threshold: 0.08,
      },
    );

    const bindTargets = () => {
      document
        .querySelectorAll('[data-reveal]:not(.is-revealed)')
        .forEach((el) => observer.observe(el));
    };

    bindTargets();

    const mutationObserver = new MutationObserver(() => {
      bindTargets();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [depKey]);
}
