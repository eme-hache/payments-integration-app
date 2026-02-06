import type { Store } from '@reduxjs/toolkit';
import { replaceCart, clearCart } from './slices/cartSlice';
import type { RootState } from './store';

export const setupCartPersistence = (store: Store<RootState>) => {
  let previousUser: string | null = null;

  const loadCart = (userId: string) => {
    const savedCart = localStorage.getItem(`cart_${userId}`);
    if (savedCart) {
      try {
        const items = JSON.parse(savedCart);
        store.dispatch(replaceCart(items));
      } catch (e) {
        console.error('Failed to load cart', e);
      }
    }
  };

  const initialState = store.getState();
  if (initialState.auth.user) {
    const userId = initialState.auth.user.id;
    previousUser = userId;
    loadCart(userId);
  }

  store.subscribe(() => {
    const state = store.getState();
    const user = state.auth.user;
    const currentUserId = user?.id || null;

    if (currentUserId) {
      const cartItems = state.cart.items;
      localStorage.setItem(`cart_${currentUserId}`, JSON.stringify(cartItems));
    }
    if (currentUserId !== previousUser) {
      const oldUser = previousUser;
      previousUser = currentUserId;

      if (currentUserId) {
        loadCart(currentUserId);
      } else {
        store.dispatch(clearCart());

        if (oldUser) {
          localStorage.removeItem(`cart_${oldUser}`);
        }
      }
    }
  });
};
