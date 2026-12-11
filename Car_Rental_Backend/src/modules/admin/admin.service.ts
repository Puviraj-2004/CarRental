import { adminRepository } from './admin.repository';

export class AdminService {
  getDashboardStats(branchId?: string | null) {
    return adminRepository.getDashboardStats(branchId ?? undefined);
  }

  getReports(filter?: { startDate?: string | null; endDate?: string | null }, branchId?: string | null) {
    return adminRepository.getReports(filter, branchId ?? undefined);
  }
}

export const adminService = new AdminService();
