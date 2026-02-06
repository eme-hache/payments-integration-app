import { renderHook, act } from '@testing-library/react';
import { useProducts } from '../useProducts';
import { useAppDispatch, useAppSelector } from '../../useRedux';
import { fetchProducts } from '../../../store/slices/productsSlice';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';

vi.mock('../../useRedux', () => ({
  useAppDispatch: vi.fn(),
  useAppSelector: vi.fn(),
}));

vi.mock('../../../store/slices/productsSlice', () => ({
  fetchProducts: vi.fn(),
}));

describe('useProducts hook', () => {
  let dispatch: Mock;

  beforeEach(() => {
    dispatch = vi.fn();
    vi.mocked(useAppDispatch).mockReturnValue(dispatch);
    vi.mocked(useAppSelector).mockReturnValue({
      items: [],
      loading: false,
      error: null,
    });
  });

  it('should fetch products on mount if items are empty', () => {
    renderHook(() => useProducts());
    expect(dispatch).toHaveBeenCalledWith(fetchProducts());
  });

  it('should fetch products even if items already exist (refresh logic)', () => {
    vi.mocked(useAppSelector).mockReturnValue({
      items: [{ id: '1', name: 'Product 1' }],
      loading: false,
      error: null,
    });

    renderHook(() => useProducts());
    expect(dispatch).toHaveBeenCalledWith(fetchProducts());
  });

  it('should call fetchProducts when refreshProducts is called', () => {
    const { result } = renderHook(() => useProducts());

    act(() => {
      result.current.refreshProducts();
    });

    expect(dispatch).toHaveBeenCalledWith(fetchProducts());
  });

  it('should return products, loading and error states', () => {
    const mockItems = [{ id: '1', name: 'Product 1' }];
    vi.mocked(useAppSelector).mockReturnValue({
      items: mockItems,
      loading: true,
      error: 'Some error',
    });

    const { result } = renderHook(() => useProducts());

    expect(result.current.items).toEqual(mockItems);
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe('Some error');
  });
});
