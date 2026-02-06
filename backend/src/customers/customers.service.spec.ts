import { Test, TestingModule } from '@nestjs/testing';
import { CustomersService } from './customers.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { Repository } from 'typeorm';

describe('CustomersService', () => {
  let service: CustomersService;
  let repository: Repository<Customer>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        {
          provide: getRepositoryToken(Customer),
          useValue: {
            find: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn().mockReturnValue({}),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
    repository = module.get<Repository<Customer>>(getRepositoryToken(Customer));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should find all customers', async () => {
    (repository.find as jest.Mock).mockResolvedValue([]);
    expect(await service.findAll()).toEqual([]);
  });

  it('should create a customer', async () => {
    (repository.save as jest.Mock).mockResolvedValue({ id: '1' });
    expect(await service.create({} as any)).toEqual({ id: '1' });
  });

  it('should update a customer', async () => {
    (repository.update as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should find one customer', async () => {
    (repository.findOneBy as jest.Mock).mockResolvedValue({ id: '1' });
    expect(await service.findOne('1')).toEqual({ id: '1' });
  });

  it('should remove a customer', async () => {
    (repository.delete as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.remove('1')).toEqual({ affected: 1 });
  });
});
