import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_SUMMARY = { itemCount: 0, subtotal: 0, shipping: 0, tax: 0, total: 0 };

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCartAndWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setWishlist([]);
      return;
    }

    setCartLoading(true);
    try {
      const [cartRes, wishRes] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
      setItems(cartRes.data.items || []);
      setSummary(cartRes.data.summary || EMPTY_SUMMARY);
      setWishlist(wishRes.data.products || []);
    } catch {
      // Handled gracefully
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCartAndWishlist();
  }, [fetchCartAndWishlist]);

  const addToCart = async (productId, quantity = 1, variant = {}) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your cart.', 'info');
      return { requiresAuth: true };
    }
    const { data } = await api.post('/cart', { productId, quantity, variant });
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
    showToast(data.message || 'Added to cart.');
    return { success: true };
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
  };

  const removeFromCart = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
    showToast(data.message || 'Item removed from cart.');
  };

  const clearCartState = () => {
    setItems([]);
    setSummary(EMPTY_SUMMARY);
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      return { requiresAuth: true };
    }
    const { data } = await api.post('/wishlist/toggle', { productId });
    setWishlist(data.products || []);
    showToast(data.message);
    return { saved: data.saved };
  };

  const isInWishlist = useCallback(
    (productId) => wishlist.some((p) => p._id === productId),
    [wishlist]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        wishlist,
        cartLoading,
        fetchCartAndWishlist,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCartState,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
