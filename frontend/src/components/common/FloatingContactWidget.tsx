import { Link } from '@tanstack/react-router';
import { Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useState } from 'react';

export function FloatingContactWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="awf-float" data-open={open ? 'true' : 'false'}>
      <div className="awf-float__actions" aria-hidden={!open}>
        <a href="tel:+919876543210" className="awf-float__pill">
          <Phone size={16} strokeWidth={1.6} />
          <span>Call Studio: +91 98765 43210</span>
        </a>
        <a href="mailto:support@saturnlight.com" className="awf-float__pill">
          <Mail size={16} strokeWidth={1.6} />
          <span>Email: support@saturnlight.com</span>
        </a>
        <Link
          to="/contact"
          className="awf-float__pill"
          onClick={() => setOpen(false)}
        >
          <MessageCircle size={16} strokeWidth={1.6} />
          <span>Lighting Consultation</span>
        </Link>
      </div>

      <button
        type="button"
        className="awf-float__toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close quick contact menu' : 'Open quick contact menu'}
        title="Saturn Light Concierge"
      >
        {open ? (
          <X size={22} strokeWidth={1.6} />
        ) : (
          <MessageCircle size={22} strokeWidth={1.6} />
        )}
      </button>
    </div>
  );
}
