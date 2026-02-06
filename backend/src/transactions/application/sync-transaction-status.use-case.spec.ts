import { Test, TestingModule } from '@nestjs/testing';
import { SyncTransactionStatusUseCase } from './sync-transaction-status.use-case';
import { UpdateTransactionStatusUseCase } from './update-transaction-status.use-case';
import { Result } from '../../common/core/result';

describe('SyncTransactionStatusUseCase', () => {
  let useCase: SyncTransactionStatusUseCase;
  let transactionsService: any;
  let paymentGatewayService: any;
  let updateTransactionStatusUseCase: any;

  beforeEach(async () => {
    transactionsService = {
      findOne: jest.fn(),
    };
    paymentGatewayService = {
      getTransactionStatus: jest.fn(),
    };
    updateTransactionStatusUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyncTransactionStatusUseCase,
        { provide: 'ITransactionsRepository', useValue: transactionsService },
        { provide: 'IPaymentGateway', useValue: paymentGatewayService },
        { provide: UpdateTransactionStatusUseCase, useValue: updateTransactionStatusUseCase },
      ],
    }).compile();

    useCase = module.get<SyncTransactionStatusUseCase>(SyncTransactionStatusUseCase);
  });

  it('should fail if transaction not found', async () => {
    transactionsService.findOne.mockResolvedValue(null);
    const result = await useCase.execute('none');
    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('Transaction not found');
  });

  it('should return ok if status is not PENDING', async () => {
    transactionsService.findOne.mockResolvedValue({ id: '1', status: 'APPROVED', gatewayId: 'gw' });
    const result = await useCase.execute('1');
    expect(result.isSuccess).toBe(true);
    expect(paymentGatewayService.getTransactionStatus).not.toHaveBeenCalled();
  });

  it('should return ok if missing gatewayId', async () => {
    transactionsService.findOne.mockResolvedValue({ id: '1', status: 'PENDING', gatewayId: null });
    const result = await useCase.execute('1');
    expect(result.isSuccess).toBe(true);
    expect(paymentGatewayService.getTransactionStatus).not.toHaveBeenCalled();
  });

  it('should sync and update if status changed in gateway', async () => {
    const mockTx = { id: '1', status: 'PENDING', gatewayId: 'gw' };
    transactionsService.findOne.mockResolvedValue(mockTx);
    paymentGatewayService.getTransactionStatus.mockResolvedValue({
      data: { status: 'APPROVED' }
    });
    updateTransactionStatusUseCase.execute.mockResolvedValue(Result.ok({ ...mockTx, status: 'APPROVED' }));

    const result = await useCase.execute('1');
    
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().status).toBe('APPROVED');
    expect(updateTransactionStatusUseCase.execute).toHaveBeenCalledWith(expect.objectContaining({
      status: 'APPROVED'
    }));
  });

  it('should not update if status is the same in gateway', async () => {
    const mockTx = { id: '1', status: 'PENDING', gatewayId: 'gw' };
    transactionsService.findOne.mockResolvedValue(mockTx);
    paymentGatewayService.getTransactionStatus.mockResolvedValue({
      data: { status: 'PENDING' }
    });

    const result = await useCase.execute('1');
    
    expect(result.isSuccess).toBe(true);
    expect(updateTransactionStatusUseCase.execute).not.toHaveBeenCalled();
  });

  it('should handle gateway errors and return current transaction', async () => {
    const mockTx = { id: '1', status: 'PENDING', gatewayId: 'gw' };
    transactionsService.findOne.mockResolvedValue(mockTx);
    paymentGatewayService.getTransactionStatus.mockRejectedValue(new Error('Gateway error'));

    const result = await useCase.execute('1');
    
    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual(mockTx);
  });
});
