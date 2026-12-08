import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary, wishlist } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold tracking-tight transition whitespace-nowrap ${
      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-950'
    }`;

  return (
    <>
      {/* Scrollable Announcement Bar (scrolls naturally away with page) */}
      <div className="w-full bg-slate-950 text-slate-200 text-xs py-2 px-4 text-center">
        <span className="inline-flex items-center justify-center gap-2 font-medium flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>
            Complimentary Express Shipping on orders above ₹999 • Curated Tech, Carry &amp; Living
          </span>
        </span>
      </div>

      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 gap-3 sm:gap-5">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-slate-950 text-white flex items-center justify-center font-display font-extrabold text-lg shadow-xs">
                V
              </div>
              <div className="leading-tight">
                <span className="font-display font-extrabold text-lg sm:text-xl text-slate-950 tracking-tight">
                  VerveGoods
                </span>
                <span className="hidden sm:block text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                  Curated Store
                </span>
              </div>
            </Link>

            {/* Primary Nav */}
            <nav className="hidden md:flex items-center gap-5 xl:gap-6 shrink-0">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/products" className={navLinkClass}>
                Shop All
              </NavLink>
              <NavLink to="/categories/audio-tech" className="hidden xl:inline-block">
                {({ isActive }) => (
                  <span
                    className={`text-sm font-semibold tracking-tight transition whitespace-nowrap ${
                      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Audio &amp; Tech
                  </span>
                )}
              </NavLink>
              <NavLink to="/categories/bags-carry" className="hidden xl:inline-block">
                {({ isActive }) => (
                  <span
                    className={`text-sm font-semibold tracking-tight transition whitespace-nowrap ${
                      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Bags &amp; Carry
                  </span>
                )}
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-700 hover:text-indigo-800 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Admin</span>
                </NavLink>
              )}
            </nav>

            {/* Responsive Search Bar */}
            <form
              onSubmit={handleSearch}
              className="hidden lg:flex items-center flex-1 min-w-[160px] max-w-xs xl:max-w-sm"
            >
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-slate-100 border border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/wishlist"
                className="relative p-2 text-slate-700 hover:text-rose-600 hover:bg-slate-100 rounded-xl transition"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="relative inline-flex items-center gap-1.5 px-2.5 py-2 text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-semibold">Cart</span>
                {summary.itemCount > 0 && (
                  <span className="min-w-[19px] h-[19px] px-1 bg-indigo-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                    {summary.itemCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <div className="hidden md:flex items-center gap-1 pl-2 border-l border-slate-200">
                  <Link
                    to="/orders"
                    className="p-2 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition"
                    title="My Orders"
                  >
                    <Package className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-100 transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-semibold text-slate-800 max-w-[90px] truncate">
                      {user?.name?.split(' ')[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
                  <Link
                    to="/login"
                    className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950 whitespace-nowrap"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-semibold text-white bg-slate-950 hover:bg-indigo-600 rounded-xl transition whitespace-nowrap"
                  >
                    Register
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </form>

            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Home
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Shop All Products
              </Link>
              <Link
                to="/categories/audio-tech"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Audio &amp; Tech
              </Link>
              <Link
                to="/categories/bags-carry"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Bags &amp; Carry
              </Link>
              <Link
                to="/categories/home-living"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Home &amp; Living
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Profile &amp; Addresses
                  </Link>
                </>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50"
                >
                  Admin Console
                </Link>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-600 bg-rose-50 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out ({user?.name})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 rounded-xl"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-4 py-2.5 text-sm font-semibold text-white bg-slate-950 rounded-xl"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
