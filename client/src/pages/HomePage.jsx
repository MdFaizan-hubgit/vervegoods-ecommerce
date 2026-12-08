import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck, RefreshCw } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?featured=true&limit=8'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeatured(prodRes.data.products || []);
      } catch {
        // Rendered safely with empty fallback
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                Curated Everyday Carry, Audio &amp; Living
              </span>
              <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight leading-[1.12]">
                Thoughtful essentials built for daily craft.
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                Explore wireless acoustics, tactile workspace hardware, organic cotton apparel, and
                handcrafted homeware — backed by real-time inventory and transparent tracking.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 transition"
                >
                  Explore Catalogue
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories/audio-tech"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition"
                >
                  Shop Audio &amp; Tech
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl aspect-[16/10] bg-slate-800">
                <img
                  src="/images/products/headphones.jpg"
                  alt="Curated VerveGoods workspace essentials"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-slate-950/75 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">
                      Flagship Release
                    </p>
                    <p className="text-sm font-bold text-white">
                      Aether ANC Studio Wireless Headphones
                    </p>
                  </div>
                  <Link
                    to="/products/aether-anc-studio-headphones"
                    className="shrink-0 px-3.5 py-2 text-xs font-semibold bg-white text-slate-900 rounded-xl hover:bg-indigo-50 transition"
                  >
                    View Item
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Free Express Delivery</h3>
              <p className="text-xs text-slate-500">Complimentary shipping on orders above ₹999</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Sandbox Payment Gateway</h3>
              <p className="text-xs text-slate-500">Safe test checkout — zero real card data stored</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Stock &amp; Order Tracking</h3>
              <p className="text-xs text-slate-500">Real-time MongoDB inventory &amp; status updates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse curated collections across technology, apparel, and living
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/categories/${cat.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-400 hover:shadow-md transition flex flex-col items-center text-center"
                >
                  <div className="w-24 h-24 rounded-2xl bg-slate-100 overflow-hidden mb-3">
                    <img
                      src={cat.image || '/images/categories/default.svg'}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = '/images/categories/default.svg';
                      }}
                    />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-slate-500 mt-0.5">
                    {cat.productCount || 0} item{cat.productCount === 1 ? '' : 's'}
                  </span>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">
              Most popular picks from our current collection
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            No featured products found yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
