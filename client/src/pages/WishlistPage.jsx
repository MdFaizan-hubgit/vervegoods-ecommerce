import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getStockMeta } from '../utils/formatters';

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { wishlist, addToCart, toggleWishlist } = useCart();
  const { showToast } = useToast();

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Sign in to view your wishlist
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Save your favorite items and access them anytime across devices.
        </p>
        <Link
          to="/login"
          state={{ from: '/wishlist' }}
          className="inline-block mt-6 px-6 py-3 text-sm font-semibold bg-slate-900 text-white rounded-xl"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleMoveToCart = async (product) => {
    try {
      await addToCart(product._id, 1);
      await toggleWishlist(product._id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">My Wishlist</h1>
        <p className="text-sm text-slate-500 mt-1">
          {wishlist.length} saved item{wishlist.length === 1 ? '' : 's'}
        </p>
      </div>

      {wishlist.length === 0 ? (
        <div className="mt-10 bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link
            to="/products"
            className="inline-block mt-6 px-6 py-3 text-sm font-semibold bg-slate-900 text-white rounded-xl"
          >
            Explore Catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {wishlist.map((product) => {
            const stockMeta = getStockMeta(product.stock);
            return (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <Link
                  to={`/products/${product.slug}`}
                  className="aspect-square bg-slate-100 block overflow-hidden"
                >
                  <img
                    src={product.images?.[0] || '/images/products/placeholder.svg'}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/images/products/placeholder.svg';
                    }}
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <span
                    className={`self-start px-2.5 py-0.5 text-[11px] font-semibold rounded-full border mb-2 ${stockMeta.badgeClass}`}
                  >
                    {stockMeta.label}
                  </span>
                  <Link
                    to={`/products/${product.slug}`}
                    className="font-semibold text-sm text-slate-900 hover:text-indigo-600 line-clamp-2"
                  >
                    {product.name}
                  </Link>
                  <p className="text-base font-bold text-slate-900 mt-2">
                    {formatCurrency(product.price)}
                  </p>
                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => handleMoveToCart(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product._id)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
