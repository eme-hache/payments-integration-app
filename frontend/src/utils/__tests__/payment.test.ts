import { describe, it, expect } from 'vitest';
import { detectFranchise, formatPrice, getStatusDetails } from '../payment';
import { Franchise } from '../../types/enums';

describe('Payment Utilities', () => {
  describe('detectFranchise', () => {
    it('should detect VISA when number starts with 4', () => {
      expect(detectFranchise('4242 4242 4242 4242')).toBe(Franchise.VISA);
      expect(detectFranchise('4111 1111 1111 1111')).toBe(Franchise.VISA);
    });

    it('should detect MASTERCARD when number starts with 5', () => {
      expect(detectFranchise('5111 1111 1111 1111')).toBe(Franchise.MASTERCARD);
    });

    it('should return UNKNOWN for other numbers', () => {
      expect(detectFranchise('3111 1111 1111 1111')).toBe(Franchise.UNKNOWN);
      expect(detectFranchise('')).toBe(Franchise.UNKNOWN);
    });
  });

  describe('formatPrice', () => {
    it('should format numbers as COP currency', () => {
      const result = formatPrice(15000).replace(/\u00a0/g, ' ');
      expect(result).toMatch(/\$ 15\.000/);
    });
  });

  describe('getStatusDetails', () => {
    it('should return correct config for APPROVED', () => {
      const details = getStatusDetails('APPROVED');
      expect(details.color).toBe('text-green-600');
      expect(details.label).toBe('Approved');
    });

    it('should return correct config for DECLINED', () => {
      const details = getStatusDetails('DECLINED');
      expect(details.color).toBe('text-red-600');
      expect(details.label).toBe('Declined');
    });

    it('should return fallback for unknown status', () => {
      const details = getStatusDetails('UNKNOWN_STATUS');
      expect(details.label).toBe('UNKNOWN_STATUS');
    });
  });
});
