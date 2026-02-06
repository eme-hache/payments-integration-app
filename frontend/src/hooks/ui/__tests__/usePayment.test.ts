import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHookWithProviders } from '../../../test/utils';
import { usePayment } from '../usePayment';
import { act } from '@testing-library/react';
import { createTransaction, processPayment } from '../../../store/slices/checkoutSlice';
import * as validation from '../../../utils/validation';

vi.mock('../../../store/slices/checkoutSlice', async () => {
  const actual = await vi.importActual('../../../store/slices/checkoutSlice');
  return {
    ...actual,
    createTransaction: vi.fn(),
    processPayment: vi.fn(),
  };
});

vi.mock('../../../utils/encryption', () => ({
  encryptCardData: vi.fn().mockResolvedValue('encrypted-data'),
}));

const mockWompi = {
  initialize: vi.fn((cb) => {
    cb({
      sessionId: 'test-session-id',
      deviceData: { deviceID: 'test-device-id' }
    }, null);
  })
};

describe('usePayment hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (window as unknown as { $wompi: typeof mockWompi }).$wompi = mockWompi;
    vi.mocked(createTransaction).mockReturnValue({ type: 'test/create/fulfilled', payload: { id: 'tx-123', status: 'PENDING', acceptanceToken: 'token' } } as unknown as any);
    (createTransaction as unknown as { fulfilled: { match: () => boolean } }).fulfilled = { match: () => true };
    vi.mocked(processPayment).mockReturnValue({ type: 'test/pay/fulfilled', payload: { id: 'tx-123', status: 'APPROVED' } } as unknown as any);
    (processPayment as unknown as { fulfilled: { match: () => boolean } }).fulfilled = { match: () => true };
  });

  const validState = {
    cart: { items: [{ id: 'p1', quantity: 1, price: 1000, name: 'Product 1', imageUrl: 'url', stock: 10 }], isOpen: false, isCheckoutOpen: false },
    auth: {
      user: {
        id: 'u1',
        email: 'test@test.com',
        fullName: 'John Doe',
        phoneNumber: '1234567890'
      },
      loading: false,
      error: null
    },
    checkout: {
      shippingInfo: {
        name: 'John Doe',
        email: 'test@test.com',
        phone: '1234567890',
        address: '123 St',
        city: 'City',
        region: 'Region'
      },
      currentTransaction: {
        id: 'tx-123',
        acceptanceToken: 'token',
        reference: 'ref-123',
        total: 1000,
        status: 'PENDING',
        amount: 1000,
        deliveryFee: 0
      },
      loading: false,
      error: null,
      step: 0
    }
  };

  it('should initialize with default values', () => {
    const { result } = renderHookWithProviders(() => usePayment());
    expect(result.current.formData.number).toBe('');
    expect(result.current.errors).toEqual({});
  });

  it('should update card number with formatting', () => {
    const { result } = renderHookWithProviders(() => usePayment());
    act(() => {
      result.current.handleNumberChange({ target: { value: '1234567812345678' } } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.formData.number).toBe('1234 5678 1234 5678');
  });

  it('should update expiry with formatting', () => {
    const { result } = renderHookWithProviders(() => usePayment());
    act(() => {
      result.current.handleExpiryChange({ target: { value: '1225' } } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.formData.expiry).toBe('12/25');
  });

  it('should validate form correctly', () => {
    const { result } = renderHookWithProviders(() => usePayment());

    act(() => {
      result.current.validateForm();
    });
    expect(Object.keys(result.current.errors).length).toBeGreaterThan(0);

    act(() => {
      result.current.setFormData({
        number: '4242 4242 4242 4242',
        name: 'Valid Name',
        expiry: '12/30',
        cvc: '123',
        installments: '1'
      });
    });
  });

  it('should init payment successfully', async () => {
    const { result } = renderHookWithProviders(() => usePayment(), { preloadedState: validState });

    act(() => {
      result.current.setFormData({
        number: '4242 4242 4242 4242',
        name: 'Valid Name',
        expiry: '12/30',
        cvc: '123',
        installments: '1'
      });
    });

    vi.spyOn(validation, 'validateLuhn').mockReturnValue(true);
    vi.spyOn(validation, 'validateCardName').mockReturnValue(true);
    vi.spyOn(validation, 'validateExpiry').mockReturnValue(true);
    vi.spyOn(validation, 'validateCvc').mockReturnValue(true);

    let tx;
    await act(async () => {
      tx = await result.current.initPayment();
    });

    expect(createTransaction).toHaveBeenCalled();
    expect(tx).toBeDefined();
  });

  it('should initialize payment gateway (Wompi)', async () => {
    const { result } = renderHookWithProviders(() => usePayment(), { preloadedState: validState });

    act(() => {
      result.current.setFormData({
        number: '4242 4242 4242 4242',
        name: 'Valid Name',
        expiry: '12/30',
        cvc: '123',
        installments: '1'
      });
    });

    vi.spyOn(validation, 'validateLuhn').mockReturnValue(true);
    vi.spyOn(validation, 'validateCardName').mockReturnValue(true);
    vi.spyOn(validation, 'validateExpiry').mockReturnValue(true);
    vi.spyOn(validation, 'validateCvc').mockReturnValue(true);

    let paymentData;
    await act(async () => {
      paymentData = await result.current.initializePaymentGateway();
    });

    expect(mockWompi.initialize).toHaveBeenCalled();
    expect(paymentData).toEqual(expect.objectContaining({
      sessionId: 'test-session-id',
      deviceId: 'test-device-id'
    }));
  });

  it('should submit payment successfully', async () => {
    const { result } = renderHookWithProviders(() => usePayment(), { preloadedState: validState });

    const cardData = {
      encryptedCard: 'enc',
      installments: 1,
      sessionId: 'sess',
      deviceId: 'dev'
    };

    await act(async () => {
      await result.current.submitPayment(cardData, 'token', 'tx-123');
    });

    expect(processPayment).toHaveBeenCalled();
  });
});
