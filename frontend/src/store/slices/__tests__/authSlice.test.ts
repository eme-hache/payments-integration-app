import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import reducer, { logout, clearError, loginByEmail, registerByEmail } from '../authSlice';
import api from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('authSlice', () => {
  const initialState = {
    user: null,
    loading: false,
    error: null,
  };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should return the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle logout', () => {
    const state = {
      user: { id: '1', fullName: 'John', email: 'test@test.com', phoneNumber: '123' },
      loading: false,
      error: null,
    };
    localStorage.setItem('auth_user', JSON.stringify(state.user));

    const actual = reducer(state, logout());
    expect(actual.user).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
  });

  it('should handle clearError', () => {
    const state = { user: null, loading: false, error: 'some error' };
    const actual = reducer(state, clearError());
    expect(actual.error).toBeNull();
  });

  it('should handle loginByEmail.pending', () => {
    const actual = reducer(initialState, { type: loginByEmail.pending.type });
    expect(actual.loading).toBe(true);
    expect(actual.error).toBeNull();
  });

  it('should handle loginByEmail.fulfilled', () => {
    const user = { id: '1', fullName: 'John', email: 'test@test.com', phoneNumber: '123' };
    const actual = reducer(initialState, {
      type: loginByEmail.fulfilled.type,
      payload: user,
    });
    expect(actual.loading).toBe(false);
    expect(actual.user).toEqual(user);
  });

  it('should handle loginByEmail.rejected', () => {
    const actual = reducer(initialState, {
      type: loginByEmail.rejected.type,
      payload: 'Login failed',
    });
    expect(actual.loading).toBe(false);
    expect(actual.error).toBe('Login failed');
  });

  it('should handle registerByEmail.pending', () => {
    const actual = reducer(initialState, { type: registerByEmail.pending.type });
    expect(actual.loading).toBe(true);
  });

  it('should handle registerByEmail.fulfilled', () => {
    const user = { id: '1', fullName: 'John', email: 'test@test.com', phoneNumber: '123' };
    const actual = reducer(initialState, {
      type: registerByEmail.fulfilled.type,
      payload: user,
    });
    expect(actual.loading).toBe(false);
    expect(actual.user).toEqual(user);
  });

  it('should handle registerByEmail.rejected', () => {
    const actual = reducer(initialState, {
      type: registerByEmail.rejected.type,
      payload: 'Reg failed',
    });
    expect(actual.loading).toBe(false);
    expect(actual.error).toBe('Reg failed');
  });

  describe('thunks', () => {
    let store: ReturnType<typeof configureStore<{ auth: ReturnType<typeof reducer> }>>;

    beforeEach(() => {
      store = configureStore({
        reducer: { auth: reducer }
      });
    });

    it('loginByEmail thunk should call api and store in localStorage', async () => {
      const user = { id: '1', email: 'test@test.com', fullName: 'John', phoneNumber: '123' };
      vi.mocked(api.get).mockResolvedValue({ data: user });

      await store.dispatch(loginByEmail('test@test.com'));

      expect(api.get).toHaveBeenCalledWith('/customers/email/test@test.com');
      expect(localStorage.getItem('auth_user')).toContain('test@test.com');
      expect(store.getState().auth.user).toEqual(user);
    });

    it('registerByEmail thunk should call api and store in localStorage', async () => {
      const user = { id: '1', email: 'test@test.com', fullName: 'John', phoneNumber: '123' };
      vi.mocked(api.post).mockResolvedValue({ data: user });

      await store.dispatch(registerByEmail(user));

      expect(api.post).toHaveBeenCalledWith('/customers', user);
    });
  });
});
