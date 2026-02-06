import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesService } from './deliveries.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Delivery } from './entities/delivery.entity';
import { Repository } from 'typeorm';

describe('DeliveriesService', () => {
  let service: DeliveriesService;
  let repository: Repository<Delivery>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveriesService,
        {
          provide: getRepositoryToken(Delivery),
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

    service = module.get<DeliveriesService>(DeliveriesService);
    repository = module.get<Repository<Delivery>>(getRepositoryToken(Delivery));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all deliveries', async () => {
    (repository.find as jest.Mock).mockResolvedValue([]);
    expect(await service.findAll()).toEqual([]);
  });

  it('should find one delivery', async () => {
    (repository.findOneBy as jest.Mock).mockResolvedValue({ id: '1' });
    expect(await service.findOne('1')).toEqual({ id: '1' });
  });

  it('should create a delivery', async () => {
    (repository.save as jest.Mock).mockResolvedValue({ id: '1' });
    expect(await service.create({} as any)).toEqual({ id: '1' });
  });

  it('should update a delivery', async () => {
    (repository.update as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should remove a delivery', async () => {
    (repository.delete as jest.Mock).mockResolvedValue({ affected: 1 });
    expect(await service.remove('1')).toEqual({ affected: 1 });
  });
});
