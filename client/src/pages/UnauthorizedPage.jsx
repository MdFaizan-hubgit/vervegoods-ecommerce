import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
        <ShieldAlert className="w-7 h-7" />
      </div>
      <h1 className="text-2xl font-display font-bold text-slate-900">Access Restricted</h1>
      <p className="text-sm text-slate-500 mt-1 max-w-md">
        This area requires Administrator privileges. Please sign in with an authorized Admin
        account.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 text-sm font-semibold bg-slate-900 text-white rounded-xl"
        >
          Go to Storefront
        </Link>
        <Link
          to="/login"
          className="px-5 py-2.5 text-sm font-semibold border border-slate-300 text-slate-700 rounded-xl"
        >
          Switch Account
        </Link>
      </div>
    </div>
  );
}
