export type ApplicationRole = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';

export const isApplicationRole = (role?: string | null): role is ApplicationRole =>
  role === 'CUSTOMER' || role === 'STAFF' || role === 'ADMIN' || role === 'SUPER_ADMIN';

/** Back-office administrators. STAFF is intentionally excluded until its server-side permissions exist. */
export const isAdminRole = (role?: string | null): boolean =>
  role === 'ADMIN' || role === 'SUPER_ADMIN';

export const isSuperAdminRole = (role?: string | null): boolean =>
  role === 'SUPER_ADMIN';

export const isCustomerRole = (role?: string | null): boolean => role === 'CUSTOMER';

export const defaultRouteForRole = (role?: string | null): string =>
  isAdminRole(role) ? '/admin/dashboard' : '/cars';
