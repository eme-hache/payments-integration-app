import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import ProductCard from '../ProductCard';
import { renderWithProviders } from '../../../test/utils';

describe('ProductCard', () => {
  const mockProduct = {
    id: '1',
    name: 'Fancy Bag',
    price: 150000,
    stock: 10,
    description: 'A very fancy bag',
    imageUrl: 'bag.jpg'
  };

  it('should render product details', () => {
    renderWithProviders(<ProductCard {...mockProduct} />);
    
    expect(screen.getByText('Fancy Bag')).toBeInTheDocument();
    expect(screen.getByText('A very fancy bag')).toBeInTheDocument();
  });

  it('should add product to cart when clicking add button', () => {
    const { store } = renderWithProviders(<ProductCard {...mockProduct} />);
    
    const addButton = screen.getByRole('button');
    fireEvent.click(addButton);
    
    expect(store.getState().cart.items).toHaveLength(1);
    expect(store.getState().cart.items[0].name).toBe('Fancy Bag');
  });

  it('should show "Only X left" when stock is low', () => {
    renderWithProviders(<ProductCard {...mockProduct} stock={3} />);
    expect(screen.getByText('Only 3 left')).toBeInTheDocument();
  });

  it('should disable button when stock is 0', () => {
    renderWithProviders(<ProductCard {...mockProduct} stock={0} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });
});
