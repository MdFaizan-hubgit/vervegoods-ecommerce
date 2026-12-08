import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, Plus, ShieldAlert, Smartphone, Building2, Banknote } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';

const PAYMENT_METHODS = [
  {
    id: 'MOCK_CARD',
    label: 'Sandbox Card Payment',
    desc: 'Simulated debit/credit gateway (no real card entry)',
    icon: CreditCard,
  },
  {
    id: 'MOCK_UPI',
    label: 'Sandbox UPI Instant',
    desc: 'Simulated instant UPI approval flow',
    icon: Smartphone,
  },
  {
    id: 'MOCK_NETBANKING',
    label: 'Sandbox NetBanking',
    desc: 'Simulated bank portal authorization',
    icon: Building2,
  },
  {
    id: 'COD',
    label: 'Cash on Delivery (COD)',
    desc: 'Pay upon physical parcel delivery',
    icon: Banknote,
  },
];

const INITIAL_ADDR = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: true,
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, summary, clearCartState } = useCart();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(INITIAL_ADDR);
  const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');
  const [notes, setNotes] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/addresses')
      .then((res) => {
        const list = res.data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch(() => setShowNewAddress(true))
      .finally(() => setLoadingAddresses(false));
  }, []);

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', newAddress);
      setAddresses((prev) => [data.address, ...prev]);
      setSelectedAddressId(data.address._id);
      setShowNewAddress(false);
      setNewAddress(INITIAL_ADDR);
      showToast('Delivery address saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId && !showNewAddress) {
      showToast('Please select or add a delivery address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        paymentMethod,
        notes,
        ...(selectedAddressId && !showNewAddress
          ? { addressId: selectedAddressId }
          : { shippingAddress: newAddress }),
      };

      const { data } = await api.post('/orders', payload);
      clearCartState();
      showToast('Order created! Complete sandbox payment step.');
      navigate(`/payment/${data.order._id}`, { state: { order: data.order } });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-500 mt-2">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="inline-block mt-6 px-6 py-3 text-sm font-semibold bg-slate-900 text-white rounded-xl"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500 mt-1">
          Select your delivery address and simulated payment method
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Delivery Address Section */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="w-4 h-4" />
                {showNewAddress ? 'Use Saved Address' : 'Add New Address'}
              </button>
            </div>

            {loadingAddresses ? (
              <p className="text-sm text-slate-500">Loading saved addresses...</p>
            ) : !showNewAddress && addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selectedAddressId === addr._id
                        ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddressId === addr._id}
                          onChange={() => setSelectedAddressId(addr._id)}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          {addr.label}
                        </span>
                      </div>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-2">{addr.fullName}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {addr.street}
                      {addr.apartment ? `, ${addr.apartment}` : ''}
                      <br />
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
                  </label>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Label (Home, Office)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="Recipient Full Name *"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number *"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="Street Address *"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Apartment / Landmark"
                  value={newAddress.apartment}
                  onChange={(e) => setNewAddress({ ...newAddress, apartment: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="State *"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code *"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-indigo-600"
                  >
                    Save to Address Book
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Payment Method Selection */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Payment Method (Sandbox)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Demo environment — never enter real credit card or banking credentials.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                <ShieldAlert className="w-3.5 h-3.5" /> Test Mode
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                return (
                  <label
                    key={pm.id}
                    className={`cursor-pointer flex items-start gap-3 p-4 rounded-2xl border transition ${
                      paymentMethod === pm.id
                        ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 text-indigo-600"
                    />
                    <Icon className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{pm.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{pm.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Leave parcel at reception desk"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
              />
            </div>
          </section>
        </div>

        {/* Order Review Summary */}
        <aside className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Order Items ({summary.itemCount})</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.product.images?.[0] || '/images/products/placeholder.svg'}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{item.product.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm border-t border-b border-slate-200 py-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (5%)</span>
                <span>{formatCurrency(summary.tax)}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="font-bold text-slate-900">Grand Total</span>
              <span className="text-2xl font-display font-extrabold text-slate-900">
                {formatCurrency(summary.total)}
              </span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition disabled:opacity-50"
            >
              {submitting ? 'Validating Stock & Creating Order...' : 'Place Order & Pay'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
