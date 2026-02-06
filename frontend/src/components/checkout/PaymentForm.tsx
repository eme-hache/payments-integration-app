import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Calendar, Hash, User, Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { resetTransaction } from '../../store/slices/checkoutSlice';
import { clearCart } from '../../store/slices/cartSlice';
import { usePayment } from '../../hooks/ui/usePayment';
import { useAppDispatch } from '../../hooks/useRedux';
import mastercard from '../../assets/mastercard.svg';
import { Franchise } from '../../types/enums';
import visa from '../../assets/visa.svg';

const PaymentForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    errors,
    formData,
    franchise,
    setFormData,
    initPayment,
    submitPayment,
    handleNumberChange,
    handleExpiryChange,
    initializePaymentGateway
  } = usePayment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      const transaction = await initPayment();

      if (!transaction || !transaction.id || transaction.status !== 'PENDING') {
        throw new Error('Could not initialize transaction. Please try again.');
      }

      const paymentData = await initializePaymentGateway();

      if (!paymentData) {
        throw new Error('Could not initialize payment gateway. Please try again.');
      }

      await submitPayment(paymentData, transaction.acceptanceToken, transaction.id);

      dispatch(clearCart());
      dispatch(resetTransaction());
      navigate(`/transaction/${transaction.id}`)
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden">
      <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-500">
        <div className="relative mx-auto aspect-[85.6/53.98] w-full min-w-[250px] max-w-[80%] md:w-[unset] md:h-64 bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 text-white shadow-lg flex flex-col justify-between overflow-hidden ring-1 ring-white/10">

          <div className="flex justify-between items-start z-10">
            <div className="w-12 h-8 bg-gradient-to-br from-yellow-200 to-yellow-500 rounded-md opacity-90 shadow-sm" />
            <div className="flex items-center gap-2">
              {franchise === Franchise.UNKNOWN
                ? <CreditCard className="opacity-50" />
                : <img src={franchise === Franchise.VISA ? visa : mastercard} alt="Card" className="w-16" />}
            </div>
          </div>

          <div className="text-xl md:text-2xl font-mono tracking-[0.1em] py-4 z-10 truncate">
            {formData.number || '•••• •••• •••• ••••'}
          </div>

          <div className="flex justify-between items-end z-10">
            <div className="flex flex-col">
              <span className="text-[9px] uppercase tracking-widest opacity-60 font-bold mb-1">Card Holder</span>
              <span className="text-sm font-bold uppercase tracking-wide truncate max-w-[140px]">{formData.name || 'YOUR NAME'}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase tracking-widest opacity-60 font-bold mb-1">Expires</span>
              <span className="text-sm font-bold font-mono">{formData.expiry || 'MM/YY'}</span>
            </div>
          </div>

          {/* Subtle patterns */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-primary/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tight pl-1">Card Number</label>
            <div className="relative">
              <input
                type="text"
                placeholder="0000 0000 0000 0000"
                value={formData.number}
                onChange={handleNumberChange}
                className={`w-full bg-slate-50 border-2 ${errors.number ? 'border-red-200 bg-red-50 focus:ring-red-200' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm font-mono`}
              />
              <Hash className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            </div>
            {errors.number && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.number}</p>}
          </div>

          <div className="col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tight pl-1">Card Holder Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="NAME AS IT APPEARS"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value.toUpperCase() })}
                className={`w-full bg-slate-50 border-2 ${errors.name ? 'border-red-200 bg-red-50 focus:ring-red-200' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm`}
              />
              <User className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            </div>
            {errors.name && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.name}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tight pl-1">Expiry</label>
            <div className="relative">
              <input
                type="text"
                placeholder="MM/YY"
                value={formData.expiry}
                onChange={handleExpiryChange}
                maxLength={5}
                className={`w-full bg-slate-50 border-2 ${errors.expiry ? 'border-red-200 bg-red-50 focus:ring-red-200' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm font-mono`}
              />
              <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            </div>
            {errors.expiry && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.expiry}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tight pl-1">CVC</label>
            <div className="relative">
              <input
                type="password"
                placeholder="•••"
                value={formData.cvc}
                onChange={(e) => setFormData({ ...formData, cvc: e.target.value.replace(/\D/g, '').substring(0, 4) })}
                className={`w-full bg-slate-50 border-2 ${errors.cvc ? 'border-red-200 bg-red-50 focus:ring-red-200' : 'border-transparent focus:ring-brand-primary/20'} px-4 py-3 rounded-xl outline-none transition-all text-sm font-mono`}
              />
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            </div>
            {errors.cvc && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.cvc}</p>}
          </div>

          <div className="col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-tight pl-1">Installments</label>
            <select
              value={formData.installments}
              onChange={(e) => setFormData({ ...formData, installments: e.target.value })}
              className="w-full bg-slate-50 border-2 border-slate-100 px-4 py-3 rounded-xl focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all text-sm appearance-none"
            >
              {[1, 2, 3, 6, 12, 24].map(n => <option key={n} value={n}>{n} {n === 1 ? 'installment' : 'installments'} - {n === 1 ? 'No interest' : 'Bank interest applies'}</option>)}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-brand-primary text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : null}
          {isSubmitting ? 'Processing Securely...' : 'Pay with Credit Card'}
        </button>
      </form>
    </div>
  );
};

export default PaymentForm;
