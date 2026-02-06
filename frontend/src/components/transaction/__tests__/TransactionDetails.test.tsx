import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TransactionDetails from '../TransactionDetails';

describe('TransactionDetails', () => {
  it('should render total and date correctly', () => {
    const total = 50000;
    const date = '2026-02-04T12:00:00Z';
    render(<TransactionDetails total={total} createdAt={date} deliveryFee={0} />);

    const totalString = new Intl.NumberFormat('es-CO').format(total);
    const elements = screen.getAllByText(new RegExp(totalString));
    expect(elements.length).toBeGreaterThan(0);
    expect(screen.getByText(/2026/)).toBeInTheDocument();
  });
});
