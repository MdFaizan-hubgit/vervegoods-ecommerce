import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CreditCard, MapPin, PackageX } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import {
  formatCurrency,
  formatDateTime,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from '../utils/formatters';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${order._id}/cancel`, {
        reason: 'Cancelled by customer from order detail view.',
      });
      setOrder(data.order);
      showToast(data.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
      setCancelOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-slate-900">Order not found</h1>
        <Link to="/orders" className="inline-block mt-4 text-sm font-semibold text-indigo-600">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const activeStepIdx = STEPS.indexOf(order.orderStatus);
  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const canRetryPayment =
    order.orderStatus !== 'Cancelled' &&
    order.paymentMethod !== 'COD' &&
    ['Pending', 'Failed'].includes(order.paymentStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                Order {order.orderNumber}
              </h1>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full border ${getOrderStatusMeta(
                  order.orderStatus
                )}`}
              >
                {order.orderStatus}
              </span>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full border ${getPaymentStatusMeta(
                  order.paymentStatus
                )}`}
              >
                Payment: {order.paymentStatus}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Placed on {formatDateTime(order.createdAt)} • Method: {order.paymentMethod}
              {order.paymentRef ? ` (${order.paymentRef})` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canRetryPayment && (
              <Link
                to={`/payment/${order._id}`}
                state={{ order }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
              >
                <CreditCard className="w-4 h-4" /> Complete Payment
              </Link>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl"
              >
                <PackageX className="w-4 h-4" /> Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Visual Fulfillment Stepper */}
        {order.orderStatus === 'Cancelled' ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm text-rose-800 font-medium">
            This order has been cancelled. Inventory has been restored
            {order.paymentStatus === 'Refunded' ? ' and sandbox payment was marked Refunded.' : '.'}
          </div>
        ) : (
          <div className="py-2">
            <div className="grid grid-cols-4 gap-2 relative">
              {STEPS.map((step, index) => {
                const completed = index <= activeStepIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition ${
                        completed
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-slate-300 text-slate-400'
                      }`}
                    >
                      {completed ? <Check className="w-4 h-4" /> : index + 1}
                    </div>
                    <span
                      className={`text-xs font-semibold mt-2 ${
                        completed ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items & Address Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Ordered Items
            </h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {order.itemsSnapshot.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center gap-4">
                  <img
                    src={item.image || '/images/products/placeholder.svg'}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.slug}`}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Qty: {item.quantity} × {formatCurrency(item.price)}
                      {item.variant?.color ? ` • ${item.variant.color}` : ''}
                      {item.variant?.size ? ` • ${item.variant.size}` : ''}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Status History Timeline */}
            {order.statusHistory?.length > 0 && (
              <div className="pt-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Tracking Timeline
                </h2>
                <div className="space-y-3 border-l-2 border-slate-200 pl-4 ml-2">
                  {[...order.statusHistory].reverse().map((ev, i) => (
                    <div key={i} className="text-xs">
                      <p className="font-bold text-slate-900">{ev.status}</p>
                      <p className="text-slate-600">{ev.note}</p>
                      <p className="text-slate-400 mt-0.5">{formatDateTime(ev.updatedAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-indigo-600" /> Delivery Address
              </h2>
              <p className="text-sm font-bold text-slate-900">{order.addressSnapshot?.fullName}</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {order.addressSnapshot?.street}
                {order.addressSnapshot?.apartment ? `, ${order.addressSnapshot.apartment}` : ''}
                <br />
                {order.addressSnapshot?.city}, {order.addressSnapshot?.state} —{' '}
                {order.addressSnapshot?.postalCode}
                <br />
                {order.addressSnapshot?.country}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Phone: {order.addressSnapshot?.phone}
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-2.5 text-sm">
              <h2 className="font-bold text-slate-900 mb-2">Payment Summary</h2>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.totals?.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {order.totals?.shipping === 0 ? 'Free' : formatCurrency(order.totals?.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (5%)</span>
                <span>{formatCurrency(order.totals?.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 text-base pt-2.5 border-t border-slate-200">
                <span>Total</span>
                <span>{formatCurrency(order.totals?.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={cancelOpen}
        title="Cancel this order?"
        message={`Are you sure you want to cancel order ${order.orderNumber}? Reserved product stock will be released.`}
        confirmText="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
}
