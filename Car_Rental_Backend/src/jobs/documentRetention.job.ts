import { prisma } from '../config/database';
import { r2StorageService } from '../modules/storage/r2.service';
import { configurationService } from '../modules/configuration/configuration.service';
import logger from '../config/logger';

export async function runDocumentRetentionJob(): Promise<void> {
  const policy = await configurationService.getPublishedValue('DOCUMENT_RETENTION');
  const days = typeof policy?.documentRetentionDays === 'number' && policy.documentRetentionDays >= 30 ? policy.documentRetentionDays : 365;
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const documents = await prisma.documents.findMany({ where: { createdAt: { lt: cutoff }, bookings: { none: {} } }, take: 100 });
  for (const document of documents) {
    const keys = [document.licenseFrontKey, document.licenseBackKey, document.idCardFrontKey, document.idCardBackKey, document.addressProofKey].filter((key): key is string => Boolean(key));
    await Promise.all(keys.map((key) => r2StorageService.deletePrivateDocument(key)));
    await prisma.documents.delete({ where: { id: document.id } });
  }
  if (documents.length) logger.info('DocumentRetention: purged unlinked expired documents', { count: documents.length, days });
}
