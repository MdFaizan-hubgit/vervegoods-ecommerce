import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import api from '../services/api';
import {
  formatCurrency,
  formatDate,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from '../utils/formatters';

const STATUS_TABS = ['All', 'Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.orderStatus === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track shipments, inspect invoices, and manage active orders
          </p>
        </div>
        <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
          Continue Shopping
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-4">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              filter === tab
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4 mt-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No orders found</h2>
          <p className="text-sm text-slate-500 mt-1">
            {filter === 'All'
              ? 'You have not placed any orders yet.'
              : `No orders currently in "${filter}" status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4 mt-4">
          {filtered.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-400">Order #</span>
                    <span className="font-bold text-slate-900">{order.orderNumber}</span>
                  </div>
                  <div className="text-slate-500">Placed {formatDate(order.createdAt)}</div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getOrderStatusMeta(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getPaymentStatusMeta(
                      order.paymentStatus
                    )}`}
                  >
                    Payment: {order.paymentStatus}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-bold text-slate-900">
                    {formatCurrency(order.totals?.total)}
                  </span>
                  <Link
                    to={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Track &amp; Details <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-4">
                {order.itemsSnapshot.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.image || '/images/products/placeholder.svg'}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-100"
                    />
                    <div>
                      <p className="font-semibold text-slate-900 max-w-[200px] truncate">
                        {item.name}
                      </p>
                      <p className="text-slate-500">
                        Qty {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
