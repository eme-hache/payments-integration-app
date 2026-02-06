import { DataSource } from 'typeorm';
import { Product } from './products/entities/product.entity';
import { Transaction } from './transactions/entities/transaction.entity';
import { Customer } from './customers/entities/customer.entity';
import { Delivery } from './deliveries/entities/delivery.entity';
import { TransactionItem } from './transactions/entities/transaction-item.entity';
import * as dotenv from 'dotenv';
import { parse } from 'pg-connection-string';

const nodeEnv = process.env.NODE_ENV || 'development';
dotenv.config({ path: nodeEnv === 'production' ? '.env.production' : '.env' });

const dbConfig = parse(process.env.DATABASE_URL || '');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: dbConfig.host || undefined,
  port: Number(dbConfig.port) || 5432,
  username: dbConfig.user || undefined,
  password: dbConfig.password || undefined,
  database: dbConfig.database || undefined,
  synchronize: true,
  entities: [Product, Transaction, Customer, Delivery, TransactionItem],
  ssl: nodeEnv === 'production' ? {
    rejectUnauthorized: false,
  } : false,
  connectTimeoutMS: 10000,
});

async function seed() {
  console.log('Connecting to database...');
  await AppDataSource.initialize();
  console.log('Database connected for seeding...');

  const productRepository = AppDataSource.getRepository(Product);

  const products = [
    {
      name: 'Wireless Headphones',
      description: 'Noise cancelling high fidelity headphones with 20h battery life.',
      price: 250000,
      stock: 50,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Smart Watch Series 7',
      description: 'Advanced fitness tracker, ECG app, and always-on Retina display.',
      price: 850000,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Mechanical Keyboard RGB',
      description: 'Clicky mechanical keyboard for professionals with customizable lighting.',
      price: 180000,
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Gaming Mouse Pro',
      description: 'High precision wireless gaming mouse with 25k DPI sensor.',
      price: 120000,
      stock: 45,
      imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: '4K Monitor 27"',
      description: 'Ultra HD IPS monitor perfect for creators and gamers.',
      price: 1200000,
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Classic Sunglasses',
      description: 'UV400 protection stylish sunglasses for summer.',
      price: 85000,
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Leather Weekend Bag',
      description: 'Handcrafted premium leather bag for short trips.',
      price: 450000,
      stock: 12,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Running Sneakers',
      description: 'Lightweight running shoes with maximum cushioning.',
      price: 280000,
      stock: 25,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Denim Jacket',
      description: 'Vintage style denim jacket, durable and comfortable.',
      price: 180000,
      stock: 40,
      imageUrl: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Minimalist Wallet',
      description: 'Slim leather wallet with RFID blocking technology.',
      price: 65000,
      stock: 60,
      imageUrl: 'https://images.unsplash.com/photo-1517260739337-6799d239ce83?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Ceramic Coffee Mug',
      description: 'Hand-made ceramic mug, perfect for your morning brew.',
      price: 35000,
      stock: 80,
      imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&auto=format&fit=crop&q=60',
    },
    {
      name: 'Succulent Plant',
      description: 'Easy to care for indoor decorative plant.',
      price: 25000,
      stock: 35,
      imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=60',
    }
  ];

  console.log('Seeding products...');

  for (const productKey of products) {
    const exists = await productRepository.findOneBy({ name: productKey.name });
    if (!exists) {
      await productRepository.save(productKey);
    } else {
      await productRepository.update(exists.id, productKey);
    }
  }

  console.log('Seeding completed.');
  await AppDataSource.destroy();
}

seed().catch((error) => {
  console.error('Error seeding data:', error);
  process.exit(1);
});
