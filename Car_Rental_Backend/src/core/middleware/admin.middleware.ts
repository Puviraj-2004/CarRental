import { AppError, ErrorCode } from '../errors/AppError';
import { GraphQLContext } from '../../graphql/context';
import { isAuthenticated } from './auth.middleware';
import { isAdminRole, isSuperAdminRole } from '../constants/roles';

/** Throws FORBIDDEN if the caller is not an admin. Checks authentication first. */
export const isAdmin = (context: GraphQLContext): void => {
  isAuthenticated(context);
  if (!isAdminRole(context.role)) {
    throw new AppError(
      'Access denied. Admin rights required.',
      ErrorCode.FORBIDDEN,
    );
  }
};

/** Throws FORBIDDEN unless the caller is the organisation Super Admin. */
export const isSuperAdmin = (context: GraphQLContext): void => {
  isAuthenticated(context);
  if (!isSuperAdminRole(context.role)) {
    throw new AppError(
      'Access denied. Super Admin rights required.',
      ErrorCode.FORBIDDEN,
    );
  }
};

/** Branch Admins can operate only within their assigned branch. */
export const isBranchAdmin = (context: GraphQLContext): void => {
  isAuthenticated(context);
  if (context.role !== 'ADMIN' || !context.branchId) {
    throw new AppError('Assigned Branch Admin rights required.', ErrorCode.FORBIDDEN);
  }
};

export const canManageBranch = (context: GraphQLContext, branchId: string): void => {
  if (isSuperAdminRole(context.role)) return;
  isBranchAdmin(context);
  if (context.branchId !== branchId) {
    throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
  }
};
