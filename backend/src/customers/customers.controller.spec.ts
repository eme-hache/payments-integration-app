import { Test, TestingModule } from '@nestjs/testing';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';

describe('CustomersController', () => {
  let controller: CustomersController;
  let service: CustomersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        {
          provide: CustomersService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({ id: '1' }),
            create: jest.fn().mockResolvedValue({ id: '1' }),
            update: jest.fn().mockResolvedValue({ affected: 1 }),
            remove: jest.fn().mockResolvedValue({ affected: 1 }),
          },
        },
      ],
    }).compile();

    controller = module.get<CustomersController>(CustomersController);
    service = module.get<CustomersService>(CustomersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all customers', async () => {
    expect(await controller.findAll()).toEqual([]);
  });

  it('should find one customer', async () => {
    expect(await controller.findOne('1')).toEqual({ id: '1' });
  });

  it('should create a customer', async () => {
    expect(await controller.create({} as any)).toEqual({ id: '1' });
  });

  it('should update a customer', async () => {
    expect(await controller.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should remove a customer', async () => {
    expect(await controller.remove('1')).toEqual({ affected: 1 });
  });
});
