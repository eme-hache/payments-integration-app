export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  stock: number;
}

export interface TransactionItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface Transaction {
  id: string;
  reference: string;
  total: number;
  status: string;
  signature?: string;
  acceptanceToken?: string;
  publicKey?: string;
  createdAt?: string;
  items?: TransactionItem[];
  amount: number;
  deliveryFee: number;
}
