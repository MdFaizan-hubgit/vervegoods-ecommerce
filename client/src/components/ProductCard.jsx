import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, getStockMeta } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const saved = isInWishlist(product._id);
  const stockMeta = getStockMeta(product.stock);

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div className="group bg-white rounded-3xl border border-slate-200/90 overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col">
      {/* Studio Image Stage */}
      <div className="relative aspect-[4/4] bg-slate-100 overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images?.[0] || '/images/products/placeholder.svg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src = '/images/products/placeholder.svg';
            }}
          />
        </Link>

        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="px-3 py-1 text-xs font-bold bg-slate-950 text-white rounded-full shadow-sm">
              Save {discountPct}%
            </span>
          )}
          {product.stock <= 5 && (
            <span
              className={`px-3 py-1 text-xs font-semibold rounded-full border backdrop-blur-sm ${stockMeta.badgeClass}`}
            >
              {stockMeta.label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3.5 right-3.5 p-2.5 rounded-full backdrop-blur-md border transition shadow-sm ${
            saved
              ? 'bg-rose-500 border-rose-500 text-white'
              : 'bg-white/90 border-slate-200 text-slate-600 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <span className="font-semibold uppercase tracking-wider text-indigo-600 truncate">
            {product.categoryId?.name || product.brand || 'VerveGoods'}
          </span>
          <span className="flex items-center gap-1 text-amber-500 font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAverage ? product.ratingAverage.toFixed(1) : 'New'}
            {product.reviewCount > 0 && (
              <span className="text-slate-400 font-normal">({product.reviewCount})</span>
            )}
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="font-display font-bold text-slate-900 hover:text-indigo-600 transition line-clamp-2 text-base sm:text-lg leading-snug"
        >
          {product.name}
        </Link>

        {product.variants?.colors?.length > 0 && (
          <p className="text-xs text-slate-400 mt-1.5 truncate">
            {product.variants.colors.length} finish
            {product.variants.colors.length > 1 ? 'es' : ''}: {product.variants.colors.join(' • ')}
          </p>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xl font-display font-extrabold text-slate-950">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="ml-2 text-sm text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product._id, 1)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-950 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
