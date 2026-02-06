import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { Transaction } from './entities/transaction.entity';
import { TransactionItem } from './entities/transaction-item.entity';
import { PaymentGatewayModule } from '../payment-gateway/payment-gateway.module';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { UpdateTransactionStatusUseCase } from './application/update-transaction-status.use-case';
import { ProductsModule } from '../products/products.module';
import { ProcessPaymentUseCase } from './application/process-payment.use-case';
import { SyncTransactionStatusUseCase } from './application/sync-transaction-status.use-case';
import { EncryptionService } from '../common/services/encryption.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, TransactionItem]),
    PaymentGatewayModule,
    ProductsModule,
  ],
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    EncryptionService,
    {
      provide: 'ITransactionsRepository',
      useClass: TransactionsService,
    },
    CreateTransactionUseCase,
    UpdateTransactionStatusUseCase,
    ProcessPaymentUseCase,
    SyncTransactionStatusUseCase,
  ],
  exports: [TransactionsService, 'ITransactionsRepository', CreateTransactionUseCase, UpdateTransactionStatusUseCase, ProcessPaymentUseCase, SyncTransactionStatusUseCase],
})
export class TransactionsModule {}
