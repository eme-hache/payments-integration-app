export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export interface ProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
}