import { Role } from '@prisma/client';

import { AppError, ErrorCode } from '../../core/errors/AppError';
import { hashPassword, comparePasswords } from '../../core/utils/jwt';
import { normalizePagination } from '../../core/utils/pagination';
import { logSecurityEvent } from '../../config/logger';
import { validatePassword } from '../../core/utils/validation';
import { userRepository } from './user.repository';
import { prisma } from '../../config/database';

/** User identity and account operations. Document workflows live in documents/. */
export class UserService {
  getCurrentUser(userId: string) { return userRepository.findById(userId); }
  getUserById(id: string) { return userRepository.findById(id); }
  getAllUsers(pagination?: { page?: number; pageSize?: number; search?: string }) {
    return userRepository.findPaginated(normalizePagination(pagination));
  }

  async updateMyProfile(userId: string, input: { phoneNumber?: string | null }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    const phoneNumber = input.phoneNumber?.trim() || null;
    if (phoneNumber && !/^[+]?\d[\d\s().-]{6,19}$/.test(phoneNumber)) {
      throw new AppError('Phone number format is invalid.', ErrorCode.BAD_USER_INPUT);
    }
    return userRepository.updateUser(userId, { phoneNumber });
  }

  async isEmailAvailable(email: string): Promise<boolean> {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return false;
    return !(await userRepository.findByEmail(normalized));
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await userRepository.findById(userId);
    if (!user?.password) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    if (!(await comparePasswords(currentPassword, user.password))) {
      throw new AppError('Current password is incorrect.', ErrorCode.UNAUTHENTICATED);
    }
    const validation = validatePassword(newPassword);
    if (!validation.isValid) throw new AppError(validation.errors[0], ErrorCode.BAD_USER_INPUT);
    await userRepository.updateUser(userId, { password: await hashPassword(newPassword) });
    return true;
  }

  async updateUserRole(id: string, role: Role, actorId: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    if (id === actorId) throw new AppError('Super Admins cannot change their own role.', ErrorCode.BAD_USER_INPUT);
    if (user.role === role) return user;
    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.user.update({ where: { id }, data: { role }, include: { documents: true, bookings: true, branch: true } });
      await tx.userRoleAuditEvent.create({ data: { actorId, targetUserId: id, fromRole: user.role, toRole: role } });
      return next;
    });
    logSecurityEvent.adminAction({ action: 'UPDATE_USER_ROLE', adminId: actorId, targetId: id });
    return updated;
  }

  async assignUserBranch(userId: string, branchId: string | null, actorId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    if (user.role !== Role.ADMIN && user.role !== Role.STAFF) {
      if (branchId) throw new AppError('Only Staff and Admin users can be assigned to a branch.', ErrorCode.BAD_USER_INPUT);
      return userRepository.updateUser(userId, { branchId: null });
    }
    if (branchId) {
      const branch = await userRepository.findBranch(branchId);
      if (!branch?.active) throw new AppError('Branch not found or inactive.', ErrorCode.NOT_FOUND);
    }
    logSecurityEvent.adminAction({ action: 'ASSIGN_USER_BRANCH', adminId: actorId, targetId: userId });
    return userRepository.updateUser(userId, { branchId });
  }

  async deleteUser(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    if (await userRepository.countActiveBookings(id) > 0) {
      throw new AppError('Cannot delete a user with active bookings.', ErrorCode.BAD_USER_INPUT);
    }
    return userRepository.deleteUser(id);
  }
}

export const userService = new UserService();
