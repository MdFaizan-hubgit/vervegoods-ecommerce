import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-slate-500">
        Loading confirmation...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-slate-900">Order not found</h1>
        <Link to="/orders" className="inline-block mt-4 text-sm font-semibold text-indigo-600">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
          Order Confirmed
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mt-1">
          Thank you for shopping with VerveGoods!
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Your order <strong className="text-slate-900">{order.orderNumber}</strong> was placed on{' '}
          {formatDateTime(order.createdAt)}.
        </p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left bg-slate-50 rounded-2xl p-5 border border-slate-200/80">
          <div>
            <p className="text-xs text-slate-500">Order Status</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{order.orderStatus}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Payment ({order.paymentMethod})</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">
              {order.paymentStatus}{' '}
              {order.paymentRef && (
                <span className="text-xs font-normal text-slate-500">({order.paymentRef})</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Paid / Due</p>
            <p className="text-sm font-bold text-indigo-600 mt-0.5">
              {formatCurrency(order.totals?.total)}
            </p>
          </div>
        </div>

        <div className="mt-6 text-left border-t border-slate-200 pt-6">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Items Ordered</h2>
          <div className="space-y-3">
            {order.itemsSnapshot.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image || '/images/products/placeholder.svg'}
                    alt={item.name}
                    className="w-11 h-11 rounded-lg object-cover bg-slate-100"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity}
                      {item.variant?.color ? ` • ${item.variant.color}` : ''}
                      {item.variant?.size ? ` • ${item.variant.size}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={`/orders/${order._id}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition"
          >
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link
            to="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
