import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PaymentGatewayService } from './payment-gateway.service';

@Module({
  imports: [HttpModule],
  providers: [
    PaymentGatewayService,
    {
      provide: 'IPaymentGateway',
      useClass: PaymentGatewayService,
    },
  ],
  exports: [PaymentGatewayService, 'IPaymentGateway'],
})
export class PaymentGatewayModule {}
