import { describe, it, expect } from 'vitest';
import reducer, { resetTransaction, createTransaction, processPayment } from '../checkoutSlice';

describe('checkoutSlice', () => {
  const initialState = {
    currentTransaction: null,
    loading: false,
    error: null,
    step: 0,
    shippingInfo: {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: 'Bogota',
      region: 'Cundinamarca'
    }
  };

  it('should handle initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle resetTransaction', () => {
    const state = {
      ...initialState,
      currentTransaction: {
        id: '1',
        reference: 'REF',
        total: 100,
        amount: 80,
        deliveryFee: 20,
        status: 'PENDING'
      },
      loading: false,
      error: 'some error'
    };

    const actual = reducer(state, resetTransaction());
    expect(actual.currentTransaction).toBeNull();
    expect(actual.error).toBeNull();
    expect(actual.step).toBe(0);
  });

  it('should handle createTransaction.pending', () => {
    const actual = reducer(initialState, { type: createTransaction.pending.type });
    expect(actual.loading).toBe(true);
  });

  it('should handle createTransaction.fulfilled', () => {
    const transaction = {
      id: '1',
      reference: 'REF',
      total: 100,
      amount: 80,
      deliveryFee: 20,
      status: 'PENDING'
    };
    const actual = reducer(initialState, {
      type: createTransaction.fulfilled.type,
      payload: transaction,
    });
    expect(actual.loading).toBe(false);
    expect(actual.currentTransaction).toEqual(transaction);
  });

  it('should handle createTransaction.rejected', () => {
    const actual = reducer(initialState, {
      type: createTransaction.rejected.type,
      error: { message: 'Failed' },
    });
    expect(actual.loading).toBe(false);
    expect(actual.error).toBe('Failed');
  });

  it('should handle processPayment.fulfilled', () => {
    const transaction = {
      id: '1',
      reference: 'REF',
      total: 100,
      amount: 80,
      deliveryFee: 20,
      status: 'APPROVED'
    };
    const actual = reducer(initialState, {
      type: processPayment.fulfilled.type,
      payload: transaction,
    });
    expect(actual.loading).toBe(false);
    expect(actual.currentTransaction).toEqual(transaction);
  });
});
