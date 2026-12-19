import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  EmptyState,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalInput,
  GlobalModal,
  Skeleton,
} from '@/components/ui';
import {
  createMyAddressApi,
  deleteMyAddressApi,
  fetchMyAddressesApi,
  updateMyAddressApi,
} from '@/services/account.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CustomerAddress } from '@/types';
import { hasValidationErrors, validateAddressForm } from '@/validations';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export function AddressManagement() {
  const user = useAuthStore((s) => s.user);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const list = await fetchMyAddressesApi();
      setAddresses(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAddresses();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fullName: user?.name || '',
      phone: user?.phone || '',
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEdit = (addr: CustomerAddress) => {
    setEditingId(addr.id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const addrErrors = validateAddressForm(form);
    if (hasValidationErrors(addrErrors)) {
      const firstErr = Object.values(addrErrors).find(Boolean);
      if (firstErr) showToast(firstErr);
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateMyAddressApi(editingId, form);
        showToast('Address updated');
      } else {
        await createMyAddressApi(form);
        showToast('Address added');
      }
      setModalOpen(false);
      await loadAddresses();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save address');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMyAddressApi(id);
      showToast('Address removed');
      await loadAddresses();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete address');
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Saved Addresses</h1>
          <p>Manage delivery addresses for faster checkout.</p>
        </div>
        <GlobalButton variant="primary" size="sm" onClick={openAdd}>
          <Plus size={15} /> Add Address
        </GlobalButton>
      </div>

      {loading ? (
        <div className="address-grid">
          <Skeleton height="150px" />
          <Skeleton height="150px" />
        </div>
      ) : addresses.length === 0 ? (
        <GlobalCard variant="basic" padding="lg">
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <EmptyState message="No saved addresses yet. Add a delivery address so you can check out in one click." />
            <div style={{ marginTop: '1rem' }}>
              <GlobalButton variant="primary" onClick={openAdd}>
                Add New Address
              </GlobalButton>
            </div>
          </div>
        </GlobalCard>
      ) : (
        <div className="address-grid">
          {addresses.map((addr) => (
            <GlobalCard key={addr.id} variant="basic" padding="md">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>{addr.fullName}</strong>
                {addr.isDefault && <GlobalBadge tone="accent">Default</GlobalBadge>}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {addr.addressLine}
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {addr.city}, {addr.state} - {addr.postalCode}
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Phone: {addr.phone}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.9rem' }}>
                <GlobalButton
                  variant="outline"
                  size="sm"
                  onClick={() => openEdit(addr)}
                >
                  <Pencil size={13} /> Edit
                </GlobalButton>
                <GlobalButton
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(addr.id)}
                >
                  <Trash2 size={13} /> Delete
                </GlobalButton>
              </div>
            </GlobalCard>
          ))}
        </div>
      )}

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Delivery Address' : 'Add Delivery Address'}
        size="md"
      >
        <form onSubmit={handleSave} className="auth-form">
          <div className="form-row">
            <GlobalInput
              id="addrFullName"
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) =>
                setForm((f) => ({ ...f, fullName: e.target.value }))
              }
            />
            <GlobalInput
              id="addrPhone"
              label="Mobile Number"
              required
              maxLength={10}
              value={form.phone}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  phone: e.target.value.replace(/\D/g, ''),
                }))
              }
            />
          </div>
          <GlobalInput
            id="addrLine"
            label="Street Address"
            required
            value={form.addressLine}
            onChange={(e) =>
              setForm((f) => ({ ...f, addressLine: e.target.value }))
            }
          />
          <div className="form-row">
            <GlobalInput
              id="addrCity"
              label="City"
              required
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            />
            <GlobalInput
              id="addrState"
              label="State"
              required
              value={form.state}
              onChange={(e) =>
                setForm((f) => ({ ...f, state: e.target.value }))
              }
            />
          </div>
          <div className="form-row">
            <GlobalInput
              id="addrPin"
              label="PIN Code"
              required
              maxLength={6}
              value={form.postalCode}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  postalCode: e.target.value.replace(/\D/g, ''),
                }))
              }
            />
            <GlobalInput
              id="addrCountry"
              label="Country"
              required
              value={form.country}
              onChange={(e) =>
                setForm((f) => ({ ...f, country: e.target.value }))
              }
            />
          </div>
          <GlobalCheckbox
            id="addrDefault"
            label="Set as default delivery address"
            checked={form.isDefault}
            onChange={(e) =>
              setForm((f) => ({ ...f, isDefault: e.target.checked }))
            }
          />
          <GlobalButton type="submit" variant="primary" loading={saving} fullWidth>
            {editingId ? 'Save Address' : 'Add Address'}
          </GlobalButton>
        </form>
      </GlobalModal>
    </>
  );
}
