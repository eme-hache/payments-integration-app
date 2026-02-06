import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { DataSource } from 'typeorm';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let repository: any;
  let dataSource: any;

  beforeEach(async () => {
    repository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((d) => d),
      save: jest.fn().mockImplementation((d) => Promise.resolve({ id: 'tx-id', ...d })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    dataSource = {
      createQueryRunner: jest.fn().mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
        manager: {
          create: jest.fn().mockReturnValue({ id: '1' }),
          save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
        },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: getRepositoryToken(Transaction), useValue: repository },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create basic transaction', async () => {
    const dto = { reference: 'REF' };
    const result = await service.create(dto as any);
    expect(result.id).toBe('tx-id');
    expect(repository.create).toHaveBeenCalled();
  });

  it('should find all with relations', async () => {
    await service.findAll();
    expect(repository.find).toHaveBeenCalledWith({ relations: ['customer', 'delivery', 'items', 'items.product'] });
  });

  it('should find one', async () => {
    repository.findOne.mockResolvedValue({ id: '1' });
    await service.findOne('1');
    expect(repository.findOne).toHaveBeenCalledWith(expect.objectContaining({ where: { id: '1' } }));
  });

  it('should update', async () => {
    await service.update('1', { status: 'APPROVED' });
    expect(repository.update).toHaveBeenCalled();
  });

  it('should remove', async () => {
    await service.remove('1');
    expect(repository.delete).toHaveBeenCalledWith('1');
  });

  it('should handle error in atomic transaction', async () => {
    const queryRunner = dataSource.createQueryRunner();
    queryRunner.manager.save.mockRejectedValue(new Error('DB Error'));

    await expect(service.createTransactionWithDetails({}, {})).rejects.toThrow('DB Error');
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalled();
  });

  it('should create transaction with details successfully', async () => {
    const queryRunner = dataSource.createQueryRunner();
    repository.findOne.mockResolvedValue({ id: '1', relations: true });

    const result = await service.createTransactionWithDetails({ id: 'tx' }, { address: 'a' });

    expect(result).toBeDefined();
    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(queryRunner.manager.save).toHaveBeenCalledTimes(2);
  });

  it('should find by reference', async () => {
    repository.findOne.mockResolvedValue({ reference: 'REF' });
    await service.findByReference('REF');
    expect(repository.findOne).toHaveBeenCalledWith(expect.objectContaining({ where: { reference: 'REF' } }));
  });
});
