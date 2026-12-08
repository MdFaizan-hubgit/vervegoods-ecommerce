export const formatCurrency = (amount = 0) => {
  const num = Number(amount || 0);
  const hasDecimals = Math.round(num * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (isoDate) => {
  if (!isoDate) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(isoDate));
};

export const formatDateTime = (isoDate) => {
  if (!isoDate) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
};

export const getStockMeta = (stock) => {
  if (stock <= 0) {
    return { label: 'Out of Stock', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (stock <= 5) {
    return {
      label: `Only ${stock} left`,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  return { label: 'In Stock', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
};

export const getOrderStatusMeta = (status) => {
  const map = {
    Placed: 'bg-sky-50 text-sky-700 border-sky-200',
    Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Shipped: 'bg-amber-50 text-amber-700 border-amber-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const getPaymentStatusMeta = (status) => {
  const map = {
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200',
    Refunded: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
};
