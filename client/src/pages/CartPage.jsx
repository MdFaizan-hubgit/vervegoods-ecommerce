import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency } from '../utils/formatters';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { items, summary, cartLoading, updateQuantity, removeFromCart, clearCartState } = useCart();
  const { showToast } = useToast();

  const [itemToRemove, setItemToRemove] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Sign in to view your cart</h1>
        <p className="text-sm text-slate-500 mt-2">
          Your shopping cart syncs persistently with your VerveGoods account.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/login"
            state={{ from: '/cart' }}
            className="px-6 py-3 text-sm font-semibold bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition"
          >
            Sign In
          </Link>
          <Link
            to="/products"
            className="px-6 py-3 text-sm font-semibold border border-slate-300 text-slate-700 rounded-xl hover:bg-white"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const handleQtyChange = async (itemId, nextQty) => {
    setBusyId(itemId);
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!itemToRemove) return;
    setBusyId(itemToRemove._id);
    try {
      await removeFromCart(itemToRemove._id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
      setItemToRemove(null);
    }
  };

  const handleConfirmClear = async () => {
    try {
      await api.delete('/cart');
      clearCartState();
      showToast('Cart cleared.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setConfirmClearOpen(false);
    }
  };

  const remainingForFreeShipping = Math.max(0, 999 - summary.subtotal);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} in your bag
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-2 rounded-xl hover:bg-rose-50 transition"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartLoading ? (
        <div className="py-16 text-center text-slate-500">Loading your cart...</div>
      ) : items.length === 0 ? (
        <div className="mt-10 bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-500 mt-1">
            Discover our latest audio gear, wearables, and home essentials.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 text-sm font-semibold bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
              >
                <Link
                  to={`/products/${item.product.slug}`}
                  className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0"
                >
                  <img
                    src={item.product.images?.[0] || '/images/products/placeholder.svg'}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/images/products/placeholder.svg';
                    }}
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="text-base font-bold text-slate-900 hover:text-indigo-600 transition line-clamp-2"
                  >
                    {item.product.name}
                  </Link>
                  <div className="flex flex-wrap gap-2 mt-1.5 text-xs text-slate-500">
                    {item.variant?.color && (
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        Color: {item.variant.color}
                      </span>
                    )}
                    {item.variant?.size && (
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        Size: {item.variant.size}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-700 mt-2">
                    {formatCurrency(item.product.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center border border-slate-300 rounded-xl">
                    <button
                      type="button"
                      disabled={busyId === item._id || item.quantity <= 1}
                      onClick={() => handleQtyChange(item._id, item.quantity - 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={busyId === item._id || item.quantity >= item.product.stock}
                      onClick={() => handleQtyChange(item._id, item.quantity + 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[84px]">
                    <p className="text-base font-bold text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setItemToRemove(item)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24 space-y-5">
              <h2 className="text-lg font-display font-bold text-slate-900">Order Summary</h2>

              {remainingForFreeShipping > 0 ? (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-xs text-indigo-800">
                  Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more to unlock{' '}
                  <strong>Free Express Shipping</strong>!
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 font-medium">
                  You unlocked Free Express Shipping!
                </div>
              )}

              <div className="space-y-2.5 text-sm border-b border-slate-200 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(summary.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-900">
                    {summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax (5%)</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(summary.tax)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-base font-bold text-slate-900">Total</span>
                <span className="text-2xl font-display font-extrabold text-slate-900">
                  {formatCurrency(summary.total)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      <ConfirmModal
        open={Boolean(itemToRemove)}
        title="Remove item from cart?"
        message={`Remove "${itemToRemove?.product?.name}" from your shopping cart?`}
        confirmText="Remove Item"
        onConfirm={handleConfirmRemove}
        onCancel={() => setItemToRemove(null)}
      />

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear entire cart?"
        message="All items currently in your shopping bag will be removed."
        confirmText="Clear Cart"
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
