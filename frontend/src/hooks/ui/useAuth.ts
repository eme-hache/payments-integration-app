import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../useRedux';
import { loginByEmail, registerByEmail, clearError } from '../../store/slices/authSlice';

export const useAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phoneNumber: '',
    address: ''
  });

  const dispatch = useAppDispatch();
  const { loading, error, user } = useAppSelector(state => state.auth);

  const toggleMode = () => {
    setIsLogin(!isLogin);
    dispatch(clearError());
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      dispatch(loginByEmail(email));
    } else {
      dispatch(registerByEmail({ email, ...form }));
    }
  };

  return {
    isLogin,
    email,
    setEmail,
    form,
    setForm,
    loading,
    error,
    user,
    toggleMode,
    handleAuth
  };
};
