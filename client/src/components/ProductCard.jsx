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
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-200 flex flex-col">
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images?.[0] || '/images/products/placeholder.svg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.src = '/images/products/placeholder.svg';
            }}
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-600 text-white rounded-full shadow-xs">
              -{discountPct}%
            </span>
          )}
          {product.stock <= 5 && (
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${stockMeta.badgeClass}`}
            >
              {stockMeta.label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition shadow-xs ${
            saved
              ? 'bg-rose-500 border-rose-500 text-white'
              : 'bg-white/90 border-slate-200 text-slate-600 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <span className="font-medium truncate">
            {product.categoryId?.name || product.brand || 'VerveGoods'}
          </span>
          <span className="flex items-center gap-1 text-amber-500 font-semibold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAverage ? product.ratingAverage.toFixed(1) : 'New'}
            {product.reviewCount > 0 && (
              <span className="text-slate-400 font-normal">({product.reviewCount})</span>
            )}
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="font-semibold text-slate-900 hover:text-indigo-600 transition line-clamp-2 text-sm sm:text-base leading-snug"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-base sm:text-lg font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="ml-2 text-xs text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product._id, 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
