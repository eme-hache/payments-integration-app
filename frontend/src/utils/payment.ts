import { Franchise } from '../types/enums';

export const detectFranchise = (cardNumber: string): Franchise => {
  const cleanNumber = cardNumber.replace(/\s/g, '');
  if (cleanNumber.startsWith('4')) return Franchise.VISA;
  if (cleanNumber.startsWith('5')) return Franchise.MASTERCARD;
  return Franchise.UNKNOWN;
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(price);
};

export const getStatusDetails = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return {
        color: 'text-green-600',
        bg: 'bg-green-100',
        label: 'Approved',
        borderColor: 'border-green-200'
      };
    case 'DECLINED':
      return {
        color: 'text-red-600',
        bg: 'bg-red-100',
        label: 'Declined',
        borderColor: 'border-red-200'
      };
    case 'PENDING':
      return {
        color: 'text-yellow-600',
        bg: 'bg-yellow-100',
        label: 'Pending',
        borderColor: 'border-yellow-200'
      };
    default:
      return {
        color: 'text-slate-600',
        bg: 'bg-slate-100',
        label: status || 'Unknown',
        borderColor: 'border-slate-200'
      };
  }
};
