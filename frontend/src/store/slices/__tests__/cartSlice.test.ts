import { describe, it, expect } from 'vitest';
import reducer, { addToCart, removeFromCart, clearCart, toggleCart, updateQuantity } from '../cartSlice';

describe('cartSlice', () => {
  const initialState = {
    items: [],
    isOpen: false,
  };

  it('should return the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle addToCart (new item)', () => {
    const item = { id: '1', name: 'P1', price: 10, quantity: 1, imageUrl: 'img.jpg', stock: 5 };
    const actual = reducer(initialState, addToCart(item));
    expect(actual.items).toHaveLength(1);
    expect(actual.items[0]).toEqual(item);
  });

  it('should handle addToCart (existing item within stock)', () => {
    const item = { id: '1', name: 'P1', price: 10, quantity: 1, imageUrl: 'img.jpg', stock: 5 };
    const state = { ...initialState, items: [item] };
    const actual = reducer(state, addToCart(item));
    expect(actual.items).toHaveLength(1);
    expect(actual.items[0].quantity).toBe(2);
  });

  it('should not increase quantity beyond stock in addToCart', () => {
    const item = { id: '1', name: 'P1', price: 10, quantity: 5, imageUrl: 'img.jpg', stock: 5 };
    const state = { ...initialState, items: [item] };
    const actual = reducer(state, addToCart(item));
    expect(actual.items[0].quantity).toBe(5);
  });

  it('should handle removeFromCart', () => {
    const state = { ...initialState, items: [{ id: '1', name: 'P1', price: 10, quantity: 1, imageUrl: 'img.jpg', stock: 5 }] };
    const actual = reducer(state, removeFromCart('1'));
    expect(actual.items).toHaveLength(0);
  });

  it('should handle clearCart', () => {
    const state = { ...initialState, items: [{ id: '1', name: 'P1', price: 10, quantity: 1, imageUrl: 'img.jpg', stock: 5 }] };
    const actual = reducer(state, clearCart());
    expect(actual.items).toHaveLength(0);
  });

  it('should handle updateQuantity', () => {
    const state = { ...initialState, items: [{ id: '1', name: 'P1', price: 10, quantity: 1, imageUrl: 'img.jpg', stock: 5 }] };
    const actual = reducer(state, updateQuantity({ id: '1', quantity: 3 }));
    expect(actual.items[0].quantity).toBe(3);
  });

  it('should not exceed stock limit in updateQuantity', () => {
    const state = { ...initialState, items: [{ id: '1', name: 'P1', price: 10, quantity: 4, imageUrl: 'img.jpg', stock: 5 }] };
    const actual = reducer(state, updateQuantity({ id: '1', quantity: 10 }));
    expect(actual.items[0].quantity).toBe(5);
  });

  it('should enforce minimum quantity of 1', () => {
    const state = { ...initialState, items: [{ id: '1', name: 'P1', price: 10, quantity: 5, imageUrl: 'img.jpg', stock: 5 }] };
    const actual = reducer(state, updateQuantity({ id: '1', quantity: 0 }));
    expect(actual.items[0].quantity).toBe(1);
  });

  it('should handle toggleCart', () => {
    const actual = reducer(initialState, toggleCart());
    expect(actual.isOpen).toBe(true);
    const actual2 = reducer(actual, toggleCart());
    expect(actual2.isOpen).toBe(false);
  });
});
