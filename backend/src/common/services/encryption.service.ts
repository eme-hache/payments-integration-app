import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EncryptionService {
  private readonly privateKey: string;

  constructor() {
    if (process.env.PRIVATE_KEY_PEM) {
      this.privateKey = process.env.PRIVATE_KEY_PEM.replace(/\\n/g, '\n');
    } else {
      const keyPath = path.join(process.cwd(), '..', 'keys', 'private_key.pem');
      if (!fs.existsSync(keyPath)) {
        throw new Error(`Private key not found at ${keyPath}. Run generation script first.`);
      }
      this.privateKey = fs.readFileSync(keyPath, 'utf8');
    }
  }

  decrypt(encryptedData: string): any {
    try {
      const buffer = Buffer.from(encryptedData, 'base64');
      const decrypted = crypto.privateDecrypt(
        {
          key: this.privateKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256',
        },
        buffer,
      );
      return JSON.parse(decrypted.toString());
    } catch (error) {
      throw new InternalServerErrorException('Failed to decrypt card data');
    }
  }
}
