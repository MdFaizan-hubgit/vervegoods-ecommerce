import { useEffect, useState } from 'react';
import { KeyRound, MapPin, Plus, Trash2, User } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_ADDR = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export default function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [deleteAddrId, setDeleteAddrId] = useState(null);

  useEffect(() => {
    api
      .get('/addresses')
      .then((res) => setAddresses(res.data.addresses || []))
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/profile', { name, phone });
      updateLocalUser(data.user);
      showToast(data.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
      showToast(data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', addrForm);
      setAddresses((prev) => {
        const mapped = data.address.isDefault
          ? prev.map((a) => ({ ...a, isDefault: false }))
          : prev;
        return [data.address, ...mapped];
      });
      setAddrForm(EMPTY_ADDR);
      setShowAddrForm(false);
      showToast('Address added.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSetDefault = async (addrId) => {
    try {
      await api.put(`/addresses/${addrId}`, { isDefault: true });
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a._id === addrId })));
      showToast('Default delivery address updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddrId) return;
    try {
      await api.delete(`/addresses/${deleteAddrId}`);
      const res = await api.get('/addresses');
      setAddresses(res.data.addresses || []);
      showToast('Address deleted.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleteAddrId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
          Account Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your profile, password, and saved delivery addresses
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" /> Personal Details
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-indigo-600" /> Change Password
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              New Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="px-5 py-2.5 text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition disabled:opacity-50"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Saved Addresses */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-600" /> Saved Addresses ({addresses.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddrForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl"
          >
            <Plus className="w-4 h-4" /> {showAddrForm ? 'Close Form' : 'Add Address'}
          </button>
        </div>

        {showAddrForm && (
          <form
            onSubmit={handleCreateAddress}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200"
          >
            <input
              type="text"
              placeholder="Label (Home, Work)"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={addrForm.fullName}
              onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="tel"
              required
              placeholder="Phone *"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="Street *"
              value={addrForm.street}
              onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Apartment / Suite"
              value={addrForm.apartment}
              onChange={(e) => setAddrForm({ ...addrForm, apartment: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="City *"
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="State *"
              value={addrForm.state}
              onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              placeholder="Postal Code *"
              value={addrForm.postalCode}
              onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
              />
              Set as default address
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
              >
                Save Address
              </button>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-sm text-slate-500">No saved delivery addresses yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1.5">{addr.fullName}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {addr.street}
                    {addr.apartment ? `, ${addr.apartment}` : ''}
                    <br />
                    {addr.city}, {addr.state} — {addr.postalCode}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr._id)}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Make Default
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Primary delivery location</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteAddrId(addr._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteAddrId)}
        title="Delete saved address?"
        message="This delivery address will be permanently removed from your account."
        confirmText="Delete Address"
        onConfirm={handleDeleteAddress}
        onCancel={() => setDeleteAddrId(null)}
      />
    </div>
  );
}
