import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils';
import StepIndicator from '../StepIndicator';

describe('StepIndicator', () => {
  it('should highlight step 1 when in DETAILS', () => {
    renderWithProviders(<StepIndicator />, {
      preloadedState: {
        checkout: {
          step: 0,
          shippingInfo: {
            name: '', email: '', phone: '', address: '', city: 'Bogota', region: 'Cundinamarca'
          },
          currentTransaction: null,
          loading: false,
          error: null
        }
      }
    });

    const step1 = screen.getByText('1');
    expect(step1).toHaveClass('bg-brand-primary');

    const step2 = screen.getByText('2');
    expect(step2).toHaveClass('bg-green-100');
  });

  it('should highlight steps correctly when in PAYMENT', () => {
    renderWithProviders(<StepIndicator />, {
      preloadedState: {
        checkout: {
          step: 1,
          shippingInfo: {
            name: '', email: '', phone: '', address: '', city: 'Bogota', region: 'Cundinamarca'
          },
          currentTransaction: null,
          loading: false,
          error: null
        }
      }
    });

    const step1 = screen.getByText('1');

    expect(step1).toHaveClass('bg-green-100');

    const step2 = screen.getByText('2');
    expect(step2).toHaveClass('bg-brand-primary');
  });
});
