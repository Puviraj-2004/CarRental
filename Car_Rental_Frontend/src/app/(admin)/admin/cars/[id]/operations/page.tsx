import { VehicleOperationsView } from '@/features/cars/components/admin/VehicleOperationsView';

export default async function VehicleOperationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VehicleOperationsView carId={id} />;
}
