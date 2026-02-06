import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StepIndicator from '../components/checkout/StepIndicator';
import OrderSummary from '../components/checkout/OrderSummary';
import { CHECKOUT_COMPONENTS, CHECKOUT_STEPS } from '../constants/checkout';
import { useAppSelector, useAppDispatch } from '../hooks/useRedux';
import { setShippingInfo } from '../store/slices/checkoutSlice';

const CheckoutPage: React.FC = () => {
  const { step } = useAppSelector((state) => state.checkout);
  const user = useAppSelector((state) => state.auth.user);
  const { items } = useAppSelector((state) => state.cart);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const Component = CHECKOUT_COMPONENTS[CHECKOUT_STEPS[step]];

  useEffect(() => {
    if (user) {
      dispatch(setShippingInfo({
        name: user.fullName || '',
        email: user.email || '',
        phone: user.phoneNumber || '',
        address: user.address || '',
        city: 'Bogota',
        region: 'Cundinamarca'
      }));
    }
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium mb-6"
      >
        <ArrowLeft size={18} /> Back to Shopping
      </button>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 ring-1 ring-slate-100 overflow-hidden flex flex-col lg:flex-row">
        <div className="w-full lg:w-2/3 p-6 md:p-8 lg:p-10 order-2 lg:order-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Checkout</h1>
          <p className="text-slate-500 mb-8">Complete your purchase securely.</p>
          <StepIndicator />
          <div className="mt-8">
            {Component && <Component />}
          </div>
        </div>

        <div className="w-full lg:w-1/3 bg-slate-50/50 border-b lg:border-b-0 lg:border-l border-slate-100 p-6 md:p-8 order-1 lg:order-2">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Order Summary</h3>
          <OrderSummary items={items} />
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
