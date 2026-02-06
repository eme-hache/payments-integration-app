export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address?: string;
}

export interface AuthState {
  user: Customer | null;
  loading: boolean;
  error: string | null;
}