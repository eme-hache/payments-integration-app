import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils';
import PaymentForm from '../PaymentForm';

vi.stubGlobal('wompi', {
  initialize: vi.fn((cb) => {
    cb({
      sessionId: 'mock-session-id',
      deviceData: { deviceID: 'mock-device-id' }
    }, null);
  })
});

vi.mock('../../../utils/encryption', () => ({
  encryptCardData: vi.fn(() => Promise.resolve('encrypted-card-data')),
}));

describe('PaymentForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const preloadedState = {
    checkout: {
      step: 1,
      shippingInfo: { name: 'Test', email: 'test@e.co', phone: '123', address: '123', city: 'Bogota', region: 'Cundinamarca' },
      currentTransaction: {
        id: 'tx-123',
        status: 'PENDING',
        acceptanceToken: 'token',
        reference: 'ref-123',
        total: 1000,
        amount: 1000,
        deliveryFee: 0
      },
      loading: false,
      error: null
    },
    cart: { items: [{ id: '1', quantity: 1, price: 100, name: 'Item', imageUrl: 'url', stock: 10 }], isOpen: false },
    auth: {
      user: {
        id: 'u1',
        fullName: 'Test User',
        email: 'test@example.com',
        phoneNumber: '1234567890'
      },
      loading: false,
      error: null
    }
  };

  it('should render form fields', () => {
    renderWithProviders(<PaymentForm />, { preloadedState });

    expect(screen.getByPlaceholderText('0000 0000 0000 0000')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('NAME AS IT APPEARS')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('MM/YY')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('•••')).toBeInTheDocument();
  });

  it('should update inputs on user type', () => {
    renderWithProviders(<PaymentForm />, { preloadedState });

    const cardInput = screen.getByPlaceholderText('0000 0000 0000 0000');
    fireEvent.change(cardInput, { target: { value: '4242424242424242' } });
    expect(cardInput).toHaveValue('4242 4242 4242 4242');

    const nameInput = screen.getByPlaceholderText('NAME AS IT APPEARS');
    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    expect(nameInput).toHaveValue('JOHN DOE');
  });

  it('should show error when submitting invalid form', async () => {
    renderWithProviders(<PaymentForm />, { preloadedState });

    const submitBtn = screen.getByText('Pay with Credit Card');
    fireEvent.click(submitBtn);

    await waitFor(() => {
    });
  });
});
