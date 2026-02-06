import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TransactionTimeline from '../TransactionTimeline';
import { TransactionStatus } from '../../../types/enums';

describe('TransactionTimeline', () => {
  it('should render initialization and processing steps', () => {
    render(<TransactionTimeline status={TransactionStatus.PENDING} createdAt={new Date().toISOString()} />);
    
    expect(screen.getByText('Transaction Initialized')).toBeInTheDocument();
    expect(screen.getByText('Gateway Processing')).toBeInTheDocument();
  });

  it('should render resolution step when status is not PENDING', () => {
    render(<TransactionTimeline status={TransactionStatus.APPROVED} createdAt={new Date().toISOString()} />);
    
    expect(screen.getByText(/Resolved: APPROVED/)).toBeInTheDocument();
  });
});
