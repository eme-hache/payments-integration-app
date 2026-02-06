import type { Transaction } from './transaction';

export interface ShippingInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  region: string;
}

export interface CheckoutState {
  currentTransaction: Transaction | null;
  loading: boolean;
  error: string | null;
  step: number;
  shippingInfo: ShippingInfo;
}

export interface SecData {
  sessionId: string;
  deviceData?: {
    deviceID: string;
  };
}

export interface CardPaymentData {
  encryptedCard: string;
  installments: number;
  sessionId?: string;
  deviceId?: string;
}

export interface Card {
  number: string,
  name: string,
  expiry: string,
  cvc: string,
  installments: string
}

export interface SecError {
  message: string;
  type: string;
}

export interface PaymentData {
  encryptedCard: string;
  acceptanceToken: string;
  installments: number;
  sessionId?: string;
  deviceId?: string;
}