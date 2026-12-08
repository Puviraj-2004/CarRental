import { createHash, createHmac, randomUUID } from 'node:crypto';
import { env } from '../../config/env';
import { AppError, ErrorCode } from '../../core/errors/AppError';

const ALGORITHM = 'AWS4-HMAC-SHA256';
const SERVICE = 's3';
const REGION = 'auto';

export type StorageVisibility = 'private' | 'public';

export interface PresignedUpload {
  key: string;
  uploadUrl: string;
  expiresAt: Date;
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function hmac(key: Buffer | string, value: string): Buffer {
  return createHmac('sha256', key).update(value, 'utf8').digest();
}

function encodeKey(key: string): string {
  return key.split('/').map(encodeURIComponent).join('/');
}

function amzDate(date: Date): string {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, '');
}

function dateStamp(date: Date): string {
  return amzDate(date).slice(0, 8);
}

function getBucket(visibility: StorageVisibility): string {
  return visibility === 'private' ? env.r2DocumentsBucket : env.r2PublicBucket;
}

function assertConfigured(visibility: StorageVisibility): void {
  const bucket = getBucket(visibility);
  if (!env.r2AccountId || !env.r2AccessKeyId || !env.r2SecretAccessKey || !bucket) {
    throw new AppError('Secure storage is not configured for this environment.', ErrorCode.SERVICE_UNAVAILABLE);
  }
}

function signingKey(date: string): Buffer {
  const kDate = hmac(`AWS4${env.r2SecretAccessKey}`, date);
  const kRegion = hmac(kDate, REGION);
  const kService = hmac(kRegion, SERVICE);
  return hmac(kService, 'aws4_request');
}

function endpoint(bucket: string): URL {
  return new URL(`https://${env.r2AccountId}.r2.cloudflarestorage.com/${bucket}`);
}

function buildPresignedUrl(method: 'GET' | 'PUT' | 'DELETE', key: string, visibility: StorageVisibility, contentType?: string): string {
  assertConfigured(visibility);
  const bucket = getBucket(visibility);
  const now = new Date();
  const stamp = dateStamp(now);
  const timestamp = amzDate(now);
  const expires = Math.min(Math.max(env.r2SignedUrlTtlSeconds, 60), 900);
  const host = `${env.r2AccountId}.r2.cloudflarestorage.com`;
  const credentialScope = `${stamp}/${REGION}/${SERVICE}/aws4_request`;
  const signedHeaders = contentType ? 'content-type;host' : 'host';
  const query = new URLSearchParams({
    'X-Amz-Algorithm': ALGORITHM,
    'X-Amz-Credential': `${env.r2AccessKeyId}/${credentialScope}`,
    'X-Amz-Date': timestamp,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': signedHeaders,
  });
  const canonicalHeaders = contentType ? `content-type:${contentType}\nhost:${host}\n` : `host:${host}\n`;
  const canonicalRequest = [
    method,
    `/${bucket}/${encodeKey(key)}`,
    query.toString(),
    canonicalHeaders,
    signedHeaders,
    'UNSIGNED-PAYLOAD',
  ].join('\n');
  const stringToSign = [ALGORITHM, timestamp, credentialScope, sha256(canonicalRequest)].join('\n');
  query.set('X-Amz-Signature', createHmac('sha256', signingKey(stamp)).update(stringToSign, 'utf8').digest('hex'));
  return `${endpoint(bucket).toString().replace(/\/$/, '')}/${encodeKey(key)}?${query.toString()}`;
}

export class R2StorageService {
  createDocumentKey(userId: string, bookingId: string, field: string, originalName: string): string {
    const safeName = originalName.toLowerCase().replace(/[^a-z0-9._-]/g, '-').slice(-80) || 'document';
    return `documents/${userId}/${bookingId}/${field}-${randomUUID()}-${safeName}`;
  }

  createVehicleKey(carId: string, originalName: string): string {
    const safeName = originalName.toLowerCase().replace(/[^a-z0-9._-]/g, '-').slice(-80) || 'image';
    return `vehicles/${carId}/${randomUUID()}-${safeName}`;
  }

  createUploadUrl(key: string, visibility: StorageVisibility, contentType: string): PresignedUpload {
    if (!contentType.startsWith('image/') && contentType !== 'application/pdf') {
      throw new AppError('Unsupported storage content type.', ErrorCode.BAD_USER_INPUT);
    }
    return {
      key,
      uploadUrl: buildPresignedUrl('PUT', key, visibility, contentType),
      expiresAt: new Date(Date.now() + Math.min(Math.max(env.r2SignedUrlTtlSeconds, 60), 900) * 1000),
    };
  }

  createDownloadUrl(key: string): string {
    this.assertDocumentKey(key);
    return buildPresignedUrl('GET', key, 'private');
  }

  async downloadPrivateDocument(key: string): Promise<{ buffer: Buffer; contentType: string }> {
    this.assertDocumentKey(key);
    const response = await fetch(this.createDownloadUrl(key));
    if (!response.ok) {
      throw new AppError('Private document could not be retrieved from secure storage.', ErrorCode.SERVICE_UNAVAILABLE);
    }
    const contentType = (response.headers.get('content-type') || '').split(';', 1)[0].toLowerCase();
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(contentType)) {
      throw new AppError('Private document has an invalid content type.', ErrorCode.BAD_USER_INPUT);
    }
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > 10_000_000) {
      throw new AppError('Private document exceeds the permitted size.', ErrorCode.BAD_USER_INPUT);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0 || buffer.length > 10_000_000) {
      throw new AppError('Private document size is invalid.', ErrorCode.BAD_USER_INPUT);
    }
    return { buffer, contentType };
  }

  async deletePrivateDocument(key: string): Promise<void> {
    this.assertDocumentKey(key);
    const response = await fetch(buildPresignedUrl('DELETE', key, 'private'));
    if (!response.ok && response.status !== 404) {
      throw new AppError('Private document could not be deleted from secure storage.', ErrorCode.SERVICE_UNAVAILABLE);
    }
  }

  async deletePublicVehicleImage(key: string): Promise<void> {
    this.assertVehicleKey(key);
    const response = await fetch(buildPresignedUrl('DELETE', key, 'public'));
    if (!response.ok && response.status !== 404) throw new AppError('Vehicle image could not be deleted from public storage.', ErrorCode.SERVICE_UNAVAILABLE);
  }

  publicUrl(key: string): string {
    if (!env.r2PublicBaseUrl) {
      throw new AppError('Public vehicle image storage is not configured.', ErrorCode.SERVICE_UNAVAILABLE);
    }
    if (!key.startsWith('vehicles/')) throw new AppError('Invalid public object key.', ErrorCode.BAD_USER_INPUT);
    return `${env.r2PublicBaseUrl}/${encodeKey(key)}`;
  }

  assertDocumentKey(key: string, userId?: string, bookingId?: string): void {
    const prefix = userId && bookingId ? `documents/${userId}/${bookingId}/` : 'documents/';
    if (!key.startsWith(prefix) || key.includes('..')) {
      throw new AppError('Invalid document storage key.', ErrorCode.BAD_USER_INPUT);
    }
  }

  assertVehicleKey(key: string, carId?: string): void {
    const prefix = carId ? `vehicles/${carId}/` : 'vehicles/';
    if (!key.startsWith(prefix) || key.includes('..')) throw new AppError('Invalid vehicle image storage key.', ErrorCode.BAD_USER_INPUT);
  }
}

export const r2StorageService = new R2StorageService();
