import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck, RefreshCw, Star } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [catalogPreview, setCatalogPreview] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [catRes, featRes, allRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?featured=true&limit=8'),
          api.get('/products?sort=newest&limit=8'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products || []);
        setCatalogPreview(allRes.data.products || []);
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
      {/* Full-Width Editorial Hero */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-7">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                2026 Collection • Audio, Carry &amp; Living
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight leading-[1.08]">
                Thoughtful essentials crafted for daily life.
              </h1>

              <p className="text-slate-300 text-base sm:text-xl max-w-xl leading-relaxed">
                Explore precision acoustic headphones, waxed canvas carry, mechanical keyboards, and
                artisan homeware — backed by live MongoDB inventory and instant order tracking.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl text-sm sm:text-base font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-950/60 transition"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories/audio-tech"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl text-sm sm:text-base font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition"
                >
                  Explore Audio &amp; Tech
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-2xl font-display font-extrabold text-white">4.8★</p>
                  <p className="text-xs text-slate-400 mt-0.5">Customer Rating</p>
                </div>
                <div>
                  <p className="text-2xl font-display font-extrabold text-white">24 hrs</p>
                  <p className="text-xs text-slate-400 mt-0.5">Express Dispatch</p>
                </div>
                <div>
                  <p className="text-2xl font-display font-extrabold text-white">₹999+</p>
                  <p className="text-xs text-slate-400 mt-0.5">Free Shipping</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl aspect-[16/11] bg-slate-900">
                <img
                  src="/images/products/hero-banner.jpg"
                  alt="Modern desk setup with VerveGoods headphones and keyboard"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/images/products/headphones.jpg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      Bestseller Spotlight
                    </p>
                    <p className="text-base sm:text-lg font-bold text-white mt-0.5">
                      Aether ANC Studio Wireless Headphones
                    </p>
                  </div>
                  <Link
                    to="/products/aether-anc-studio-headphones"
                    className="shrink-0 px-4 py-2.5 text-xs sm:text-sm font-bold bg-white text-slate-950 rounded-xl hover:bg-indigo-50 transition"
                  >
                    Shop ₹8,999
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Guarantees Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Free Express Delivery
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Complimentary shipping on orders above ₹999
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Sandbox Payment Flow
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Safe test checkout — zero real card data collected
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Live Stock &amp; Tracking
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Real-time MongoDB inventory &amp; order timeline
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category — Editorial Photo Cards */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-950 mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5"
          >
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-64 rounded-3xl bg-slate-200 animate-pulse" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/categories/${cat.slug}`}
                  className="group relative h-64 rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300"
                >
                  <img
                    src={cat.image || '/images/categories/default.svg'}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = '/images/categories/default.svg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <h3 className="text-lg font-display font-bold leading-tight">{cat.name}</h3>
                    <p className="text-xs text-slate-300 mt-1 flex items-center justify-between">
                      <span>
                        {cat.productCount || 0} item{cat.productCount === 1 ? '' : 's'}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition" />
                    </p>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Curated Picks
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-950 mt-1">
              Featured Products
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[420px] rounded-3xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
            No featured products found yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Dual Editorial Promo Banners */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[300px] flex items-end p-8 sm:p-10">
            <img
              src="/images/products/backpack.jpg"
              alt="Commuter Carry"
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            <div className="relative z-10 max-w-md space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Built for Travel
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-extrabold">
                Waxed Canvas &amp; Everyday Carry
              </h3>
              <p className="text-sm text-slate-200">
                Weatherproof commuter packs and modular organizers engineered for daily commutes.
              </p>
              <Link
                to="/categories/bags-carry"
                className="inline-flex items-center gap-2 pt-2 text-sm font-bold text-white hover:text-indigo-300"
              >
                Shop Bags &amp; Carry <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[300px] flex items-end p-8 sm:p-10">
            <img
              src="/images/products/coffee-set.jpg"
              alt="Home & Living"
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            <div className="relative z-10 max-w-md space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                Morning Rituals
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-extrabold">
                Artisan Coffee &amp; Studio Lighting
              </h3>
              <p className="text-sm text-slate-200">
                Elevate your home workspace with pour-over brewers and architectural brass lamps.
              </p>
              <Link
                to="/categories/home-living"
                className="inline-flex items-center gap-2 pt-2 text-sm font-bold text-white hover:text-indigo-300"
              >
                Shop Home &amp; Living <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Arrivals */}
      {catalogPreview.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Fresh Stock
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-950 mt-1">
                Explore the Full Collection
              </h2>
            </div>
            <Link
              to="/products"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5"
            >
              See Catalogue <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {catalogPreview.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
