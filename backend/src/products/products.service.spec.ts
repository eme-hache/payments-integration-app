import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: Repository<Product>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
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

    service = module.get<ProductsService>(ProductsService);
    repository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all products', async () => {
    const products = [{ id: '1', name: 'Product 1' }];
    (repository.find as jest.Mock).mockResolvedValue(products);
    expect(await service.findAll()).toEqual(products);
  });

  it('should find one product', async () => {
    const product = { id: '1', name: 'Product 1' };
    (repository.findOneBy as jest.Mock).mockResolvedValue(product);
    expect(await service.findOne('1')).toEqual(product);
  });

  it('should create a product', async () => {
    const dto = { name: 'P', description: 'D', price: 100, stock: 10 };
    (repository.save as jest.Mock).mockResolvedValue({ id: '1', ...dto });
    expect(await service.create(dto)).toEqual({ id: '1', ...dto });
  });

  it('should update a product', async () => {
    (repository.update as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.update('1', { name: 'New' })).toEqual({ affected: 1 });
  });

  it('should remove a product', async () => {
    (repository.delete as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.remove('1')).toEqual({ affected: 1 });
  });
});
