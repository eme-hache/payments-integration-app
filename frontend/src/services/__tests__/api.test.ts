import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios', () => {
  const mockAxiosInstance = {
    interceptors: {
      request: { use: vi.fn(), eject: vi.fn() },
      response: { use: vi.fn(), eject: vi.fn() },
    },
    get: vi.fn(),
    post: vi.fn(),
  };

  return {
    default: {
      create: vi.fn(() => mockAxiosInstance),
    },
  };
});

import '../api';

describe('API Service', () => {
  it('should be configured with the correct base URL', () => {
    expect(axios.create).toHaveBeenCalledWith(expect.objectContaining({
      baseURL: expect.any(String),
      headers: {
        'Content-Type': 'application/json',
      },
    }));
  });

  it('should handle successful responses in interceptor', async () => {
    const mockResponse = { data: { success: true } };

    const mockInstance = vi.mocked(axios.create).mock.results[0].value;
    const [successHandler] = mockInstance.interceptors.response.use.mock.calls[0];

    const result = successHandler(mockResponse);
    expect(result).toBe(mockResponse);
  });

  it('should log and reject on response error in interceptor', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
    const mockError = {
      response: {
        data: { message: 'Internal Server Error' },
      },
      message: 'Request failed',
    };

    const mockInstance = vi.mocked(axios.create).mock.results[0].value;
    const [, errorHandler] = mockInstance.interceptors.response.use.mock.calls[0];

    await expect(errorHandler(mockError)).rejects.toEqual(mockError);
    expect(consoleSpy).toHaveBeenCalledWith('[API Error]:', 'Internal Server Error');

    consoleSpy.mockRestore();
  });

  it('should use fallback error message if response data is missing', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
    const mockError = {
      message: 'Network Error',
    };

    const mockInstance = vi.mocked(axios.create).mock.results[0].value;
    const [, errorHandler] = mockInstance.interceptors.response.use.mock.calls[0];

    await expect(errorHandler(mockError)).rejects.toEqual(mockError);
    expect(consoleSpy).toHaveBeenCalledWith('[API Error]:', 'Network Error');

    consoleSpy.mockRestore();
  });
});
