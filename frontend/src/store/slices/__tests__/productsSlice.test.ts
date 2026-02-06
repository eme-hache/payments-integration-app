import { describe, it, expect } from 'vitest';
import reducer, { fetchProducts } from '../productsSlice';

describe('productsSlice', () => {
  const initialState = {
    items: [],
    loading: false,
    error: null,
  };

  it('should return the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle fetchProducts.pending', () => {
    const actual = reducer(initialState, { type: fetchProducts.pending.type });
    expect(actual.loading).toBe(true);
  });

  it('should handle fetchProducts.fulfilled', () => {
    const products = [{ id: '1', name: 'P1', description: 'D1', price: 10, stock: 5 }];
    const actual = reducer(initialState, {
      type: fetchProducts.fulfilled.type,
      payload: products,
    });
    expect(actual.loading).toBe(false);
    expect(actual.items).toEqual(products);
  });

  it('should handle fetchProducts.rejected', () => {
    const error = 'Fetch failed';
    const actual = reducer(initialState, {
      type: fetchProducts.rejected.type,
      error: { message: error },
    });
    expect(actual.loading).toBe(false);
    expect(actual.error).toBe(error);
  });

  it('should use fallback error message in rejected case', () => {
    const actual = reducer(initialState, {
      type: fetchProducts.rejected.type,
      error: {},
    });
    expect(actual.error).toBe('Failed to fetch products');
  });
});
