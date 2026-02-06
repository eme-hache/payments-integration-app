import { Product } from '../entities/product.entity';

export interface IProductsRepository {
  findAll(): Promise<Product[]>;
  findOne(id: string): Promise<Product | null>;
  update(id: string, data: any): Promise<any>;
}
