import { renderHook, act } from '@testing-library/react';
import { useTransaction } from '../useTransaction';
import api from '../../../services/api';
import { TransactionStatus } from '../../../types/enums';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../services/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('useTransaction hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should fetch transaction status on mount', async () => {
    const mockData = { id: '1', status: TransactionStatus.PENDING };
    vi.mocked(api.get).mockResolvedValue({ data: mockData });

    const { result } = renderHook(() => useTransaction('1'));

    expect(result.current.loading).toBe(true);

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(api.get).toHaveBeenCalledWith('/transactions/1');
    expect(result.current.transaction).toEqual(mockData);
    expect(result.current.loading).toBe(false);
  });

  it('should poll if status is PENDING', async () => {
    const pendingData = { id: '1', status: TransactionStatus.PENDING };
    const approvedData = { id: '1', status: TransactionStatus.APPROVED };

    vi.mocked(api.get)
      .mockResolvedValueOnce({ data: pendingData })
      .mockResolvedValueOnce({ data: approvedData });

    renderHook(() => useTransaction('1'));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(api.get).toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(5000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('should stop polling if status is final (e.g. APPROVED)', async () => {
    const approvedData = { id: '1', status: TransactionStatus.APPROVED };
    vi.mocked(api.get).mockResolvedValue({ data: approvedData });

    renderHook(() => useTransaction('1'));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(api.get).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(5000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(api.get).toHaveBeenCalledTimes(1);
  });

  it('should handle error and stop polling', async () => {
    vi.mocked(api.get).mockRejectedValue({
      response: { data: { message: 'Not found' } }
    });

    const { result } = renderHook(() => useTransaction('1'));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.error).toBe('Not found');
    expect(result.current.loading).toBe(false);
  });

  it('should handle generic error', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useTransaction('1'));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.error).toBe('Network error');
  });

  it('should return immediately if no id', () => {
    const { result } = renderHook(() => useTransaction(undefined));
    expect(result.current.loading).toBe(true);
    expect(api.get).not.toHaveBeenCalled();
  });
});
