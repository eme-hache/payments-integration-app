import React from 'react';
import { ShoppingCart, CreditCard, LogOut, User } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { toggleCart } from '../../store/slices/cartSlice';
import { logout } from '../../store/slices/authSlice';
import type { CartItem } from '../../types/cart';

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const user = useAppSelector((state) => state.auth.user);

  const itemCount = cartItems.reduce((acc: number, item: CartItem) => acc + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 glass px-6 py-4 flex justify-between items-center transition-all duration-300">
      <div className="flex items-center gap-2 group cursor-pointer">
        <div className="bg-brand-primary p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300">
          <CreditCard className="text-white" size={24} />
        </div>
        <a href="/" className="text-xl font-black text-slate-900 tracking-tighter">
          PAY<span className="text-brand-primary">NEXT</span>
        </a>
      </div>

      <div className="flex items-center gap-6">
        {user && (
          <div className="flex items-center gap-3 pr-4 border-r border-slate-100">
            <div className="hidden md:flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                <User size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Hello,</span>
                <span className="text-xs font-black text-slate-900">{user.fullName}</span>
              </div>
            </div>
            <button
              onClick={() => dispatch(logout())}
              className="ml-2 p-2 text-slate-600 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}

        <button
          onClick={() => dispatch(toggleCart())}
          className="relative group p-2 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <ShoppingCart className="text-slate-600 group-hover:text-brand-primary transition-colors" size={24} />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-in zoom-in">
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
