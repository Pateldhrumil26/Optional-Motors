import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalPageHeader,
  GlobalTabs,
  GlobalTextarea,
  Spinner,
} from '@/components/ui';
import {
  fetchAdminSettingsApi,
  updateAdminSettingsApi,
  type StoreSettingsData,
} from '@/services/cms.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function AdminSettings() {
  const user = useAuthStore((s) => s.user);
  const showToast = useStorefrontStore((s) => s.showToast);
  const loadStoreSettings = useStorefrontStore((s) => s.loadStoreSettings);

  const [form, setForm] = useState<StoreSettingsData | null>(null);
  const [announcementsText, setAnnouncementsText] = useState('');
  const [marqueeText, setMarqueeText] = useState('');
  const [storyParagraphsText, setStoryParagraphsText] = useState('');
  const [activeTab, setActiveTab] = useState('store');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void fetchAdminSettingsApi()
      .then((data) => {
        setForm(data);
        setAnnouncementsText((data.announcementMessages || []).join('\n'));
        setMarqueeText((data.marqueeItems || []).join('\n'));
        setStoryParagraphsText(
          (data.brandStory?.paragraphs || []).join('\n\n'),
        );
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load settings');
      });
  }, [showToast]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const announcementMessages = announcementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const marqueeItems = marqueeText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const paragraphs = storyParagraphsText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      const updated = await updateAdminSettingsApi({
        brandName: form.brandName,
        tagline: form.tagline,
        promoCode: form.promoCode,
        freeShippingThreshold: Number(form.freeShippingThreshold) || 0,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        hours: form.hours,
        address: form.address,
        mapUrl: form.mapUrl,
        instagramUrl: form.instagramUrl,
        facebookUrl: form.facebookUrl,
        youtubeUrl: form.youtubeUrl,
        linkedinUrl: form.linkedinUrl,
        twitterUrl: form.twitterUrl,
        copyrightText: form.copyrightText,
        announcementMessages,
        showrooms: form.showrooms,
        whyChooseUs: form.whyChooseUs,
        marqueeItems,
        brandStory: form.brandStory
          ? { ...form.brandStory, paragraphs }
          : undefined,
        faqs: form.faqs,
        partners: form.partners,
      });
      setForm(updated);
      void loadStoreSettings();
      showToast('Store settings saved and published to storefront!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <Spinner size={28} />
      </div>
    );
  }

  return (
    <>
      <GlobalPageHeader
        title="Store Settings & Brand CMS"
        subtitle="Manage store identity, contact & WhatsApp, showrooms, homepage pillars, brand story, FAQs, and partners live."
      />

      <GlobalTabs
        tabs={[
          { id: 'store', label: 'Store & Contact' },
          { id: 'showrooms', label: `Showrooms (${form.showrooms.length})` },
          { id: 'brand', label: 'Homepage & Brand CMS' },
          { id: 'faqs', label: `FAQs & Partners` },
        ]}
        activeId={activeTab}
        onChange={setActiveTab}
      />

      <form
        onSubmit={(e) => void handleSave(e)}
        style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
      >
        {activeTab === 'store' && (
          <>
            <div className="address-grid">
          <GlobalCard variant="basic" padding="md">
            <h3 style={{ marginBottom: '0.75rem' }}>Administrator Session</h3>
            <p>
              <strong>Name:</strong> {user?.name}
            </p>
            <p>
              <strong>Email:</strong> {user?.email}
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              <GlobalBadge tone="accent">
                Role: {user?.role?.toUpperCase()}
              </GlobalBadge>
            </p>
          </GlobalCard>

          <GlobalCard variant="basic" padding="md">
            <h3 style={{ marginBottom: '0.75rem' }}>Store Identity &amp; Offers</h3>
            <div className="auth-form">
              <GlobalInput
                label="Brand Name"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              />
              <GlobalInput
                label="Tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
              <div className="form-row">
                <GlobalInput
                  label="Promo Code"
                  value={form.promoCode}
                  onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
                />
                <GlobalInput
                  type="number"
                  label="Free Shipping Over (₹)"
                  value={String(form.freeShippingThreshold)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      freeShippingThreshold: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
          </GlobalCard>
        </div>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Top Announcement Bar</h3>
          <GlobalTextarea
            label="Rotating Messages (one per line)"
            rows={4}
            value={announcementsText}
            onChange={(e) => setAnnouncementsText(e.target.value)}
            placeholder="One announcement per line..."
          />
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>
            Contact, WhatsApp &amp; Social Links
          </h3>
          <div className="auth-form">
            <div className="form-row">
              <GlobalInput
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <GlobalInput
                label="WhatsApp Number (digits with country code)"
                placeholder="919726152534"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <div className="form-row">
              <GlobalInput
                type="email"
                label="Support Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <GlobalInput
                label="Business Hours"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
              />
            </div>
            <GlobalInput
              label="Primary Showroom Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <div className="form-row form-row-3">
              <GlobalInput
                label="Instagram URL"
                placeholder="https://instagram.com/..."
                value={form.instagramUrl}
                onChange={(e) =>
                  setForm({ ...form, instagramUrl: e.target.value })
                }
              />
              <GlobalInput
                label="Facebook URL"
                placeholder="https://facebook.com/..."
                value={form.facebookUrl}
                onChange={(e) =>
                  setForm({ ...form, facebookUrl: e.target.value })
                }
              />
              <GlobalInput
                label="YouTube URL"
                placeholder="https://youtube.com/..."
                value={form.youtubeUrl}
                onChange={(e) =>
                  setForm({ ...form, youtubeUrl: e.target.value })
                }
              />
            </div>
            <div className="form-row">
              <GlobalInput
                label="LinkedIn URL"
                placeholder="https://linkedin.com/..."
                value={form.linkedinUrl || ''}
                onChange={(e) =>
                  setForm({ ...form, linkedinUrl: e.target.value })
                }
              />
              <GlobalInput
                label="Footer Copyright Text"
                value={form.copyrightText || ''}
                onChange={(e) =>
                  setForm({ ...form, copyrightText: e.target.value })
                }
              />
            </div>
          </div>
        </GlobalCard>
          </>
        )}

        {activeTab === 'showrooms' && (
        <GlobalCard variant="basic" padding="md">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <h3>Showroom Locations ({form.showrooms.length})</h3>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() =>
                setForm({
                  ...form,
                  showrooms: [
                    ...form.showrooms,
                    { name: '', address: '', phone: '', hours: '', mapUrl: '' },
                  ],
                })
              }
            >
              Add Showroom
            </GlobalButton>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {form.showrooms.map((sr, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-color)',
                  padding: '0.85rem',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <div className="form-row">
                  <GlobalInput
                    label="Showroom Name"
                    value={sr.name}
                    onChange={(e) => {
                      const next = [...form.showrooms];
                      next[idx] = { ...sr, name: e.target.value };
                      setForm({ ...form, showrooms: next });
                    }}
                  />
                  <GlobalInput
                    label="Phone"
                    value={sr.phone}
                    onChange={(e) => {
                      const next = [...form.showrooms];
                      next[idx] = { ...sr, phone: e.target.value };
                      setForm({ ...form, showrooms: next });
                    }}
                  />
                </div>
                <div className="form-row" style={{ marginTop: '0.5rem' }}>
                  <GlobalInput
                    label="Address"
                    value={sr.address}
                    onChange={(e) => {
                      const next = [...form.showrooms];
                      next[idx] = { ...sr, address: e.target.value };
                      setForm({ ...form, showrooms: next });
                    }}
                  />
                  <GlobalInput
                    label="Opening Hours"
                    value={sr.hours}
                    onChange={(e) => {
                      const next = [...form.showrooms];
                      next[idx] = { ...sr, hours: e.target.value };
                      setForm({ ...form, showrooms: next });
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={14} />}
                    onClick={() =>
                      setForm({
                        ...form,
                        showrooms: form.showrooms.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    Remove
                  </GlobalButton>
                </div>
              </div>
            ))}
          </div>
        </GlobalCard>
        )}

        {activeTab === 'brand' && (
          <>
        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Marquee Highlights Strip</h3>
          <GlobalTextarea
            label="Scrolling Highlights (one per line)"
            rows={4}
            value={marqueeText}
            onChange={(e) => setMarqueeText(e.target.value)}
          />
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}
          >
            <h3>Why Choose Us Pillars ({(form.whyChooseUs || []).length})</h3>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() =>
                setForm({
                  ...form,
                  whyChooseUs: [
                    ...(form.whyChooseUs || []),
                    { title: '', desc: '', icon: 'award' },
                  ],
                })
              }
            >
              Add Pillar
            </GlobalButton>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(form.whyChooseUs || []).map((pillar, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-color)',
                  padding: '0.75rem',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <div className="form-row">
                  <GlobalInput
                    label="Title"
                    value={pillar.title}
                    onChange={(e) => {
                      const next = [...(form.whyChooseUs || [])];
                      next[idx] = { ...pillar, title: e.target.value };
                      setForm({ ...form, whyChooseUs: next });
                    }}
                  />
                  <GlobalInput
                    label="Icon (award, shield, compass, truck, zap, sparkles)"
                    value={pillar.icon}
                    onChange={(e) => {
                      const next = [...(form.whyChooseUs || [])];
                      next[idx] = { ...pillar, icon: e.target.value };
                      setForm({ ...form, whyChooseUs: next });
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                  <GlobalInput
                    label="Description"
                    value={pillar.desc}
                    onChange={(e) => {
                      const next = [...(form.whyChooseUs || [])];
                      next[idx] = { ...pillar, desc: e.target.value };
                      setForm({ ...form, whyChooseUs: next });
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.4rem', textAlign: 'right' }}>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={14} />}
                    onClick={() =>
                      setForm({
                        ...form,
                        whyChooseUs: (form.whyChooseUs || []).filter(
                          (_, i) => i !== idx,
                        ),
                      })
                    }
                  >
                    Remove
                  </GlobalButton>
                </div>
              </div>
            ))}
          </div>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Brand Story &amp; Heritage</h3>
          <div className="auth-form">
            <div className="form-row form-row-3">
              <GlobalInput
                label="Eyebrow"
                value={form.brandStory?.eyebrow || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    brandStory: {
                      eyebrow: e.target.value,
                      title: form.brandStory?.title || '',
                      highlight: form.brandStory?.highlight || '',
                      paragraphs: form.brandStory?.paragraphs || [],
                      stats: form.brandStory?.stats || [],
                    },
                  })
                }
              />
              <GlobalInput
                label="Headline"
                value={form.brandStory?.title || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    brandStory: {
                      eyebrow: form.brandStory?.eyebrow || '',
                      title: e.target.value,
                      highlight: form.brandStory?.highlight || '',
                      paragraphs: form.brandStory?.paragraphs || [],
                      stats: form.brandStory?.stats || [],
                    },
                  })
                }
              />
              <GlobalInput
                label="Highlight Phrase"
                value={form.brandStory?.highlight || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    brandStory: {
                      eyebrow: form.brandStory?.eyebrow || '',
                      title: form.brandStory?.title || '',
                      highlight: e.target.value,
                      paragraphs: form.brandStory?.paragraphs || [],
                      stats: form.brandStory?.stats || [],
                    },
                  })
                }
              />
            </div>
            <GlobalTextarea
              label="Story Paragraphs (separate paragraphs with a blank line)"
              rows={4}
              value={storyParagraphsText}
              onChange={(e) => setStoryParagraphsText(e.target.value)}
            />
          </div>
        </GlobalCard>
          </>
        )}

        {activeTab === 'faqs' && (
          <>
        <GlobalCard variant="basic" padding="md">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}
          >
            <h3>Frequently Asked Questions ({(form.faqs || []).length})</h3>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() =>
                setForm({
                  ...form,
                  faqs: [
                    ...(form.faqs || []),
                    { id: `faq-${Date.now()}`, question: '', answer: '' },
                  ],
                })
              }
            >
              Add FAQ
            </GlobalButton>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(form.faqs || []).map((faq, idx) => (
              <div
                key={faq.id || idx}
                style={{
                  border: '1px solid var(--border-color)',
                  padding: '0.75rem',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <GlobalInput
                  label="Question"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...(form.faqs || [])];
                    next[idx] = { ...faq, question: e.target.value };
                    setForm({ ...form, faqs: next });
                  }}
                />
                <div style={{ marginTop: '0.5rem' }}>
                  <GlobalTextarea
                    label="Answer"
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...(form.faqs || [])];
                      next[idx] = { ...faq, answer: e.target.value };
                      setForm({ ...form, faqs: next });
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.4rem', textAlign: 'right' }}>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={14} />}
                    onClick={() =>
                      setForm({
                        ...form,
                        faqs: (form.faqs || []).filter((_, i) => i !== idx),
                      })
                    }
                  >
                    Remove
                  </GlobalButton>
                </div>
              </div>
            ))}
          </div>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}
          >
            <h3>Our Partners &amp; Clients ({(form.partners || []).length})</h3>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() =>
                setForm({
                  ...form,
                  partners: [
                    ...(form.partners || []),
                    { name: '', sector: '', logoUrl: '' },
                  ],
                })
              }
            >
              Add Partner
            </GlobalButton>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(form.partners || []).map((partner, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-color)',
                  padding: '0.75rem',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <div className="form-row form-row-3">
                  <GlobalInput
                    label="Partner / Client Name"
                    value={partner.name}
                    onChange={(e) => {
                      const next = [...(form.partners || [])];
                      next[idx] = { ...partner, name: e.target.value };
                      setForm({ ...form, partners: next });
                    }}
                  />
                  <GlobalInput
                    label="Sector (optional)"
                    value={partner.sector || ''}
                    onChange={(e) => {
                      const next = [...(form.partners || [])];
                      next[idx] = { ...partner, sector: e.target.value };
                      setForm({ ...form, partners: next });
                    }}
                  />
                  <GlobalInput
                    label="Logo URL (optional)"
                    value={partner.logoUrl || ''}
                    onChange={(e) => {
                      const next = [...(form.partners || [])];
                      next[idx] = { ...partner, logoUrl: e.target.value };
                      setForm({ ...form, partners: next });
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.4rem', textAlign: 'right' }}>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={14} />}
                    onClick={() =>
                      setForm({
                        ...form,
                        partners: (form.partners || []).filter(
                          (_, i) => i !== idx,
                        ),
                      })
                    }
                  >
                    Remove
                  </GlobalButton>
                </div>
              </div>
            ))}
          </div>
        </GlobalCard>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <GlobalButton
            type="submit"
            variant="primary"
            size="lg"
            loading={saving}
            leftIcon={<Save size={16} />}
          >
            Save Store Settings
          </GlobalButton>
        </div>
      </form>
    </>
  );
}
