import { Test, TestingModule } from '@nestjs/testing';
import { PaymentGatewayService } from './payment-gateway.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of } from 'rxjs';

describe('PaymentGatewayService', () => {
  let service: PaymentGatewayService;
  let httpService: Partial<HttpService>;
  let configService: Partial<ConfigService>;

  beforeEach(async () => {
    httpService = {
      get: jest.fn(),
      post: jest.fn(),
    };
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'PAYMENT_GATEWAY_URL') return 'http://api.test';
        if (key === 'PAYMENT_GATEWAY_PUB_KEY') return 'pub_key';
        if (key === 'PAYMENT_GATEWAY_PRV_KEY') return 'prv_key';
        if (key === 'PAYMENT_GATEWAY_INTEGRITY_KEY') return 'integrity_key';
        if (key === 'PAYMENT_GATEWAY_EVENTS_KEY') return 'events_key';
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentGatewayService,
        { provide: HttpService, useValue: httpService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<PaymentGatewayService>(PaymentGatewayService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should get presigned acceptance', async () => {
    const mockData = { data: { acceptance_token: 'token' } };
    (httpService.get as jest.Mock).mockReturnValue(of({ data: mockData.data }));

    const result = await service.getPresignedAcceptance();

    expect(result).toEqual(mockData.data);
    expect(httpService.get).toHaveBeenCalledWith('http://api.test/merchants/pub_key');
  });

  it('should generate integrity signature', () => {
    const reference = 'REF123';
    const amount = 100000;
    const currency = 'COP';
    const result = service.generateSignature(reference, amount, currency);

    const crypto = require('crypto');
    const expected = crypto.createHash('sha256').update('REF123100000COPintegrity_key').digest('hex');
    expect(result).toBe(expected);
  });

  it('should validate webhook signature correctly', () => {
    const body = {
      data: {
        transaction: {
          id: '123-tx',
          status: 'APPROVED'
        }
      },
      timestamp: 1611234567,
      signature: {
        properties: ['transaction.id', 'transaction.status']
      }
    };

    const crypto = require('crypto');
    const chain = '123-txAPPROVED1611234567events_key';
    const expectedHash = crypto.createHash('sha256').update(chain).digest('hex');

    const result = service.isValidWebhookSignature(body, expectedHash);
    expect(result).toBe(true);
  });

  it('should return false for invalid webhook signature', () => {
    const body = {
      data: { id: '1' },
      timestamp: 123,
      signature: { properties: ['id'] }
    };
    const result = service.isValidWebhookSignature(body, 'wrong-hash');
    expect(result).toBe(false);
  });

  it('should return false if signature properties are missing', () => {
    const body = { data: {} };
    expect(service.isValidWebhookSignature(body, 'hash')).toBe(false);
  });

  it('should create transaction', async () => {
    (httpService.post as jest.Mock).mockReturnValue(of({ data: { id: 'tx123' } }));
    const result = await service.createTransaction({ amount: 100 });
    expect(result.id).toBe('tx123');
    expect(httpService.post).toHaveBeenCalledWith(
      expect.stringContaining('/transactions'),
      { amount: 100 },
      expect.objectContaining({ headers: { Authorization: 'Bearer prv_key' } })
    );
  });

  it('should tokenize card', async () => {
    (httpService.post as jest.Mock).mockReturnValue(of({ data: { id: 'tok123' } }));
    const result = await service.tokenizeCard({ number: '123' });
    expect(result.id).toBe('tok123');
    expect(httpService.post).toHaveBeenCalledWith(
      expect.stringContaining('/tokens/cards'),
      { number: '123' },
      expect.objectContaining({ headers: { Authorization: 'Bearer pub_key' } })
    );
  });

  it('should get transaction status', async () => {
    (httpService.get as jest.Mock).mockReturnValue(of({ data: { status: 'APPROVED' } }));
    const result = await service.getTransactionStatus('gw123');
    expect(result.status).toBe('APPROVED');
    expect(httpService.get).toHaveBeenCalledWith(
      expect.stringContaining('/transactions/gw123'),
      expect.objectContaining({ headers: { Authorization: 'Bearer prv_key' } })
    );
  });
});
