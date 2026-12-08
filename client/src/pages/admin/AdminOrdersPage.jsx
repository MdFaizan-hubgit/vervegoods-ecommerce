import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  formatCurrency,
  formatDate,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from '../../utils/formatters';

const STATUS_OPTIONS = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async (nextStatus = statusFilter, nextSearch = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: nextStatus,
        ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
      });
      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter, search);
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast(data.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Order Management</h1>
        <p className="text-sm text-slate-500">
          Review customer orders and update fulfillment status
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrders(statusFilter, search);
          }}
          className="flex gap-2 flex-1 max-w-md"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, recipient, city..."
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No matching orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order #</th>
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Total</th>
                  <th className="py-3 px-4 font-semibold">Payment</th>
                  <th className="py-3 px-4 font-semibold">Fulfillment</th>
                  <th className="py-3 px-4 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{ord.orderNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">
                        {ord.userId?.name || ord.addressSnapshot?.fullName}
                      </p>
                      <p className="text-slate-400">{ord.addressSnapshot?.city}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatCurrency(ord.totals?.total)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full border font-semibold ${getPaymentStatusMeta(
                          ord.paymentStatus
                        )}`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        disabled={updatingId === ord._id || ord.orderStatus === 'Cancelled'}
                        value={ord.orderStatus}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-xl border font-semibold text-xs ${getOrderStatusMeta(
                          ord.orderStatus
                        )} disabled:opacity-60`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-white text-slate-900">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/orders/${ord._id}`}
                        className="inline-flex items-center gap-1 text-indigo-600 font-semibold hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
