import { Role } from '@prisma/client';
import { isAuthenticated } from '../../core/middleware/auth.middleware';
import { isAdmin, isSuperAdmin } from '../../core/middleware/admin.middleware';
import { GraphQLContext } from '../../graphql/context';
import { userService } from './user.service';
import { privacyService } from './privacy.service';
import type { Resolvers, QueryUsersArgs } from '../../graphql/__generated__/types';

export const userResolvers: Partial<Resolvers> = {
  User: {
    fullName: (parent: { email?: string | null }) => parent.email?.split('@')[0] ?? null,
    phoneNumber: (parent) => parent.phoneNumber ?? null,
  },
  Query: {
    me: (_parent, _args, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return userService.getCurrentUser(ctx.userId!);
    },
    user: (_parent, { id }: { id: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return userService.getUserById(id);
    },
    users: (_parent, { pagination }: QueryUsersArgs, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return userService.getAllUsers(pagination ? {
        page: pagination.page ?? undefined,
        pageSize: pagination.pageSize ?? undefined,
        search: pagination.search ?? undefined,
      } : undefined);
    },
    isEmailAvailable: (_parent, { email }: { email: string }) => userService.isEmailAvailable(email),
    myPrivacyRequests: (_parent, _args, ctx: GraphQLContext) => { isAuthenticated(ctx); return ctx.prisma.privacyRequest.findMany({ where: { userId: ctx.userId! }, orderBy: { requestedAt: 'desc' } }); },
    myPrivacyConsents: (_parent, _args, ctx: GraphQLContext) => { isAuthenticated(ctx); return privacyService.listConsents(ctx.userId!); },
    exportMyData: (_parent, _args, ctx: GraphQLContext) => { isAuthenticated(ctx); return privacyService.exportUser(ctx.userId!); },
    privacyRequests: (_parent, { status }: { status?: string | null }, ctx: GraphQLContext) => { isAdmin(ctx); return ctx.prisma.privacyRequest.findMany({ where: status ? { status: status as any } : undefined, orderBy: { requestedAt: 'desc' }, take: 200 }); },
  },
  Mutation: {
    updateMyProfile: (_parent, { input }: { input: { phoneNumber?: string | null } }, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return userService.updateMyProfile(ctx.userId!, { phoneNumber: input.phoneNumber ?? null });
    },
    changePassword: (_parent, { currentPassword, newPassword }: { currentPassword: string; newPassword: string }, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return userService.changePassword(ctx.userId!, currentPassword, newPassword);
    },
    updateUserRole: (_parent, { id, role }: { id: string; role: Role }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      return userService.updateUserRole(id, role, ctx.userId!);
    },
    assignUserBranch: (_parent, { userId, branchId }: { userId: string; branchId?: string | null }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      return userService.assignUserBranch(userId, branchId ?? null, ctx.userId!);
    },
    deleteUser: async (_parent, { id }: { id: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await userService.deleteUser(id);
      return true;
    },
    requestDataExport: (_parent, _args, ctx: GraphQLContext) => { isAuthenticated(ctx); return privacyService.request(ctx.userId!, 'EXPORT'); },
    requestAccountErasure: (_parent, _args, ctx: GraphQLContext) => { isAuthenticated(ctx); return privacyService.request(ctx.userId!, 'ERASURE'); },
    recordPrivacyConsent: (_parent, { purpose, legalBasis, policyVersion, granted }: { purpose: string; legalBasis: string; policyVersion: string; granted: boolean }, ctx: GraphQLContext) => { isAuthenticated(ctx); return privacyService.recordConsent(ctx.userId!, purpose, legalBasis, policyVersion, granted); },
    processAccountErasure: (_parent, { userId, requestId }: { userId: string; requestId: string }, ctx: GraphQLContext) => { isSuperAdmin(ctx); return privacyService.eraseUser(userId, requestId, ctx.userId!); },
  },
};
