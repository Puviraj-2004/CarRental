import {
  ConfigurationPolicyCategory,
  ConfigurationPolicyStatus,
  Prisma,
} from '@prisma/client';
import prisma from '../../prisma/client';
import { AppError, ErrorCode } from '../../core/errors/AppError';

export const POLICY_DEFINITIONS = {
  BOOKING_TIMING: {
    category: ConfigurationPolicyCategory.BOOKING,
    description: 'Pickup, return, availability buffer, reservation-hold, and late-return rules.',
  },
  REFUND_RULES: {
    category: ConfigurationPolicyCategory.BOOKING,
    description: 'Cancellation, refund tiers, exceptions, and customer disclosure rules.',
  },
  BRANCH_OPERATIONS: {
    category: ConfigurationPolicyCategory.BRANCH,
    description: 'Branch operating hours, vehicle transfer, handover, and confirmation rules.',
  },
  DOCUMENT_RETENTION: {
    category: ConfigurationPolicyCategory.DOCUMENT,
    description: 'Document review, retention, deletion, and expiry reminder rules.',
  },
  NOTIFICATION_TEMPLATES: {
    category: ConfigurationPolicyCategory.NOTIFICATION,
    description: 'Customer payment-link, reminder, and operational notification templates.',
  },
  DRIVER_POLICY: {
    category: ConfigurationPolicyCategory.BOOKING,
    description: 'Driver minimum age, licence validity, and eligibility rules.',
  },
  OCR_POLICY: {
    category: ConfigurationPolicyCategory.DOCUMENT,
    description: 'OCR confidence thresholds, processor version, and review routing rules.',
  },
} as const;

export type ConfigurationPolicyKey = keyof typeof POLICY_DEFINITIONS;

type SaveDraftInput = {
  key: ConfigurationPolicyKey;
  value: unknown;
  effectiveFrom?: Date | null;
  reason?: string | null;
};

function assertKnownKey(key: string): asserts key is ConfigurationPolicyKey {
  if (!(key in POLICY_DEFINITIONS)) {
    throw new AppError('Unknown configuration policy key.', ErrorCode.BAD_USER_INPUT);
  }
}

function validateValue(value: unknown): Prisma.InputJsonValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new AppError('Configuration policy value must be a JSON object.', ErrorCode.BAD_USER_INPUT);
  }

  let encoded: string;
  try {
    encoded = JSON.stringify(value);
  } catch {
    throw new AppError('Configuration policy value must be serializable JSON.', ErrorCode.BAD_USER_INPUT);
  }

  if (encoded.length > 32_000) {
    throw new AppError('Configuration policy value exceeds the 32 KB limit.', ErrorCode.BAD_USER_INPUT);
  }

  return value as Prisma.InputJsonValue;
}

function validateReason(reason?: string | null): string | null {
  if (!reason) return null;
  const normalized = reason.trim();
  if (!normalized) return null;
  if (normalized.length > 500) {
    throw new AppError('Configuration change reason must be 500 characters or fewer.', ErrorCode.BAD_USER_INPUT);
  }
  return normalized;
}

export class ConfigurationService {
  async getPublishedValue(key: ConfigurationPolicyKey): Promise<Record<string, unknown> | null> {
    const policy = await prisma.configurationPolicy.findUnique({ where: { key }, select: { versions: { where: { status: ConfigurationPolicyStatus.PUBLISHED }, orderBy: { version: 'desc' }, take: 1, select: { value: true } } } });
    const value = policy?.versions[0]?.value;
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
  }

  async listPolicies() {
    return prisma.configurationPolicy.findMany({
      include: { versions: { orderBy: { version: 'desc' } } },
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    });
  }

  async getHistory(key: string) {
    assertKnownKey(key);
    const policy = await prisma.configurationPolicy.findUnique({
      where: { key },
      select: { versions: { orderBy: { version: 'desc' } } },
    });
    return policy?.versions ?? [];
  }

  async listAuditEvents(limit: number) {
    const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 100);
    return prisma.configurationAuditEvent.findMany({
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async saveDraft(input: SaveDraftInput, actorId: string) {
    assertKnownKey(input.key);
    const definition = POLICY_DEFINITIONS[input.key];
    const value = validateValue(input.value);
    const reason = validateReason(input.reason);

    if (input.effectiveFrom && input.effectiveFrom.getTime() < Date.now()) {
      throw new AppError('Effective date cannot be in the past.', ErrorCode.BAD_USER_INPUT);
    }

    return prisma.$transaction(async (tx) => {
      const policy = await tx.configurationPolicy.upsert({
        where: { key: input.key },
        create: {
          key: input.key,
          category: definition.category,
          description: definition.description,
        },
        update: {},
      });

      const latest = await tx.configurationPolicyVersion.findFirst({
        where: { policyId: policy.id },
        orderBy: { version: 'desc' },
        select: { version: true },
      });
      const version = (latest?.version ?? 0) + 1;

      const draft = await tx.configurationPolicyVersion.create({
        data: {
          policyId: policy.id,
          version,
          status: ConfigurationPolicyStatus.DRAFT,
          value,
          effectiveFrom: input.effectiveFrom ?? null,
          createdById: actorId,
        },
      });

      await tx.configurationAuditEvent.create({
        data: {
          actorId,
          policyId: policy.id,
          action: 'DRAFT_CREATED',
          afterValue: value,
          reason,
        },
      });

      return draft;
    });
  }

  async publish(key: string, version: number, actorId: string, reason?: string | null) {
    assertKnownKey(key);
    if (!Number.isInteger(version) || version < 1) {
      throw new AppError('Policy version must be a positive integer.', ErrorCode.BAD_USER_INPUT);
    }
    const auditReason = validateReason(reason);

    return prisma.$transaction(async (tx) => {
      const policy = await tx.configurationPolicy.findUnique({ where: { key } });
      if (!policy) {
        throw new AppError('Configuration policy not found.', ErrorCode.NOT_FOUND);
      }

      const draft = await tx.configurationPolicyVersion.findUnique({
        where: { policyId_version: { policyId: policy.id, version } },
      });
      if (!draft || draft.status !== ConfigurationPolicyStatus.DRAFT) {
        throw new AppError('Only a draft configuration version can be published.', ErrorCode.BAD_USER_INPUT);
      }

      const published = await tx.configurationPolicyVersion.update({
        where: { id: draft.id },
        data: { status: ConfigurationPolicyStatus.PUBLISHED, publishedAt: new Date() },
      });

      const isEffectiveNow = !published.effectiveFrom || published.effectiveFrom.getTime() <= Date.now();
      if (isEffectiveNow) {
        await tx.configurationPolicy.update({
          where: { id: policy.id },
          data: { activeVersion: version },
        });
      }

      await tx.configurationAuditEvent.create({
        data: {
          actorId,
          policyId: policy.id,
          action: 'PUBLISHED',
          beforeValue: draft.value === null ? Prisma.JsonNull : draft.value,
          afterValue: published.value === null ? Prisma.JsonNull : published.value,
          reason: auditReason,
        },
      });

      return published;
    });
  }
}

export const configurationService = new ConfigurationService();
