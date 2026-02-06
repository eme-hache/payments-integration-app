import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight, Plus, Minus } from 'lucide-react';
import { toggleCart, removeFromCart, updateQuantity } from '../../store/slices/cartSlice';
import { useAppSelector, useAppDispatch } from '../../hooks/useRedux';
import type { CartItem } from '../../types/cart';
import { formatPrice } from '../../utils/payment';

const CartDrawer: React.FC = () => {
  const { items, isOpen } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const subtotal = items.reduce((acc: number, item: CartItem) => acc + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleCart())}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
          >
            <header className="p-6 flex justify-between items-center border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-brand-primary" size={24} />
                <h2 className="text-xl font-bold text-slate-900">Your Cart</h2>
                <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-1 rounded-full">
                  {items.length}
                </span>
              </div>
              <button
                onClick={() => dispatch(toggleCart())}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                title="Close cart"
              >
                <X size={20} />
              </button>
            </header>

            <ul className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <li className="flex flex-col items-center justify-center h-full text-center gap-4">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                    <ShoppingBag size={40} />
                  </div>
                  <p className="text-slate-500 font-medium">Your cart is empty.</p>
                  <button
                    onClick={() => dispatch(toggleCart())}
                    className="text-brand-primary font-bold hover:underline"
                  >
                    Go shopping
                  </button>
                </li>
              ) : (
                items.map((item: CartItem) => (
                  <li key={item.id} className="flex gap-4 group">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 bg-slate-100 rounded-2xl object-cover flex-shrink-0 border border-slate-100"
                    />
                    <div className="flex-1 flex flex-col justify-center gap-2">
                      <h4 className="font-bold text-slate-800 leading-tight">{item.name}</h4>
                      <div className="flex justify-between items-center">
                        <span className="text-brand-primary font-bold">
                          {formatPrice(item.price)}
                        </span>

                        <div className="flex items-center bg-slate-50 rounded-lg p-1 gap-3">
                          <button
                            onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                            className="p-1 hover:bg-white hover:shadow-sm rounded-md transition-all text-slate-400 hover:text-brand-primary"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-bold text-slate-700 min-w-[1rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                            disabled={item.quantity >= item.stock}
                            className={`p-1 rounded-md transition-all ${item.quantity >= item.stock ? 'text-slate-300 cursor-not-allowed' : 'hover:bg-white hover:shadow-sm text-slate-400 hover:text-brand-primary'}`}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 self-start"
                      aria-label="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </li>
                ))
              )}
            </ul>

            {items.length > 0 && (
              <footer className="p-6 border-t border-slate-100 bg-slate-50/50 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="text-2xl font-black text-slate-900 leading-none">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest font-bold">
                  Taxes and shipping calculated at checkout
                </p>
                <button
                  onClick={() => {
                    dispatch(toggleCart());
                    navigate('/checkout');
                  }}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 group uppercase tracking-wider text-sm"
                >
                  Checkout Now
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
