import { useMutation, useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

export const VEHICLE_OPERATIONS_QUERY = gql`
  query VehicleOperations($carId: ID!) {
    carMaintenance(carId: $carId) { id status reason notes scheduledAt startedAt completedAt createdAt }
    carInspections(carId: $carId) { id type bookingId odometerKm fuelLevelPercent notes createdAt photos { id url label } }
    vehicleOperationAudit(carId: $carId) { id action actorId metadata createdAt }
  }
`;

const CREATE_MAINTENANCE = gql`
  mutation CreateMaintenance($carId: ID!, $reason: String!, $notes: String, $scheduledAt: DateTime) {
    createMaintenanceRecord(carId: $carId, reason: $reason, notes: $notes, scheduledAt: $scheduledAt) { id status reason notes scheduledAt }
  }
`;

const UPDATE_MAINTENANCE = gql`
  mutation UpdateMaintenance($id: ID!, $status: MaintenanceStatus!, $notes: String) {
    updateMaintenanceRecord(id: $id, status: $status, notes: $notes) { id status completedAt }
  }
`;

const CREATE_INSPECTION = gql`
  mutation CreateInspection($carId: ID!, $bookingId: ID, $type: InspectionType!, $odometerKm: Int!, $fuelLevelPercent: Int, $notes: String, $photos: [ImageInput!]) {
    createVehicleInspection(carId: $carId, bookingId: $bookingId, type: $type, odometerKm: $odometerKm, fuelLevelPercent: $fuelLevelPercent, notes: $notes, photos: $photos) { id type bookingId odometerKm fuelLevelPercent notes createdAt }
  }
`;

export function useVehicleOperations(carId: string) {
  const query = useQuery(VEHICLE_OPERATIONS_QUERY, { variables: { carId }, skip: !carId, fetchPolicy: 'cache-and-network' });
  const [createMaintenance, createMaintenanceState] = useMutation(CREATE_MAINTENANCE, { refetchQueries: [{ query: VEHICLE_OPERATIONS_QUERY, variables: { carId } }] });
  const [updateMaintenance, updateMaintenanceState] = useMutation(UPDATE_MAINTENANCE, { refetchQueries: [{ query: VEHICLE_OPERATIONS_QUERY, variables: { carId } }] });
  const [createInspection, createInspectionState] = useMutation(CREATE_INSPECTION, { refetchQueries: [{ query: VEHICLE_OPERATIONS_QUERY, variables: { carId } }] });
  return {
    maintenance: query.data?.carMaintenance ?? [],
    inspections: query.data?.carInspections ?? [],
    audit: query.data?.vehicleOperationAudit ?? [],
    loading: query.loading,
    error: query.error,
    createMaintenance: (input: { reason: string; notes?: string; scheduledAt?: string }) => createMaintenance({ variables: { carId, ...input } }),
    updateMaintenance: (id: string, status: string) => updateMaintenance({ variables: { id, status } }),
    createInspection: (input: { type: 'PICKUP' | 'RETURN'; bookingId?: string; odometerKm: number; fuelLevelPercent?: number; notes?: string }) => createInspection({ variables: { carId, ...input } }),
    saving: createMaintenanceState.loading || updateMaintenanceState.loading || createInspectionState.loading,
  };
}
