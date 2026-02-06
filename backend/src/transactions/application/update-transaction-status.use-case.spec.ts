import { Test, TestingModule } from '@nestjs/testing';
import { UpdateTransactionStatusUseCase } from './update-transaction-status.use-case';
import { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { IProductsRepository } from '../../products/domain/products.repository.interface';

describe('UpdateTransactionStatusUseCase', () => {
  let useCase: UpdateTransactionStatusUseCase;
  let transactionsService: Partial<ITransactionsRepository>;
  let productsService: Partial<IProductsRepository>;

  beforeEach(async () => {
    transactionsService = {
      findOne: jest.fn(),
      findByReference: jest.fn(),
      update: jest.fn(),
    };
    productsService = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateTransactionStatusUseCase,
        { provide: 'ITransactionsRepository', useValue: transactionsService },
        { provide: 'IProductsRepository', useValue: productsService },
      ],
    }).compile();

    useCase = module.get<UpdateTransactionStatusUseCase>(UpdateTransactionStatusUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should fail if transaction not found', async () => {
    (transactionsService.findOne as jest.Mock).mockResolvedValue(null);

    const result = await useCase.execute({
      transactionId: 'invalid-id',
      status: 'APPROVED'
    });

    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('Transaction not found');
  });

  it('should fail if transaction already processed', async () => {
    (transactionsService.findOne as jest.Mock).mockResolvedValue({ status: 'APPROVED' });

    const result = await useCase.execute({ transactionId: 'id', status: 'APPROVED' });

    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('already processed');
  });

  it('should fail if insufficient stock', async () => {
    const mockProduct = { id: 'prod-id', name: 'Product 1', stock: 0 };
    const mockTransaction = {
      id: 'tx-id',
      status: 'PENDING',
      items: [{ productId: 'prod-id', quantity: 1, product: mockProduct }]
    };

    (transactionsService.findOne as jest.Mock).mockResolvedValue(mockTransaction);

    const result = await useCase.execute({ transactionId: 'tx-id', status: 'APPROVED' });

    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('Insufficient stock for product Product 1');
  });

  it('should handle general exceptions', async () => {
    (transactionsService.findOne as jest.Mock).mockRejectedValue(new Error('Unexpected error'));

    const result = await useCase.execute({ transactionId: 'id', status: 'APPROVED' });

    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('Unexpected error');
  });

  it('should update stock and status if approved', async () => {
    const mockProduct = { id: 'prod-id', name: 'Product 1', stock: 5 };
    const mockTransaction = {
      id: 'tx-id',
      status: 'PENDING',
      items: [{ productId: 'prod-id', quantity: 1, product: mockProduct }]
    };

    (transactionsService.findOne as jest.Mock)
      .mockResolvedValueOnce(mockTransaction)
      .mockResolvedValueOnce({ ...mockTransaction, status: 'APPROVED' });
    (productsService.update as jest.Mock).mockResolvedValue({});
    (transactionsService.update as jest.Mock).mockResolvedValue({});

    const result = await useCase.execute({
      transactionId: 'tx-id',
      status: 'APPROVED'
    });

    expect(result.isSuccess).toBe(true);
    expect(productsService.update).toHaveBeenCalledWith('prod-id', { stock: 4 });
    expect(transactionsService.update).toHaveBeenCalledWith('tx-id', expect.objectContaining({ status: 'APPROVED' }));
  });
});
