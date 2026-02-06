import forge from 'node-forge';

interface RawCardData {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export const encryptCardData = async (data: RawCardData): Promise<string> => {
  const publicKeyPem = import.meta.env.VITE_PUBLIC_KEY;

  if (!publicKeyPem) {
    throw new Error('Public key not found in env (VITE_PUBLIC_KEY). Ensure keys are generated.');
  }

  const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
  const jsonStr = JSON.stringify(data);

  const encrypted = publicKey.encrypt(jsonStr, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
  });

  return forge.util.encode64(encrypted);
};
