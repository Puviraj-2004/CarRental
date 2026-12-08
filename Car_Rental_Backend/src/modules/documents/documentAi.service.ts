import { createSign } from 'node:crypto';
import { env } from '../../config/env';
import { AppError, ErrorCode } from '../../core/errors/AppError';

type ServiceAccount = { client_email: string; private_key: string; token_uri?: string };

export interface DocumentAiExtraction {
  licenseNumber?: string;
  licenseExpiry?: string;
  idNumber?: string;
  idExpiry?: string;
  address?: string;
  birthDate?: string;
  confidence: number;
  fieldConfidence: Record<string, number>;
  processorVersion: string;
}

const base64Url = (value: string): string => Buffer.from(value).toString('base64url');

function loadServiceAccount(): ServiceAccount {
  if (!env.googleDocumentAiServiceAccountBase64 || !env.googleDocumentAiProjectId || !env.googleDocumentAiProcessorId) {
    throw new AppError('EU document OCR is not configured for this environment.', ErrorCode.SERVICE_UNAVAILABLE);
  }
  try {
    const parsed = JSON.parse(Buffer.from(env.googleDocumentAiServiceAccountBase64, 'base64').toString('utf8')) as ServiceAccount;
    if (!parsed.client_email || !parsed.private_key) throw new Error('missing service account fields');
    return parsed;
  } catch {
    throw new AppError('Document AI service account configuration is invalid.', ErrorCode.CONFIGURATION_ERROR);
  }
}

async function accessToken(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64Url(JSON.stringify({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    aud: account.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const assertion = `${header}.${claims}.${signer.sign(account.private_key, 'base64url')}`;
  const response = await fetch(account.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const payload = await response.json() as { access_token?: string };
  if (!response.ok || !payload.access_token) {
    throw new AppError('Document OCR authentication failed.', ErrorCode.SERVICE_UNAVAILABLE);
  }
  return payload.access_token;
}

const normalise = (value: string) => value.toLowerCase().replace(/[ _-]/g, '');

export class DocumentAiService {
  async extract(buffer: Buffer, mimeType: string): Promise<DocumentAiExtraction> {
    const account = loadServiceAccount();
    const token = await accessToken(account);
    const location = env.googleDocumentAiLocation || 'eu';
    if (location !== 'eu') {
      throw new AppError('Document OCR must use the EU processor location.', ErrorCode.CONFIGURATION_ERROR);
    }
    const url = `https://eu-documentai.googleapis.com/v1/projects/${encodeURIComponent(env.googleDocumentAiProjectId)}/locations/eu/processors/${encodeURIComponent(env.googleDocumentAiProcessorId)}:process`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ rawDocument: { content: buffer.toString('base64'), mimeType } }),
    });
    const payload = await response.json() as { document?: { entities?: Array<{ type?: string; mentionText?: string; normalizedValue?: { text?: string }; confidence?: number }> } };
    if (!response.ok || !payload.document) {
      throw new AppError('Document OCR processing failed.', ErrorCode.SERVICE_UNAVAILABLE);
    }
    const result: DocumentAiExtraction = { confidence: 0, fieldConfidence: {}, processorVersion: env.googleDocumentAiProcessorId || 'configured' };
    for (const entity of payload.document.entities ?? []) {
      const type = normalise(entity.type ?? '');
      const value = entity.normalizedValue?.text || entity.mentionText || '';
      result.confidence = Math.max(result.confidence, entity.confidence ?? 0);
      const confidence = entity.confidence ?? 0;
      const assign = (field: string, target: keyof DocumentAiExtraction) => { result.fieldConfidence[field] = confidence; (result as any)[target] = value; };
      if (['licensenumber', 'drivinglicencenumber', 'numeropermisconduire', 'numerodupermis'].includes(type)) assign('licenseNumber', 'licenseNumber');
      if (['licenseexpirydate', 'expirydate', 'dateexpiration', 'datedexpiration'].includes(type)) assign('licenseExpiry', 'licenseExpiry');
      if (['idnumber', 'documentnumber', 'identitydocumentnumber', 'numerocni', 'numerodocument'].includes(type)) assign('idNumber', 'idNumber');
      if (['idexpirydate', 'identitydocumentexpirydate', 'dateexpirationcni'].includes(type)) assign('idExpiry', 'idExpiry');
      if (['address', 'residentialaddress', 'adresse', 'domicile'].includes(type)) assign('address', 'address');
      if (['birthdate', 'dateofbirth', 'datenaissance', 'datedenaissance'].includes(type)) assign('birthDate', 'birthDate');
    }
    return result;
  }
}

export const documentAiService = new DocumentAiService();
