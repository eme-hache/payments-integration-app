import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import Navbar from '../Navbar';
import { renderWithProviders } from '../../../test/utils';

describe('Navbar', () => {
  it('should render brand name', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText(/PAY/)).toBeInTheDocument();
    expect(screen.getByText(/NEXT/)).toBeInTheDocument();
  });

  it('should show user name when logged in', () => {
    const preloadedState = {
      auth: {
        user: { id: 'u1', fullName: 'John Doe', email: 'john@example.com', phoneNumber: '123' },
        loading: false,
        error: null
      }
    };
    renderWithProviders(<Navbar />, { preloadedState });
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should allow logout', () => {
    const preloadedState = {
      auth: {
        user: { id: 'u1', fullName: 'John Doe', email: 'j@e.com', phoneNumber: '123' },
        loading: false,
        error: null
      }
    };
    const { store } = renderWithProviders(<Navbar />, { preloadedState });

    const logoutButton = screen.getByTitle('Logout');
    fireEvent.click(logoutButton);

    expect(store.getState().auth.user).toBeNull();
  });

  it('should toggle cart when clicking cart button', () => {
    const { store } = renderWithProviders(<Navbar />);
    const cartButton = screen.getByRole('button');
    fireEvent.click(cartButton);

    expect(store.getState().cart.isOpen).toBe(true);
  });
});
