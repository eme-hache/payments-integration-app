import { Test, TestingModule } from '@nestjs/testing';
import { ProcessPaymentUseCase } from './process-payment.use-case';
import { UpdateTransactionStatusUseCase } from './update-transaction-status.use-case';
import { Result } from '../../common/core/result';

describe('ProcessPaymentUseCase', () => {
  let useCase: ProcessPaymentUseCase;
  let transactionsService: any;
  let paymentGatewayService: any;
  let updateStatusUseCase: any;

  const mockTransaction = {
    id: 'tx-123',
    reference: 'REF-123',
    total: 100000,
    status: 'PENDING',
    customer: {
      email: 'test@example.com',
      fullName: 'John Doe',
      phoneNumber: '1234567',
    },
    delivery: {
      address: 'Street 1',
      city: 'City',
      region: 'Region',
      phone: '1234567',
    }
  };

  beforeEach(async () => {
    transactionsService = {
      findOne: jest.fn().mockResolvedValue(mockTransaction),
      update: jest.fn().mockResolvedValue(true),
    };
    paymentGatewayService = {
      generateSignature: jest.fn().mockReturnValue('mock-signature'),
      tokenizeCard: jest.fn().mockResolvedValue({
        data: { id: 'card-token-123' }
      }),
      createTransaction: jest.fn().mockResolvedValue({
        data: { id: 'gw-123', status: 'APPROVED' }
      }),
    };
    updateStatusUseCase = {
      execute: jest.fn().mockResolvedValue(Result.ok({ id: 'tx-123', status: 'APPROVED' }))
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessPaymentUseCase,
        { provide: 'ITransactionsRepository', useValue: transactionsService },
        { provide: 'IPaymentGateway', useValue: paymentGatewayService },
        { provide: UpdateTransactionStatusUseCase, useValue: updateStatusUseCase },
      ],
    }).compile();

    useCase = module.get<ProcessPaymentUseCase>(ProcessPaymentUseCase);
  });

  it('should process payment successfully', async () => {
    const dto = {
      transactionId: 'tx-123',
      card: {
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '26',
        cardHolder: 'TEST USER'
      },
      acceptanceToken: 'acc-123',
    };

    const result = await useCase.execute(dto);

    expect(result.isSuccess).toBe(true);
    expect(paymentGatewayService.tokenizeCard).toHaveBeenCalled();
    expect(paymentGatewayService.createTransaction).toHaveBeenCalled();
  });

  it('should fail if transaction not found', async () => {
    transactionsService.findOne.mockResolvedValue(null);
    const result = await useCase.execute({ 
      transactionId: 'none', 
      card: { number: '4242', cvc: '123', expMonth: '12', expYear: '26', cardHolder: 'TEST' },
      acceptanceToken: 'a' 
    });
    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('Transaction not found');
  });

  it('should fail if transaction is not pending', async () => {
    transactionsService.findOne.mockResolvedValue({ ...mockTransaction, status: 'APPROVED' });
    const result = await useCase.execute({ 
      transactionId: 'tx', 
      card: { number: '4242', cvc: '123', expMonth: '12', expYear: '26', cardHolder: 'TEST' },
      acceptanceToken: 'a' 
    });
    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('already in status: APPROVED');
  });

  it('should handle gateway errors', async () => {
    paymentGatewayService.tokenizeCard.mockRejectedValue(new Error('Gateway down'));
    const result = await useCase.execute({ 
      transactionId: 'tx-123', 
      card: { number: '4242', cvc: '123', expMonth: '12', expYear: '26', cardHolder: 'TEST' },
      acceptanceToken: 'a' 
    });
    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('Gateway error: Gateway down');
  });
});
