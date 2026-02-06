import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import OrderSummary from '../OrderSummary';
import { SHIPPING_FEE } from '../../../constants';

const mockItems = [
  { id: '1', name: 'Test Product', price: 10000, quantity: 2, imageUrl: 'https://placehold.co/100', stock: 10 },
  { id: '2', name: 'Another Product', price: 20000, quantity: 1, imageUrl: 'https://placehold.co/100', stock: 5 },
];

describe('OrderSummary', () => {
  it('should render items correctly', () => {
    render(<OrderSummary items={mockItems} />);

    expect(screen.getByText(/Test Product x2/)).toBeInTheDocument();
    expect(screen.getByText(/Another Product x1/)).toBeInTheDocument();
  });

  it('should calculate totals correctly', () => {
    render(<OrderSummary items={mockItems} />);

    const subtotal = 10000 * 2 + 20000 * 1;
    const platformFee = Math.round(subtotal * 0.05);
    const total = subtotal + SHIPPING_FEE + platformFee;

    const totalString = new Intl.NumberFormat('es-CO').format(total);
    expect(screen.getByText(new RegExp(totalString))).toBeInTheDocument();
  });
});
