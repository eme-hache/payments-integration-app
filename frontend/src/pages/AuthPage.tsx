import React, { useState } from 'react';
import { useAuth } from '../hooks/ui/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, User, Phone, MapPin, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { validateEmail, validateCardName, validatePhone, validateAddress } from '../utils/validation';

const AuthPage: React.FC = () => {
  const {
    isLogin,
    email,
    setEmail,
    form,
    setForm,
    loading,
    error,
    toggleMode,
    handleAuth
  } = useAuth();

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!isLogin) {
      if (!validateCardName(form.fullName)) {
        newErrors.fullName = 'Full name must be at least 5 characters';
      }
      if (!validatePhone(form.phoneNumber)) {
        newErrors.phoneNumber = 'Invalid phone number (7-15 digits)';
      }
      if (!validateAddress(form.address)) {
        newErrors.address = 'Address required (min 5 characters)';
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      handleAuth(e);
    }
  };

  return (
    <div className="min-h-[70vh] md:min-h-[80vh] flex items-center justify-center p-0 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white md:glass p-8 rounded-none md:rounded-[2rem] shadow-none md:shadow-2xl relative overflow-hidden min-h-full md:min-h-0 flex flex-col justify-center"
      >
        <div className="relative z-10">
          <h1 className="text-3xl font-black text-slate-900 mb-2">
            {isLogin ? 'Welcome Back' : 'Join Us'}
          </h1>
          <p className="text-slate-400 text-sm mb-8">
            {isLogin ? 'Login with your email to continue' : 'Create an account to start shopping'}
          </p>

          <form onSubmit={validateAndSubmit} className="space-y-4" noValidate>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
              <div className="relative">
                < Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  placeholder="name@example.com"
                  className={`w-full bg-slate-50 border-2 ${errors.email ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} pl-12 pr-4 py-4 rounded-2xl outline-none transition-all`}
                  required
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.email}</p>}
            </div>

            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => {
                          setForm({ ...form, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: '' });
                        }}
                        className={`w-full bg-slate-50 border-2 ${errors.fullName ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} pl-12 pr-4 py-4 rounded-2xl outline-none transition-all`}
                        required
                      />
                    </div>
                    {errors.fullName && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.fullName}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input
                        type="text"
                        value={form.phoneNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setForm({ ...form, phoneNumber: val });
                          if (errors.phoneNumber) setErrors({ ...errors, phoneNumber: '' });
                        }}
                        maxLength={15}
                        className={`w-full bg-slate-50 border-2 ${errors.phoneNumber ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} pl-12 pr-4 py-4 rounded-2xl outline-none transition-all`}
                        required
                      />
                    </div>
                    {errors.phoneNumber && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.phoneNumber}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Default Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => {
                          setForm({ ...form, address: e.target.value });
                          if (errors.address) setErrors({ ...errors, address: '' });
                        }}
                        className={`w-full bg-slate-50 border-2 ${errors.address ? 'border-red-200 bg-red-50' : 'border-transparent focus:ring-brand-primary/20'} pl-12 pr-4 py-4 rounded-2xl outline-none transition-all`}
                      />
                    </div>
                    {errors.address && <p className="text-red-500 text-xs font-bold pl-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.address}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <p className="text-red-500 text-xs font-bold bg-red-50 p-3 rounded-xl flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Login Now' : 'Create Account')}
              {!loading && <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />}
            </button>

            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
              <button
                type="button"
                onClick={toggleMode}
                className="w-full py-3 rounded-xl border-2 border-slate-100 text-slate-500 font-bold text-sm hover:border-slate-200 hover:text-slate-800 transition-all"
              >
                {isLogin ? "No account? Create one" : "Has account? Login"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
