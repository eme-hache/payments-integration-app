import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';

describe('DeliveriesController', () => {
  let controller: DeliveriesController;
  let service: DeliveriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveriesController],
      providers: [
        {
          provide: DeliveriesService,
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

    controller = module.get<DeliveriesController>(DeliveriesController);
    service = module.get<DeliveriesService>(DeliveriesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all deliveries', async () => {
    expect(await controller.findAll()).toEqual([]);
  });

  it('should find one delivery', async () => {
    expect(await controller.findOne('1')).toEqual({ id: '1' });
  });

  it('should create a delivery', async () => {
    expect(await controller.create({} as any)).toEqual({ id: '1' });
  });

  it('should update a delivery', async () => {
    expect(await controller.update('1', {} as any)).toEqual({ affected: 1 });
  });

  it('should remove a delivery', async () => {
    expect(await controller.remove('1')).toEqual({ affected: 1 });
  });
});
