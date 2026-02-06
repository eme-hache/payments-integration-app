import { Result } from './result';

describe('Result', () => {
  it('should create a success result', () => {
    const result = Result.ok<string>('success');
    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toBe('success');
  });

  it('should create a failure result', () => {
    const result = Result.fail<string>('error');
    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('error');
  });

  it('should throw error when creating success result with error message', () => {
    expect(() => new (Result as any)(true, 'err', 'val')).toThrow('InvalidOperation: A result cannot be successful and contain an error');
  });

  it('should throw error when creating failure result without error message', () => {
    expect(() => new (Result as any)(false, null, null)).toThrow('InvalidOperation: A failing result needs to contain an error message');
  });

  it('should throw error when getting value of a failure result', () => {
    const result = Result.fail<string>('error');
    expect(() => result.getValue()).toThrow();
  });
});
