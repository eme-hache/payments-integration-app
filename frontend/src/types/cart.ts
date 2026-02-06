export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  stock: number;
}

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
}