import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery } from './entities/delivery.entity';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectRepository(Delivery)
    private deliveryRepository: Repository<Delivery>,
  ) {}

  create(createDeliveryDto: any) {
    return this.deliveryRepository.save(createDeliveryDto);
  }

  findAll() {
    return this.deliveryRepository.find();
  }

  findOne(id: string) {
    return this.deliveryRepository.findOneBy({ id });
  }

  update(id: string, updateDeliveryDto: any) {
    return this.deliveryRepository.update(id, updateDeliveryDto);
  }

  remove(id: string) {
    return this.deliveryRepository.delete(id);
  }
}
