import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, getStockMeta } from '../utils/formatters';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${idOrSlug}`);
        if (!active) return;
        setProduct(data.product);
        setReviews(data.reviews || []);
        setActiveImage(0);
        setQuantity(1);
        setSelectedColor(data.product.variants?.colors?.[0] || '');
        setSelectedSize(data.product.variants?.sizes?.[0] || '');
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      const res = await addToCart(product._id, quantity, {
        color: selectedColor,
        size: selectedSize,
      });
      if (res?.requiresAuth) {
        navigate('/login', { state: { from: `/products/${product.slug}` } });
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      showToast('Please write at least 5 characters for your review.', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      showToast(data.message);
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== data.review._id);
        return [data.review, ...filtered];
      });
      if (data.ratingSummary) {
        setProduct((prev) => ({ ...prev, ...data.ratingSummary }));
      }
      setReviewTitle('');
      setReviewComment('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-3xl bg-slate-200 animate-pulse" />
          <div className="space-y-4">
            <div className="h-6 w-40 bg-slate-200 rounded animate-pulse" />
            <div className="h-10 w-3/4 bg-slate-200 rounded animate-pulse" />
            <div className="h-24 bg-slate-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
        <p className="text-slate-500 mt-2">
          The product you are looking for may have been removed or is unavailable.
        </p>
        <Link
          to="/products"
          className="inline-block mt-6 px-5 py-2.5 text-sm font-semibold bg-slate-900 text-white rounded-xl"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const stockMeta = getStockMeta(product.stock);
  const saved = isInWishlist(product._id);
  const images = product.images?.length ? product.images : ['/images/products/placeholder.svg'];

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-slate-900">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-slate-900">
          Products
        </Link>
        {product.categoryId && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/categories/${product.categoryId.slug}`} className="hover:text-slate-900">
              {product.categoryId.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <img
              src={images[activeImage] || images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/images/products/placeholder.svg';
              }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    activeImage === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-100'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                {product.brand} • SKU: {product.sku}
              </span>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full border ${stockMeta.badgeClass}`}
              >
                {stockMeta.label}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-sm font-bold text-slate-900">
                  {product.ratingAverage ? product.ratingAverage.toFixed(1) : 'New'}
                </span>
              </div>
              <span className="text-xs text-slate-500">
                {product.reviewCount} customer review{product.reviewCount === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-slate-200">
            <span className="text-3xl font-display font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
                <span className="px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 rounded-full">
                  Save {formatCurrency(product.compareAtPrice - product.price)}
                </span>
              </>
            )}
          </div>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants?.colors?.length > 0 && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Color: <span className="text-slate-900">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      selectedColor === color
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.variants?.sizes?.length > 0 && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Size / Edition: <span className="text-slate-900">{selectedSize}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      selectedSize === size
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || product.stock <= 0}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock || product.stock <= 0}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0 || adding}
              onClick={handleAddToCart}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock <= 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              className={`p-3.5 rounded-xl border transition ${
                saved
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-rose-300 hover:text-rose-600'
              }`}
              aria-label="Toggle Wishlist"
            >
              <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {product.highlights?.length > 0 && (
            <div className="bg-slate-100/80 rounded-2xl p-5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Key Highlights
              </h3>
              <ul className="space-y-2">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-2.5 text-xs text-slate-500 pt-1">
            <Truck className="w-4 h-4 text-indigo-600" />
            <span>Free standard delivery on orders over ₹999 • Estimated dispatch in 24 hours</span>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="text-xl font-display font-bold text-slate-900">Customer Reviews</h2>
          <p className="text-sm text-slate-500 mt-1">
            Share your experience with {product.name}.
          </p>

          {isAuthenticated ? (
            <form
              onSubmit={handleSubmitReview}
              className="mt-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className="p-1"
                      aria-label={`Rate ${num} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Review Title (optional)
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summary of your experience"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="What did you like or dislike?"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 px-4 text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="mt-5 bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-600">
              Please{' '}
              <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                sign in
              </Link>{' '}
              to leave a verified customer review.
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                      {rev.userId?.name?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rev.userId?.name || 'Verified Customer'}
                      </p>
                      <p className="text-xs text-slate-400">{formatDate(rev.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {rev.title && <h4 className="text-sm font-bold text-slate-900 mt-3">{rev.title}</h4>}
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
