import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/cart');
      setCart(data.data);
    } catch {
      setCart({ items: [], totalPrice: 0 });
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) return { success: false, error: 'Please login to add items to cart' };
    setLoading(true);
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      setCart(data.data);
      setCartOpen(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed to add to cart' };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setCart(data.data);
    } catch (err) {
      console.error('Failed to update quantity', err.message);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setCart(data.data);
    } catch (err) {
      console.error('Failed to remove item', err.message);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCart({ items: [], totalPrice: 0 });
    } catch (err) {
      console.error('Failed to clear cart', err.message);
    }
  };

  const cartCount = cart.items?.reduce((acc, i) => acc + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{
      cart, cartOpen, setCartOpen, loading,
      addToCart, updateQuantity, removeItem, clearCart, fetchCart, cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
