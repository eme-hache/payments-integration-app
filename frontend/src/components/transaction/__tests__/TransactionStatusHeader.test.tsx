import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TransactionStatusHeader from '../TransactionStatusHeader';
import { TransactionStatus } from '../../../types/enums';

describe('TransactionStatusHeader', () => {
  it('should render APPROVED status correctly', () => {
    render(<TransactionStatusHeader status={TransactionStatus.APPROVED} reference="REF123" />);
    
    expect(screen.getByText('Payment Successful')).toBeInTheDocument();
    expect(screen.getByText('REF123')).toBeInTheDocument();
  });

  it('should render PENDING status with pulse animation', () => {
    render(<TransactionStatusHeader status={TransactionStatus.PENDING} reference="REF_PEND" />);
    
    expect(screen.getByText('Processing Payment')).toBeInTheDocument();
    expect(screen.getByText(/UPDATING REAL-TIME STATUS/)).toBeInTheDocument();
  });

  it('should render DECLINED status correctly', () => {
    render(<TransactionStatusHeader status={TransactionStatus.DECLINED} reference="REF_DEC" />);
    
    expect(screen.getByText('Payment Declined')).toBeInTheDocument();
  });
});
