import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStoredCart, saveStoredCart, clearStoredCart as clearStoredCartService } from '../services/cartService';

const CartContext = createContext(null);

const FREE_SHIPPING_THRESHOLD = 3000;

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart on initial mount via service
  useEffect(() => {
    async function initCart() {
      const stored = await getStoredCart();
      setCart(stored);
      setIsInitialized(true);
    }
    initCart();
  }, []);

  // Sync cart to storage whenever it changes (after initialization)
  useEffect(() => {
    if (isInitialized) {
      saveStoredCart(cart);
    }
  }, [cart, isInitialized]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const addToCart = (product, selectedSize, quantity = 1) => {
    const size = selectedSize || (product.sizes && product.sizes[0]) || 'Standard';
    const cartItemId = `${product.id}-${size}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const next = [...prevCart];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity
        };
        return next;
      }

      const newItem = {
        cartItemId,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        salePrice: product.salePrice,
        unitPrice: product.salePrice || product.price,
        size,
        stock: product.stock,
        image: product.images && product.images[0] ? product.images[0] : null,
        product,
        quantity
      };
      return [...prevCart, newItem];
    });

    openCart();
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          const max = item.stock > 0 ? item.stock : 99;
          return { ...item, quantity: Math.min(newQty, max) };
        }
        return item;
      })
    );
  };

  const clearCart = async () => {
    setCart([]);
    await clearStoredCartService();
  };

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const amountNeededForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        subtotal,
        isFreeShipping,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        amountNeededForFreeShipping,
        freeShippingProgress
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
