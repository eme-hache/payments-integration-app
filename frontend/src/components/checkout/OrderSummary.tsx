import React from 'react';
import { Package, Truck, ShieldCheck } from 'lucide-react';
import { SHIPPING_FEE, PLATFORM_FEE_PERCENTAGE } from '../../constants';
import { formatPrice } from '../../utils/payment';
import type { CartItem } from '../../types/cart';

interface OrderSummaryProps {
  items: CartItem[];
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ items }) => {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const platformFee = Math.round(subtotal * PLATFORM_FEE_PERCENTAGE);
  const total = subtotal + SHIPPING_FEE + platformFee;

  return (
    <section className="w-full flex flex-col gap-6 md:overflow-y-auto">
      <header className="flex items-center gap-3">
        <div className="p-2 rounded-lg text-white">
          <Package size={20} />
        </div>
        <h3 className="text-xl font-bold text-slate-800">Order Summary</h3>
      </header>

      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between items-center text-sm">
            <span className="text-slate-600 underline underline-offset-4 decoration-slate-200">
              {item.name} x{item.quantity}
            </span>
            <span className="font-bold text-slate-900">
              {formatPrice(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 pt-6 border-t border-slate-200 space-y-3">
        <div className="flex justify-between text-sm text-slate-500">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-slate-500 flex-wrap">
          <span className="flex items-center gap-1">
            <Truck size={14} /> Shipping
          </span>
          <span>{formatPrice(SHIPPING_FEE)}</span>
        </div>
        <div className="flex justify-between text-sm text-slate-500">
          <span>Service Fee ({PLATFORM_FEE_PERCENTAGE * 100}%)</span>
          <span>{formatPrice(platformFee)}</span>
        </div>
        <div className="flex justify-between text-xl font-black text-slate-900 pt-4">
          <span>TOTAL</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <div className="mt-auto bg-brand-primary/5 p-4 rounded-2xl border border-brand-primary/10 flex items-center gap-3">
        <ShieldCheck className="text-brand-primary" size={24} />
        <div className="text-[11px] text-brand-primary font-bold leading-tight uppercase tracking-wider">
          Secure Checkout
        </div>
      </div>
    </section>
  );
};

export default OrderSummary;
