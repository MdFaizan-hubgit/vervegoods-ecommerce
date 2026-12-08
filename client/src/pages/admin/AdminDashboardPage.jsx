import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate, getOrderStatusMeta } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
        Unable to load dashboard analytics.
      </div>
    );
  }

  const { stats, ordersByStatus, lowStockProducts, recentOrders } = data;

  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: `Avg order: ${formatCurrency(stats.avgOrderValue)}`,
      icon: IndianRupee,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.deliveredOrders} delivered`,
      icon: ShoppingCart,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending Fulfillment',
      value: stats.pendingOrders,
      sub: 'Placed or Confirmed',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Catalogue & Customers',
      value: `${stats.totalProducts} / ${stats.totalCustomers}`,
      sub: `${stats.lowStockCount} low-stock alert(s)`,
      icon: Users,
      tone: 'bg-slate-100 text-slate-700',
    },
  ];

  const maxStatusCount = Math.max(1, ...ordersByStatus.map((s) => s.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">Store Overview</h1>
          <p className="text-sm text-slate-500">
            Real-time metrics across orders, inventory, and customer activity
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="px-4 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition"
        >
          + Add New Product
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`p-2 rounded-xl ${c.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-display font-extrabold text-slate-900 mt-2">{c.value}</p>
              <p className="text-xs text-slate-400 mt-1">{c.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Order Status Breakdown */}
        <div className="lg:col-span-5 min-w-0 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Orders by Status</h2>
          {ordersByStatus.length === 0 ? (
            <p className="text-xs text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {ordersByStatus.map((row) => (
                <div key={row.status} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{row.status}</span>
                    <span className="text-slate-500">
                      {row.count} • {formatCurrency(row.revenue)}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${Math.round((row.count / maxStatusCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-7 min-w-0 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Low Stock &amp; Out-of-Stock
              Alerts
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-indigo-600">
              Manage Inventory
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-slate-500">All products are well stocked.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.map((p) => (
                <div key={p._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{p.name}</p>
                    <p className="text-slate-400">
                      SKU: {p.sku} • {p.categoryId?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 font-bold rounded-full ${
                        p.stock === 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                    </span>
                    <Link
                      to={`/admin/products/${p._id}/edit`}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-indigo-600" /> Recent Orders
          </h2>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-indigo-600 inline-flex items-center gap-1"
          >
            View All Orders <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">Order #</th>
                <th className="pb-2.5 font-semibold">Customer</th>
                <th className="pb-2.5 font-semibold">Date</th>
                <th className="pb-2.5 font-semibold">Status</th>
                <th className="pb-2.5 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-50">
                  <td className="py-3 font-bold text-slate-900">
                    <Link to={`/orders/${ord._id}`} className="hover:text-indigo-600">
                      {ord.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-600">
                    {ord.userId?.name || ord.addressSnapshot?.fullName}
                  </td>
                  <td className="py-3 text-slate-500">{formatDate(ord.createdAt)}</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-semibold ${getOrderStatusMeta(
                        ord.orderStatus
                      )}`}
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-slate-900">
                    {formatCurrency(ord.totals?.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
