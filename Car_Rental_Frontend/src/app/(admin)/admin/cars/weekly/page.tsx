import { AdminCarsWeeklyContainer } from '@/features/cars/components/admin/AdminCarsWeeklyContainer';
import { parseAdminCarFilters } from '@/features/cars/components/admin/carFilterParams';

export default async function AdminCarsWeeklyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <AdminCarsWeeklyContainer initialFilters={parseAdminCarFilters(await searchParams)} />;
}
