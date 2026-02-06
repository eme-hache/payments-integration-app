import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils';
import ShippingStep from '../ShippingStep';

describe('ShippingStep', () => {
  const mockInfo = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '1234567890',
    address: 'Calle 123',
    city: 'Bogota',
    region: 'Cundinamarca'
  };

  it('should render form fields with initial values from store', () => {
    renderWithProviders(<ShippingStep />, {
      preloadedState: {
        checkout: {
          step: 0,
          shippingInfo: mockInfo,
          currentTransaction: null,
          loading: false,
          error: null
        }
      }
    });

    expect(screen.getByDisplayValue('Jane Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument();
  });

  it('should advance step when form is submitted', () => {
    const { store } = renderWithProviders(<ShippingStep />, {
      preloadedState: {
        checkout: {
          step: 0,
          shippingInfo: mockInfo,
          currentTransaction: null,
          loading: false,
          error: null
        }
      }
    });

    const submitButton = screen.getByText('Continue to Payment');
    fireEvent.click(submitButton);

    expect(store.getState().checkout.step).toBe(1);
  });

  it('should update info in store when typing in fields', () => {
    const { store } = renderWithProviders(<ShippingStep />, {
      preloadedState: {
        checkout: {
          step: 0,
          shippingInfo: mockInfo,
          currentTransaction: null,
          loading: false,
          error: null
        }
      }
    });

    const nameInput = screen.getByDisplayValue('Jane Doe');
    fireEvent.change(nameInput, { target: { value: 'Jane Changed' } });

    expect(store.getState().checkout.shippingInfo.name).toBe('Jane Changed');

    const addressInput = screen.getByDisplayValue('Calle 123');
    fireEvent.change(addressInput, { target: { value: 'Calle New' } });
    expect(store.getState().checkout.shippingInfo.address).toBe('Calle New');
  });
});
