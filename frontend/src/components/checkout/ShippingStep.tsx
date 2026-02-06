import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ChevronRight, AlertCircle } from 'lucide-react';
import { validateAddress, validateCardName, validatePhone } from '../../utils/validation';
import { nextStep, setShippingInfo } from '../../store/slices/checkoutSlice';
import type { ShippingInfo } from '../../types/checkout';
import { useAppSelector } from '../../hooks/useRedux';

const ShippingStep: React.FC = () => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { shippingInfo } = useAppSelector((state) => state.checkout);
  const dispatch = useDispatch();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!validateCardName(shippingInfo.name)) newErrors.name = 'Name must be at least 5 characters';
    if (!validatePhone(shippingInfo.phone)) newErrors.phone = 'Invalid phone number (7-15 digits)';
    if (!validateAddress(shippingInfo.address)) newErrors.address = 'Address required (min 5 chars)';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (validate()) {
      dispatch(nextStep());
    }
  };

  const handleShippingInfoChange = (info: ShippingInfo) => {
    dispatch(setShippingInfo(info));
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Shipping</h2>
        <p className="text-slate-400 text-sm">Where should we send your premium goods?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Full Name</label>
          <input
            type="text"
            value={shippingInfo.name}
            onChange={e => handleShippingInfoChange({ ...shippingInfo, name: e.target.value })}
            className={`w-full bg-slate-50 border-2 ${errors.name ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm`}
          />
          {errors.name && <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.name}</p>}
        </div>
        <div className="col-span-2 space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Email</label>
          <input
            type="email"
            value={shippingInfo.email}
            className="w-full bg-slate-50 border-none px-4 py-3 rounded-xl text-sm opacity-60 cursor-not-allowed"
            readOnly
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Phone</label>
          <input
            type="text"
            value={shippingInfo.phone}
            onChange={e => {
              const val = e.target.value.replace(/\D/g, '');
              handleShippingInfoChange({ ...shippingInfo, phone: val });
            }}
            maxLength={15}
            className={`w-full bg-slate-50 border-2 ${errors.phone ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm`}
          />
          {errors.phone && <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.phone}</p>}
        </div>
        <div className="col-span-2 space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Address</label>
          <input
            type="text"
            value={shippingInfo.address}
            onChange={e => handleShippingInfoChange({ ...shippingInfo, address: e.target.value })}
            className={`w-full bg-slate-50 border-2 ${errors.address ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm`}
            placeholder="Address, Building, Apartment"
          />
          {errors.address && <p className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.address}</p>}
        </div>
      </div>

      <button
        onClick={handleContinue}
        className="w-full bg-slate-900 text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 mt-4 disabled:opacity-50 active:scale-95"
      >
        Continue to Payment
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default ShippingStep;
