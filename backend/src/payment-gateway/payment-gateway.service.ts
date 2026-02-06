import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { IPaymentGateway } from './payment-gateway.interface';

@Injectable()
export class PaymentGatewayService implements IPaymentGateway {
  private readonly baseUrl: string;
  private readonly pubKey: string;
  private readonly prvKey: string;
  private readonly integrityKey: string;
  private readonly eventsKey: string;

  constructor (
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('PAYMENT_GATEWAY_URL') || 'https://api-sandbox.co.uat.wompi.dev/v1';
    this.pubKey = this.configService.get<string>('PAYMENT_GATEWAY_PUB_KEY') || 'pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7';
    this.prvKey = this.configService.get<string>('PAYMENT_GATEWAY_PRV_KEY') || 'prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg';
    this.integrityKey = this.configService.get<string>('PAYMENT_GATEWAY_INTEGRITY_KEY') || 'stagtest_integrity_nAIBuqayW70XpUqJS4qf4STYiISd89Fp';
    this.eventsKey = this.configService.get<string>('PAYMENT_GATEWAY_EVENTS_KEY') || 'stagtest_events_2PDUmhMywUkvb1LvxYnayFbmofT7w39N';
  }

  async getPresignedAcceptance() {
    const url = `${this.baseUrl}/merchants/${this.pubKey}`;
    const response = await lastValueFrom(this.httpService.get(url));
    return response.data;
  }

  generateSignature(reference: string, amountInCents: number, currency: string): string {
    const crypto = require('crypto');
    const chain = `${reference}${amountInCents}${currency}${this.integrityKey}`;
    return crypto.createHash('sha256').update(chain).digest('hex');
  }

  async createTransaction(payload: any): Promise<any> {
    const url = `${this.baseUrl}/transactions`;
    const response = await lastValueFrom(
      this.httpService.post(url, payload, {
        headers: {
          Authorization: `Bearer ${this.prvKey}`,
        },
      }),
    );
    return response.data;
  }

  async tokenizeCard(cardData: any): Promise<any> {
    const url = `${this.baseUrl}/tokens/cards`;
    const response = await lastValueFrom(
      this.httpService.post(url, cardData, {
        headers: {
          Authorization: `Bearer ${this.pubKey}`,
        },
      }),
    );
    return response.data;
  }

  isValidWebhookSignature(body: any, checksum: string): boolean {
    const crypto = require('crypto');
    const { data, timestamp, signature } = body;

    if (!signature || !signature.properties) return false;

    const values = signature.properties.map(prop => {
      const keys = prop.split('.');
      let current = body.data;
      for (const key of keys) {
        const actualKey = key.replace('transaction.', '');
      }

      return prop.split('.').reduce((obj, key) => obj?.[key], data);
    });

    const chain = values.join('') + timestamp + this.eventsKey;

    const hash = crypto.createHash('sha256').update(chain).digest('hex');
    return hash === checksum;
  }

  async getTransactionStatus(gatewayId: string): Promise<any> {
    const url = `${this.baseUrl}/transactions/${gatewayId}`;
    const response = await lastValueFrom(
      this.httpService.get(url, {
        headers: {
          Authorization: `Bearer ${this.prvKey}`,
        },
      }),
    );
    return response.data;
  }
}
