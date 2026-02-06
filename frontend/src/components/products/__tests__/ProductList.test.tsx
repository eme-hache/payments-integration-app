import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProductList from '../ProductList';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../../store/slices/cartSlice';

const mockProducts = [
  { id: '1', name: 'Product 1', price: 1000, stock: 10, description: 'Desc 1' },
  { id: '2', name: 'Product 2', price: 2000, stock: 5, description: 'Desc 2' }
];

const renderWithRedux = (ui: React.ReactElement) => {
  const store = configureStore({
    reducer: { cart: cartReducer }
  });
  return render(<Provider store={store}>{ui}</Provider>);
};

describe('ProductList', () => {
  it('should render all products', () => {
    renderWithRedux(<ProductList items={mockProducts} />);

    expect(screen.getByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();
  });

  it('should show "Only X left" when stock is low', () => {
    renderWithRedux(<ProductList items={mockProducts} />);
    expect(screen.getByText('Only 5 left')).toBeInTheDocument();
  });
});
