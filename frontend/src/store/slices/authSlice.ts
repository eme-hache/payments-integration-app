import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Customer, AuthState } from '../../types/auth';
import api from '../../services/api';

const getStoredUser = (): Customer | null => {
  const stored = localStorage.getItem('auth_user');
  return stored ? JSON.parse(stored) : null;
};

const initialState: AuthState = {
  user: getStoredUser(),
  loading: false,
  error: null,
};

export const loginByEmail = createAsyncThunk(
  'auth/loginByEmail',
  async (email: string, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/customers/email/${email}`);
      if (!data) return rejectWithValue('User not found');

      localStorage.setItem('auth_user', JSON.stringify(data));
      return data as Customer;
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
      return rejectWithValue(message);
    }
  }
);

export const registerByEmail = createAsyncThunk(
  'auth/registerByEmail',
  async (customerData: Omit<Customer, 'id'>, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/customers', customerData);
      localStorage.setItem('auth_user', JSON.stringify(data));
      return data as Customer;
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      localStorage.removeItem('auth_user');
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginByEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginByEmail.fulfilled, (state, action: PayloadAction<Customer>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginByEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(registerByEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerByEmail.fulfilled, (state, action: PayloadAction<Customer>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(registerByEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
