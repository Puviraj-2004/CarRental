import { AdminCarsContainer } from '@/features/cars';
import { parseAdminCarFilters } from '@/features/cars/components/admin/carFilterParams';

export default async function AdminCarsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <AdminCarsContainer initialFilters={parseAdminCarFilters(await searchParams)} />;
}
