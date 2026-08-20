export type CategoryType = 'ALL' | 'TEA' | 'MILK' | 'COFFEE' | 'SODA';

export interface Category {
  id: CategoryType;
  name: string;
  icon: string;
}

export type DrinkType = 'เย็น' | 'ร้อน' | 'ปั่น';

export type SweetnessLevel = '100%' | '70%' | '50%' | '25%' | '0%';

export interface Topping {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryType;
  price: number;
  image_url: string;
  is_available: boolean;
  color_gradient?: string;
  badge?: string;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  drinkType: DrinkType;
  sweetness: SweetnessLevel;
  toppings: Topping[];
  note?: string;
  unitPrice: number;
  subtotal: number;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  drink_type: DrinkType;
  sweetness: SweetnessLevel;
  toppings: Topping[];
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  cash_received?: number;
  change_amount?: number;
  payment_method: 'CASH' | 'PROMPTPAY';
  status: 'COMPLETED' | 'CANCELLED';
  created_at: string;
  items: OrderItem[];
}
