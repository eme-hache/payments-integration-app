import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ShippingInfo, CheckoutState, PaymentData } from '../../types/checkout';
import type { Transaction } from '../../types/transaction';
import api from '../../services/api';

const initialState: CheckoutState = {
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

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data: { items: { productId: string; quantity: number }[]; customerId: string; deliveryInfo: ShippingInfo }) => {
    const response = await api.post('/transactions', data);
    return response.data;
  }
);

export const processPayment = createAsyncThunk(
  'transactions/pay',
  async ({ id, paymentData }: { id: string; paymentData: PaymentData }) => {
    const response = await api.post(`/transactions/${id}/pay`, paymentData);
    return response.data;
  }
);

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    resetTransaction: () => {
      return initialState;
    },
    setShippingInfo: (state, action: PayloadAction<ShippingInfo>) => {
      state.shippingInfo = action.payload;
    },
    nextStep: (state) => {
      state.step = state.step + 1;
    },
    prevStep: (state) => {
      state.step = state.step - 1;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createTransaction.pending, (state) => {
        state.loading = true;
      })
      .addCase(createTransaction.fulfilled, (state, action: PayloadAction<Transaction>) => {
        state.loading = false;
        state.currentTransaction = action.payload;
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create transaction';
      })
      .addCase(processPayment.pending, (state) => {
        state.loading = true;
      })
      .addCase(processPayment.fulfilled, (state, action: PayloadAction<Transaction>) => {
        state.loading = false;
        state.currentTransaction = action.payload;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to process payment';
      });
  },
});

export const { resetTransaction, setShippingInfo, nextStep, prevStep } = checkoutSlice.actions;
export default checkoutSlice.reducer;
