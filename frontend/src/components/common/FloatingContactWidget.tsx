import { Link } from '@tanstack/react-router';
import { Mail, MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchStoreSettingsApi } from '@/services/cms.service';

export function FloatingContactWidget() {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState({
    phone: '+91 97261 52534',
    whatsapp: '919726152534',
    email: 'support@saturnlight.com',
  });

  useEffect(() => {
    void fetchStoreSettingsApi()
      .then((s) => {
        setContact({
          phone: s.phone || '+91 97261 52534',
          whatsapp: (s.whatsapp || '919726152534').replace(/\D/g, ''),
          email: s.email || 'support@saturnlight.com',
        });
      })
      .catch(() => {});
  }, []);

  const telHref = `tel:${contact.phone.replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(
    'Hello Saturn Light! I would like lighting guidance.',
  )}`;

  return (
    <div className="awf-float" data-open={open ? 'true' : 'false'}>
      <div className="awf-float__actions" aria-hidden={!open}>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="awf-float__pill"
          style={{ borderColor: '#25D366' }}
        >
          <MessageCircle size={16} strokeWidth={1.6} style={{ color: '#25D366' }} />
          <span>WhatsApp Concierge</span>
        </a>
        <a href={telHref} className="awf-float__pill">
          <Phone size={16} strokeWidth={1.6} />
          <span>Call: {contact.phone}</span>
        </a>
        <a href={`mailto:${contact.email}`} className="awf-float__pill">
          <Mail size={16} strokeWidth={1.6} />
          <span>{contact.email}</span>
        </a>
        <Link
          to="/custom-lighting"
          className="awf-float__pill"
          onClick={() => setOpen(false)}
        >
          <Sparkles size={16} strokeWidth={1.6} />
          <span>Custom Lighting Brief</span>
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
