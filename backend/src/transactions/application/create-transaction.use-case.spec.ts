import { Test, TestingModule } from '@nestjs/testing';
import { CreateTransactionUseCase } from './create-transaction.use-case';
import { Result } from '../../common/core/result';
import { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { IProductsRepository } from '../../products/domain/products.repository.interface';
import { IPaymentGateway } from '../../payment-gateway/payment-gateway.interface';

describe('CreateTransactionUseCase', () => {
  let useCase: CreateTransactionUseCase;
  let transactionsService: Partial<ITransactionsRepository>;
  let productsService: Partial<IProductsRepository>;
  let paymentGatewayService: Partial<IPaymentGateway>;

  beforeEach(async () => {
    transactionsService = {
      createTransactionWithDetails: jest.fn(),
    };
    productsService = {
      findOne: jest.fn(),
    };
    paymentGatewayService = {
      getPresignedAcceptance: jest.fn().mockResolvedValue({
        data: {
          presigned_acceptance: {
            acceptance_token: 'mock-token'
          }
        }
      }),
      generateSignature: jest.fn().mockReturnValue('mock-signature'),
      pubKey: 'mock-pub-key'
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateTransactionUseCase,
        { provide: 'ITransactionsRepository', useValue: transactionsService },
        { provide: 'IProductsRepository', useValue: productsService },
        { provide: 'IPaymentGateway', useValue: paymentGatewayService },
      ],
    }).compile();

    useCase = module.get<CreateTransactionUseCase>(CreateTransactionUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should fail if product not found', async () => {
    (productsService.findOne as jest.Mock).mockResolvedValue(null);

    const result = await useCase.execute({
      items: [{ productId: 'invalid-id', quantity: 1 }],
      customerId: 'customer-id',
      deliveryInfo: { address: 'Calle 1', city: 'Bogota', phone: '123', region: 'Antioquia' }
    });

    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('Product with id invalid-id not found');
  });

  it('should fail if product out of stock', async () => {
    (productsService.findOne as jest.Mock).mockResolvedValue({ id: 'id', name: 'Product 1', stock: 0 });

    const result = await useCase.execute({
      items: [{ productId: 'id', quantity: 1 }],
      customerId: 'customer-id',
      deliveryInfo: { address: 'Calle 1', city: 'Bogota', phone: '123', region: 'Antioquia' }
    });

    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('Insufficient stock for product Product 1');
  });

  it('should create transaction if stock available', async () => {
    const mockProduct = { id: 'prod-id', stock: 10, price: 1000, name: 'Product 1' };
    const mockTransaction = { id: 'tx-id', reference: 'REF' };

    (productsService.findOne as jest.Mock).mockResolvedValue(mockProduct);
    (transactionsService.createTransactionWithDetails as jest.Mock).mockResolvedValue(mockTransaction);

    const result = await useCase.execute({
      items: [{ productId: 'prod-id', quantity: 2 }],
      customerId: 'cust-id',
      deliveryInfo: { address: 'Calle 1', city: 'Bogota', phone: '123', region: 'Antioquia' }
    });

    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual({
      ...mockTransaction,
      acceptanceToken: 'mock-token',
      signature: 'mock-signature',
      publicKey: 'mock-pub-key'
    });
  });

  it('should handle service errors', async () => {
    (productsService.findOne as jest.Mock).mockResolvedValue({ id: 'p', stock: 10, price: 1000, name: 'p' });
    (transactionsService.createTransactionWithDetails as jest.Mock).mockRejectedValue(new Error('DB Error'));

    const result = await useCase.execute({
      items: [{ productId: 'p', quantity: 1 }],
      customerId: 'c',
      deliveryInfo: { address: 'a', city: 'c', phone: 'p', region: 'r' }
    });

    expect(result.isFailure).toBe(true);
    expect(result.error).toBe('DB Error');
  });
});
