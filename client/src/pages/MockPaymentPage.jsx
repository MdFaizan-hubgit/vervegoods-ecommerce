import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';

export default function MockPaymentPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [processing, setProcessing] = useState(false);
  const [failedNotice, setFailedNotice] = useState('');

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${orderId}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId, order]);

  const simulatePayment = async (outcome) => {
    setProcessing(true);
    setFailedNotice('');
    try {
      const { data } = await api.post(`/orders/${order._id}/mock-payment`, {
        outcome,
        method: order.paymentMethod,
      });
      showToast(data.message);
      navigate(`/orders/${order._id}/confirmation`, { state: { order: data.order } });
    } catch (err) {
      if (err.status === 402) {
        setFailedNotice(err.message);
        setOrder((prev) => ({ ...prev, paymentStatus: 'Failed' }));
        showToast('Simulated payment failed. You can retry below.', 'error');
      } else {
        showToast(err.message, 'error');
      }
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-slate-500">
        Loading sandbox payment session...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-slate-900">Order not found</h1>
        <Link to="/orders" className="inline-block mt-4 text-sm font-semibold text-indigo-600">
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-4 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Sandbox Payment Simulation Gateway
            </p>
            <p className="text-xs text-amber-800">
              Capstone Demo Environment — No real card or bank data is collected or processed.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">Order Reference</p>
              <p className="text-base font-bold text-slate-900">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Amount Payable</p>
              <p className="text-2xl font-display font-extrabold text-indigo-600">
                {formatCurrency(order.totals?.total)}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 text-sm space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Method</span>
              <span className="font-semibold text-slate-900">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Current Payment Status</span>
              <span className="font-semibold text-slate-900">{order.paymentStatus}</span>
            </div>
          </div>

          {failedNotice && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 text-xs font-medium">
              {failedNotice}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => simulatePayment('success')}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {processing
                ? 'Processing...'
                : order.paymentMethod === 'COD'
                  ? 'Confirm Cash on Delivery Order'
                  : 'Simulate Payment Success'}
            </button>

            {order.paymentMethod !== 'COD' && (
              <button
                type="button"
                disabled={processing}
                onClick={() => simulatePayment('failed')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                Simulate Payment Failure
              </button>
            )}
          </div>

          <div className="text-center pt-2">
            <Link
              to={`/orders/${order._id}`}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 underline"
            >
              View Order Details Later
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
