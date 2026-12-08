import type { AdminCarFilters } from './AdminCarsContainer';

export function parseAdminCarFilters(params: Record<string, string | string[] | undefined>): AdminCarFilters {
  const first = (key: string) => typeof params[key] === 'string' ? params[key] as string : '';
  const status = first('status');
  return {
    branchId: first('branchId'),
    search: first('search'),
    status: ['AVAILABLE', 'RESERVED', 'RENTED', 'UNAVAILABLE', 'MAINTENANCE'].includes(status) ? status : '',
  };
}
