import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { UpdateTransactionStatusUseCase } from './application/update-transaction-status.use-case';
import { ProcessPaymentUseCase } from './application/process-payment.use-case';
import { SyncTransactionStatusUseCase } from './application/sync-transaction-status.use-case';
import { EncryptionService } from '../common/services/encryption.service';
import { Result } from '../common/core/result';

describe('TransactionsController', () => {
  let module: TestingModule;
  let controller: TransactionsController;
  let createUseCase: CreateTransactionUseCase;
  let updateUseCase: UpdateTransactionStatusUseCase;
  let processPaymentUseCase: ProcessPaymentUseCase;
  let syncUseCase: SyncTransactionStatusUseCase;
  let service: TransactionsService;
  let encryptionService: EncryptionService;
  let paymentGateway: any;

  beforeEach(async () => {
    paymentGateway = {
      isValidWebhookSignature: jest.fn().mockReturnValue(true),
    };

    module = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        { 
          provide: TransactionsService, 
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({ id: '1' }),
            update: jest.fn().mockResolvedValue({ affected: 1 }),
            remove: jest.fn().mockResolvedValue({ affected: 1 }),
          } 
        },
        { 
          provide: CreateTransactionUseCase, 
          useValue: { execute: jest.fn().mockResolvedValue(Result.ok({ id: 'tx' })) } 
        },
        { 
          provide: UpdateTransactionStatusUseCase, 
          useValue: { execute: jest.fn().mockResolvedValue(Result.ok({ id: 'tx', status: 'APPROVED' })) } 
        },
        { 
          provide: ProcessPaymentUseCase, 
          useValue: { execute: jest.fn().mockResolvedValue(Result.ok({ id: 'tx', status: 'APPROVED' })) } 
        },
        { 
          provide: SyncTransactionStatusUseCase, 
          useValue: { execute: jest.fn().mockResolvedValue(Result.ok({ id: 'tx', status: 'APPROVED' })) } 
        },
        {
          provide: EncryptionService,
          useValue: { decrypt: jest.fn(val => ({ number: '4242', cvc: '123' })) }
        },
        {
          provide: 'IPaymentGateway',
          useValue: paymentGateway
        }
      ],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
    createUseCase = module.get<CreateTransactionUseCase>(CreateTransactionUseCase);
    updateUseCase = module.get<UpdateTransactionStatusUseCase>(UpdateTransactionStatusUseCase);
    processPaymentUseCase = module.get<ProcessPaymentUseCase>(ProcessPaymentUseCase);
    syncUseCase = module.get<SyncTransactionStatusUseCase>(SyncTransactionStatusUseCase);
    service = module.get<TransactionsService>(TransactionsService);
    encryptionService = module.get<EncryptionService>(EncryptionService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a transaction', async () => {
    const dto: any = { productId: 'p', customerId: 'c' };
    const result = await controller.create(dto);
    expect(result).toEqual({ id: 'tx' });
  });

  it('should update status', async () => {
    const result = await controller.updateStatus('id', { status: 'APPROVED' });
    expect(result).toEqual({ id: 'tx', status: 'APPROVED' });
  });

  it('should process payment with encrypted card data', async () => {
    const result = await controller.pay('id', { 
      encryptedCard: 'encrypted-string',
      acceptanceToken: 'acc' 
    });
    expect(encryptionService.decrypt).toHaveBeenCalledWith('encrypted-string');
    expect(result).toEqual({ id: 'tx', status: 'APPROVED' });
  });

  it('should process payment with raw card data (backward compatibility)', async () => {
    const result = await controller.pay('id', { 
      card: {
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '26',
        cardHolder: 'TEST USER'
      },
      acceptanceToken: 'acc' 
    });
    expect(result).toEqual({ id: 'tx', status: 'APPROVED' });
  });

  it('should return all transactions', async () => {
    expect(await controller.findAll()).toEqual([]);
  });

  it('should find one transaction', async () => {
    expect(await controller.findOne('1')).toEqual({ id: 'tx', status: 'APPROVED' });
  });

  it('should return local transaction if sync fails', async () => {
    (syncUseCase.execute as jest.Mock).mockResolvedValue(Result.fail('Sync failed'));
    expect(await controller.findOne('1')).toEqual({ id: '1' });
  });

  describe('handleWebhook', () => {
    const mockBody = {
      event: 'transaction.updated',
      data: {
        transaction: {
          reference: 'REF',
          status: 'APPROVED',
          id: 'gw-123'
        }
      }
    };

    it('should handle webhook success', async () => {
      const result = await controller.handleWebhook(mockBody, 'valid-checksum');
      expect(result).toEqual({ success: true });
      expect(updateUseCase.execute).toHaveBeenCalled();
    });

    it('should fail if signature is invalid', async () => {
      paymentGateway.isValidWebhookSignature.mockReturnValue(false);
      await expect(controller.handleWebhook(mockBody, 'invalid')).rejects.toThrow();
    });

    it('should return success:false if updateUseCase fails', async () => {
      (updateUseCase.execute as jest.Mock).mockResolvedValue(Result.fail('Update failed'));
      const result = await controller.handleWebhook(mockBody, 'valid-checksum');
      expect(result).toEqual({ success: false, error: 'Update failed' });
    });

    it('should ignore other events', async () => {
      const result = await controller.handleWebhook({ event: 'other' }, 'valid-checksum');
      expect(result).toEqual({ success: true });
      expect(updateUseCase.execute).not.toHaveBeenCalled();
    });
  });

  it('should update a transaction', async () => {
    expect(await controller.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should remove a transaction', async () => {
    expect(await controller.remove('1')).toEqual({ affected: 1 });
  });
});
