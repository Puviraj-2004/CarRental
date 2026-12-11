import { Role } from '@prisma/client';

export const ROLES = Role;
export const CUSTOMER_ROLE = Role.CUSTOMER;
export const STAFF_ROLE = Role.STAFF;
export const ADMIN_ROLE = Role.ADMIN;
export const SUPER_ADMIN_ROLE = Role.SUPER_ADMIN;

export const isAdminRole = (role?: Role | null): boolean =>
  role === Role.ADMIN || role === Role.SUPER_ADMIN;

export const isSuperAdminRole = (role?: Role | null): boolean =>
  role === Role.SUPER_ADMIN;
