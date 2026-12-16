import { useStorefrontStore } from '@/store/useStorefrontStore';

export function Toast() {
  const toastMessage = useStorefrontStore((s) => s.toastMessage);

  if (!toastMessage) return null;

  return (
    <div className="toast om-toast-animate" role="status" aria-live="polite">
      {toastMessage}
    </div>
  );
}
