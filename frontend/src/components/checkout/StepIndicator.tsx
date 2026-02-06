import React from 'react';
import { CHECKOUT_STEPS } from '../../constants/checkout';
import { useAppSelector } from '../../hooks/useRedux';

const StepIndicator: React.FC = () => {
  const { step } = useAppSelector((state) => state.checkout);

  return (
    <div className="mb-10 flex items-center gap-4">
      {CHECKOUT_STEPS.map((s, index) => (
        <div
          key={`step-${index}-${s}`}
          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors 
            ${index === step
              ? 'bg-brand-primary text-white'
              : 'bg-green-100 text-green-600'
            }`}
        >
          {index + 1}
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
