import { renderHook, act } from '@testing-library/react';
import { useAuth } from '../useAuth';
import { useAppDispatch, useAppSelector } from '../../useRedux';
import { loginByEmail, registerByEmail, clearError } from '../../../store/slices/authSlice';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';

vi.mock('../../useRedux', () => ({
  useAppDispatch: vi.fn(),
  useAppSelector: vi.fn(),
}));

vi.mock('../../../store/slices/authSlice', () => ({
  loginByEmail: vi.fn(),
  registerByEmail: vi.fn(),
  clearError: vi.fn(),
}));

describe('useAuth hook', () => {
  let dispatch: Mock;

  beforeEach(() => {
    dispatch = vi.fn();
    vi.mocked(useAppDispatch).mockReturnValue(dispatch);
    vi.mocked(useAppSelector).mockReturnValue({
      loading: false,
      error: null,
      user: null,
    });
  });

  it('should toggle between login and register mode', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.isLogin).toBe(true);

    act(() => {
      result.current.toggleMode();
    });

    expect(result.current.isLogin).toBe(false);
    expect(dispatch).toHaveBeenCalledWith(clearError());
  });

  it('should update email and form data', () => {
    const { result } = renderHook(() => useAuth());

    act(() => {
      result.current.setEmail('test@example.com');
      result.current.setForm({
        fullName: 'John Doe',
        phoneNumber: '1234567',
        address: 'Street 1'
      });
    });

    expect(result.current.email).toBe('test@example.com');
    expect(result.current.form.fullName).toBe('John Doe');
  });

  it('should call loginByEmail on handleAuth when in login mode', async () => {
    const { result } = renderHook(() => useAuth());
    const mockEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent;

    act(() => {
      result.current.setEmail('test@example.com');
    });

    await act(async () => {
      await result.current.handleAuth(mockEvent);
    });

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith(loginByEmail('test@example.com'));
  });

  it('should call registerByEmail on handleAuth when in register mode', async () => {
    const { result } = renderHook(() => useAuth());
    const mockEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent;

    act(() => {
      result.current.toggleMode();
      result.current.setEmail('test@example.com');
      result.current.setForm({
        fullName: 'John Doe',
        phoneNumber: '1234567',
        address: 'Street 1'
      });
    });

    await act(async () => {
      await result.current.handleAuth(mockEvent);
    });

    expect(dispatch).toHaveBeenCalledWith(registerByEmail({
      email: 'test@example.com',
      fullName: 'John Doe',
      phoneNumber: '1234567',
      address: 'Street 1'
    }));
  });
});
