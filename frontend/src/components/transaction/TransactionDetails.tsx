import React from 'react';
import { Package, CreditCard } from 'lucide-react';
import { formatPrice } from '../../utils/payment';

import type { TransactionItem } from '../../types/transaction';

interface TransactionDetailsProps {
  total: number;
  deliveryFee: number;
  createdAt: string;
  items?: TransactionItem[];
}

const TransactionDetails: React.FC<TransactionDetailsProps> = ({ total, deliveryFee, createdAt, items }) => {
  const subtotal = items ? items.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0) : 0;
  const serviceFee = total - subtotal - deliveryFee;

  return (
    <footer className="space-y-8">
      <section>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Package size={14} /> Order Information
        </h3>

        {items && items.length > 0 && (
          <div className="mb-6 space-y-3 pb-6 border-b border-slate-100">
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <div className="flex flex-col">
                  <span className="text-slate-900 font-bold">{item.product?.name || 'Product'}</span>
                  <span className="text-slate-400 text-[10px] uppercase">Qty: {item.quantity} × {formatPrice(item.unitPrice)}</span>
                </div>
                <span className="text-slate-700 font-medium">{formatPrice(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Subtotal</span>
            <span className="text-slate-700 font-medium">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Shipping</span>
            <span className="text-slate-700 font-medium">{formatPrice(deliveryFee)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Service Fee</span>
            <span className="text-slate-700 font-medium">{formatPrice(serviceFee)}</span>
          </div>
          <div className="flex justify-between items-center text-sm font-medium pt-2 border-t border-slate-100 mt-2">
            <span className="text-slate-500 italic">Total Amount</span>
            <span className="text-slate-900 font-black text-lg">{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between items-center text-sm pt-2">
            <span className="text-slate-500">Date</span>
            <span className="text-slate-700">{createdAt ? new Date(createdAt).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <CreditCard size={14} /> Payment Method
        </h3>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-7 bg-slate-800 rounded-md flex items-center justify-center text-[8px] text-white font-bold italic">CARD</div>
            <span className="text-sm font-bold text-slate-700">•••• •••• •••• 4242</span>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase">Sandbox</span>
        </div>
      </section>
    </footer>
  );
};

export default TransactionDetails;
