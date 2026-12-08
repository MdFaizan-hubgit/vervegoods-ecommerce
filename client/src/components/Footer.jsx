import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-display font-extrabold">
                V
              </div>
              <span className="font-display font-bold text-lg text-white">VerveGoods</span>
            </div>
            <p className="mt-3 text-sm text-slate-400 max-w-md leading-relaxed">
              Full-Stack E-Commerce Capstone Platform featuring curated modern tech, apparel, and
              living essentials with persistent MongoDB storage, JWT authentication, and sandbox
              checkout simulation.
            </p>
            <div className="flex flex-wrap gap-4 mt-5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-indigo-400" /> Free shipping over ₹999
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Sandbox Payments Only
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-amber-400" /> Real-Time Stock Sync
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="hover:text-white transition">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/categories/audio-tech" className="hover:text-white transition">
                  Audio &amp; Tech
                </Link>
              </li>
              <li>
                <Link to="/categories/wearables" className="hover:text-white transition">
                  Wearables
                </Link>
              </li>
              <li>
                <Link to="/categories/home-living" className="hover:text-white transition">
                  Home &amp; Living
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Account</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/orders" className="hover:text-white transition">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-white transition">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Profile &amp; Addresses
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Sign In / Demo Access
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} VerveGoods Capstone Project. Built with MERN Stack.</p>
          <p>Demo mode: No real payment card details are collected.</p>
        </div>
      </div>
    </footer>
  );
}
