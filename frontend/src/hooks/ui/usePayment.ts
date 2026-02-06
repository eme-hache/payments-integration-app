import { useState, useEffect } from 'react';
import { validateLuhn, validateCardName, validateCvc, validateExpiry } from '../../utils/validation';
import { createTransaction, processPayment } from '../../store/slices/checkoutSlice';
import type { PaymentData, SecData, SecError } from '../../types/checkout';
import type { Card, CardPaymentData } from '../../types/checkout';
import { useAppSelector, useAppDispatch } from '../useRedux';
import { encryptCardData } from '../../utils/encryption';
import { detectFranchise } from '../../utils/payment';
import { Franchise } from '../../types/enums';

const CARD_INITIAL_STATE: Card = {
  number: '',
  name: '',
  expiry: '',
  cvc: '',
  installments: '1'
}

export const usePayment = () => {
  const [franchise, setFranchise] = useState<Franchise>(Franchise.UNKNOWN);
  const [formData, setFormData] = useState<Card>(CARD_INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { shippingInfo } = useAppSelector((state) => state.checkout);
  const { items } = useAppSelector((state) => state.cart);
  const user = useAppSelector((state) => state.auth.user);

  const dispatch = useAppDispatch();

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
    setFormData({ ...formData, number: val });
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    setFormData({ ...formData, expiry: val });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!validateLuhn(formData.number)) newErrors.number = 'Invalid card number';
    if (!validateCardName(formData.name)) newErrors.name = 'Full name required (min 5 chars)';
    if (!validateExpiry(formData.expiry)) newErrors.expiry = 'Invalid expiry';
    if (!validateCvc(formData.cvc)) newErrors.cvc = 'Invalid CVC';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const initPayment = async () => {
    if (items.length === 0 || !user || !validateForm()) return;

    const resultAction = await dispatch(createTransaction({
      items: items.map(item => ({
        productId: item.id,
        quantity: item.quantity
      })),
      customerId: user.id,
      deliveryInfo: {
        name: shippingInfo.name,
        email: shippingInfo.email,
        address: shippingInfo.address,
        city: shippingInfo.city,
        region: shippingInfo.region,
        phone: shippingInfo.phone,
      }
    }));

    if (!createTransaction.fulfilled.match(resultAction)) {
      throw new Error('Could not start transaction. Please check your cart or try again.');
    }

    return resultAction.payload;
  };

  const initializePaymentGateway = async () => {
    if (!validateForm()) return;

    // @ts-ignore
    const wompi = window.$wompi || window.wompi;

    if (!wompi) {
      throw new Error('Wompi security library not loaded. Please refresh.');
    }

    const [expMonth, expYear] = formData.expiry.split('/');
    let paymentData: CardPaymentData | null = null;

    const cardData = {
      number: formData.number.replace(/\s/g, ''),
      cvc: formData.cvc,
      expMonth,
      expYear,
      cardHolder: formData.name
    };

    const encryptedCard = await encryptCardData(cardData);

    await wompi.initialize((secData: SecData, secErr: SecError | null) => {
      if (secErr) {
        throw new Error('Security validation failed.');
      }

      const sessionId = secData.sessionId;
      const deviceId = secData.deviceData?.deviceID;

      paymentData = {
        encryptedCard,
        installments: parseInt(formData.installments),
        sessionId,
        deviceId
      };
    });

    return paymentData;
  };

  const submitPayment = async (cardData: CardPaymentData, acceptanceToken: string, transactionId: string) => {
    const paymentData: PaymentData = {
      encryptedCard: cardData.encryptedCard,
      acceptanceToken,
      installments: cardData.installments,
      sessionId: cardData.sessionId,
      deviceId: cardData.deviceId
    };

    const resultAction = await dispatch(processPayment({
      id: transactionId,
      paymentData
    }));

    if (!processPayment.fulfilled.match(resultAction)) {
      throw new Error('Could not process payment. Please try again.');
    }
  };

  useEffect(() => {
    setFranchise(detectFranchise(formData.number));
    if (errors.number && validateLuhn(formData.number)) {
      setErrors(prev => ({ ...prev, number: '' }));
    }
  }, [formData.number, errors.number]);

  return {
    items,
    errors,
    formData,
    franchise,
    setErrors,
    setFormData,
    initPayment,
    validateForm,
    submitPayment,
    handleNumberChange,
    handleExpiryChange,
    initializePaymentGateway
  };
};
