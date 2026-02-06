import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../useRedux';
import { fetchProducts } from '../../store/slices/productsSlice';

export const useProducts = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const refreshProducts = () => {
    dispatch(fetchProducts());
  };

  return { items, loading, error, refreshProducts };
};
