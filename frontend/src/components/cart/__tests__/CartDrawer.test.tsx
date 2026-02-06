import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import CartDrawer from '../CartDrawer';
import { renderWithProviders } from '../../../test/utils';

describe('CartDrawer', () => {
  it('should not be visible by default', () => {
    renderWithProviders(<CartDrawer />);
    expect(screen.queryByText('Your Cart')).not.toBeInTheDocument();
  });

  it('should show items and subtotal when open', () => {
    const preloadedState = {
      cart: {
        items: [
          { id: '1', name: 'Premium Coffee', price: 25000, quantity: 2, imageUrl: 'url', stock: 5 }
        ],
        isOpen: true
      }
    };
    renderWithProviders(<CartDrawer />, { preloadedState });

    expect(screen.getByText('Your Cart')).toBeInTheDocument();
    expect(screen.getByText('Premium Coffee')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText(/\$ 50\.000/)).toBeInTheDocument();
  });

  it('should call toggleCart when clicking close button', () => {
    const preloadedState = {
      cart: { items: [], isOpen: true, isCheckoutOpen: false }
    };
    const { store } = renderWithProviders(<CartDrawer />, { preloadedState });

    const closeButton = screen.getByTitle('Close cart');
    fireEvent.click(closeButton);

    expect(store.getState().cart.isOpen).toBe(false);
  });

  it('should allow changing item quantity and removing items', () => {
    const preloadedState = {
      cart: {
        items: [{ id: '1', name: 'Item 1', price: 1000, quantity: 2, imageUrl: 'url', stock: 10 }],
        isOpen: true,
        isCheckoutOpen: false
      }
    };
    const { store } = renderWithProviders(<CartDrawer />, { preloadedState });

    const plusButton = screen.getByLabelText('Increase quantity');
    fireEvent.click(plusButton);
    expect(store.getState().cart.items[0].quantity).toBe(3);
    const minusButton = screen.getByLabelText('Decrease quantity');
    fireEvent.click(minusButton);
    expect(store.getState().cart.items[0].quantity).toBe(2);

    const removeButton = screen.getByLabelText('Remove item');
    fireEvent.click(removeButton);
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it('should disable increase button when quantity limit reached', () => {
    const preloadedState = {
      cart: {
        items: [{ id: '1', name: 'Item 1', price: 1000, quantity: 2, imageUrl: 'url', stock: 2 }],
        isOpen: true,
        isCheckoutOpen: false
      }
    };
    renderWithProviders(<CartDrawer />, { preloadedState });

    const plusButton = screen.getByLabelText('Increase quantity');
    expect(plusButton).toBeDisabled();
  });

  it('should toggle cart when clicking backdrop', () => {
    const preloadedState = {
      cart: { items: [], isOpen: true, isCheckoutOpen: false }
    };
    const { store } = renderWithProviders(<CartDrawer />, { preloadedState });

    const backdrop = document.querySelector('.bg-slate-900\\/40');
    if (backdrop) fireEvent.click(backdrop);

    expect(store.getState().cart.isOpen).toBe(false);
  });
});
