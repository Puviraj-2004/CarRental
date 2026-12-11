import { isSuperAdmin } from '../../core/middleware/admin.middleware';
import { GraphQLContext } from '../../graphql/context';
import { configurationService } from './configuration.service';

const PUBLIC_POLICY_KEYS = new Set(['BOOKING_TIMING', 'REFUND_RULES', 'DRIVER_POLICY']);

export const configurationResolvers: any = {
  Query: {
    publishedPolicy: (_: unknown, { key }: { key: string }) => {
      if (!PUBLIC_POLICY_KEYS.has(key)) return null;
      return configurationService.getPublishedValue(key as never);
    },
    configurationPolicies: (_: unknown, __: Record<string, never>, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      return configurationService.listPolicies();
    },
    configurationPolicyHistory: (_: unknown, { key }: { key: string }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      return configurationService.getHistory(key);
    },
    configurationAuditEvents: (_: unknown, { limit }: { limit?: number }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      return configurationService.listAuditEvents(limit ?? 50);
    },
  },
  Mutation: {
    saveConfigurationPolicyDraft: (
      _: unknown,
      { input }: { input: { key: string; value: unknown; effectiveFrom?: Date | null; reason?: string | null } },
      ctx: GraphQLContext,
    ) => {
      isSuperAdmin(ctx);
      return configurationService.saveDraft(input as never, ctx.userId!);
    },
    publishConfigurationPolicy: (
      _: unknown,
      { key, version, reason }: { key: string; version: number; reason?: string | null },
      ctx: GraphQLContext,
    ) => {
      isSuperAdmin(ctx);
      return configurationService.publish(key, version, ctx.userId!, reason);
    },
  },
};
