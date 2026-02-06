export const validateLuhn = (number: string): boolean => {
  const cleanNumber = number.replace(/\D/g, '');
  if (cleanNumber.length < 13) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i));

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};

export const validateCardName = (name: string): boolean => {
  return name.trim().length >= 5;
};

export const validateCvc = (cvc: string): boolean => {
  return /^\d{3,4}$/.test(cvc);
};

export const validateExpiry = (expiry: string): boolean => {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return false;

  const [month, year] = expiry.split('/').map(Number);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = parseInt(now.getFullYear().toString().slice(-2));
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;

  return true;
};

export const validatePhone = (phone: string): boolean => {
  return /^\d{7,15}$/.test(phone.replace(/\D/g, ''));
};

export const validateAddress = (address: string): boolean => {
  return address.trim().length >= 5;
};

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
