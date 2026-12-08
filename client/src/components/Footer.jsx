import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 mt-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-display font-extrabold text-lg">
                V
              </div>
              <span className="font-display font-bold text-xl text-white">VerveGoods</span>
            </div>
            <p className="mt-4 text-sm text-slate-400 max-w-md leading-relaxed">
              Full-Stack E-Commerce Capstone Platform featuring curated modern tech, apparel, and
              living essentials with persistent MongoDB storage, JWT authentication, and sandbox
              checkout simulation.
            </p>
            <div className="flex flex-wrap gap-5 mt-6 text-xs text-slate-400">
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
            <h4 className="text-sm font-bold text-white mb-4">Departments</h4>
            <ul className="space-y-2.5 text-sm">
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
                <Link to="/categories/bags-carry" className="hover:text-white transition">
                  Bags &amp; Carry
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
            <h4 className="text-sm font-bold text-white mb-4">Account</h4>
            <ul className="space-y-2.5 text-sm">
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

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} VerveGoods Capstone Project. Built with MERN Stack.</p>
          <p>Demo mode: No real payment card details are collected.</p>
        </div>
      </div>
    </footer>
  );
}
