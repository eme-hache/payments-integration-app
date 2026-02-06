import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: ProductsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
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

    controller = module.get<ProductsController>(ProductsController);
    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all products', async () => {
    expect(await controller.findAll()).toEqual([]);
  });

  it('should return one product', async () => {
    expect(await controller.findOne('1')).toEqual({ id: '1' });
  });

  it('should create a product', async () => {
    expect(await controller.create({} as any)).toEqual({ id: '1' });
  });

  it('should update a product', async () => {
    expect(await controller.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should remove a product', async () => {
    expect(await controller.remove('1')).toEqual({ affected: 1 });
  });
});
