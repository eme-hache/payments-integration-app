import { describe, it, expect } from 'vitest';
import { validateLuhn, validateCardName, validateCvc, validateExpiry, validateEmail } from '../validation';

describe('Validation Utilities', () => {
  describe('validateLuhn', () => {
    it('should validate correct card numbers', () => {
      expect(validateLuhn('4242424242424242')).toBe(true);
    });

    it('should reject incorrect card numbers', () => {
      expect(validateLuhn('4242424242424241')).toBe(false);
      expect(validateLuhn('123')).toBe(false);
    });
  });

  describe('validateCardName', () => {
    it('should require at least 5 chars', () => {
      expect(validateCardName('John Doe')).toBe(true);
      expect(validateCardName('John')).toBe(false);
    });
  });

  describe('validateCvc', () => {
    it('should match 3 or 4 digits', () => {
      expect(validateCvc('123')).toBe(true);
      expect(validateCvc('1234')).toBe(true);
      expect(validateCvc('12')).toBe(false);
      expect(validateCvc('12345')).toBe(false);
      expect(validateCvc('abc')).toBe(false);
    });
  });

  describe('validateExpiry', () => {
    it('should validate strictly MM/YY format', () => {
      expect(validateExpiry('13/25')).toBe(false);
      expect(validateExpiry('00/25')).toBe(false);
      expect(validateExpiry('1225')).toBe(false);
    });

    it('should reject past dates', () => {
      expect(validateExpiry('01/20')).toBe(false);
    });
  });

  describe('validateEmail', () => {
    it('should validate correct emails', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@sub.domain.co')).toBe(true);
    });

    it('should reject invalid emails', () => {
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('test@example')).toBe(false);
      expect(validateEmail('test')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });
});
