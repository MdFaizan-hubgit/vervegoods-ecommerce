import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, FolderTree, LayoutDashboard, Package, ShoppingCart } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
];

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
        {/* Sidebar */}
        <aside className="min-w-0">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 lg:sticky lg:top-24">
            <div className="px-3 py-2 border-b border-slate-100 mb-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                Store Administration
              </p>
              <h2 className="text-base font-display font-bold text-slate-900">Admin Console</h2>
            </div>

            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-3 mt-3 border-t border-slate-100 hidden lg:block">
              <Link
                to="/"
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 w-full">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
