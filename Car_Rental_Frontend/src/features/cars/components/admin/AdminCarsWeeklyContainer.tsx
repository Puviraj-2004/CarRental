'use client';

import { useEffect, useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import { useCars } from '../../hooks/useCar';
import { FleetSchedule, type ScheduleBooking } from './FleetSchedule';
import type { AdminCarFilters } from './AdminCarsContainer';

const FLEET_SCHEDULE = gql`query FleetSchedule($carIds: [ID!]!, $startDate: DateTime!, $endDate: DateTime!) {
  fleetSchedule(carIds: $carIds, startDate: $startDate, endDate: $endDate) { id carId startDate endDate status }
}`;
const BRANCHES = gql`query WeeklyCarBranches { branches { id name } }`;

export function AdminCarsWeeklyContainer({ initialFilters = {} }: { initialFilters?: AdminCarFilters }) {
  const [branchId, setBranchId] = useState(initialFilters.branchId ?? '');
  const [status, setStatus] = useState(initialFilters.status ?? '');
  const [search, setSearch] = useState(initialFilters.search ?? '');
  const [page, setPage] = useState(1);
  const [periodStart, setPeriodStart] = useState(() => { const day = new Date(); day.setHours(0, 0, 0, 0); return day; });
  const filterQuery = new URLSearchParams(Object.entries({ branchId, status, search }).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();
  useEffect(() => {
    window.history.replaceState(null, '', `/admin/cars/weekly${filterQuery ? `?${filterQuery}` : ''}`);
  }, [filterQuery]);

  const { data: branchData } = useQuery<{ branches: Array<{ id: string; name: string }> }>(BRANCHES);
  const { cars, pageInfo, loading, error } = useCars({
    pagination: { page, pageSize: 50 },
    filter: { branchId: branchId || undefined, status: (status || undefined) as 'AVAILABLE' | undefined, search: search || undefined },
  });
  const periodEnd = new Date(periodStart);
  periodEnd.setDate(periodEnd.getDate() + 7);
  const { data: scheduleData, loading: scheduleLoading, error: scheduleError } = useQuery<{ fleetSchedule: ScheduleBooking[] }>(FLEET_SCHEDULE, {
    variables: { carIds: cars.map(car => car.id), startDate: periodStart.toISOString(), endDate: periodEnd.toISOString() },
    skip: !cars.length,
    fetchPolicy: 'cache-and-network',
  });

  return <Box sx={{ width: '100%', maxWidth: 1600, mx: 'auto', py: 2 }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2} sx={{ mb: 3 }}>
      <Box><Typography variant="h4" sx={{ fontWeight: 800 }}>Weekly fleet view</Typography><Typography color="text.secondary">Seven days of bookings for the vehicles matching your filters.</Typography></Box>
      <Button component={Link} href={`/admin/cars${filterQuery ? `?${filterQuery}` : ''}`} variant="outlined">Back to cars list</Button>
    </Stack>
    <Card variant="outlined" sx={{ p: 2, mb: 2.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <TextField label="Search plate, brand or model" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} sx={{ flex: '2 1 320px', minWidth: 'min(100%, 220px)' }} />
        <TextField select label="Branch" value={branchId} onChange={event => { setBranchId(event.target.value); setPage(1); }} sx={{ flex: '1 1 180px', minWidth: 'min(100%, 180px)' }}>
          <MenuItem value="">All branches</MenuItem><MenuItem value="__unassigned">Unassigned vehicles</MenuItem>
          {(branchData?.branches ?? []).map(branch => <MenuItem key={branch.id} value={branch.id}>{branch.name}</MenuItem>)}
        </TextField>
        <TextField select label="Status" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }} sx={{ flex: '1 1 170px', minWidth: 'min(100%, 170px)' }}>
          <MenuItem value="">All statuses</MenuItem>
          {['AVAILABLE', 'RESERVED', 'RENTED', 'UNAVAILABLE', 'MAINTENANCE'].map(value => <MenuItem key={value} value={value}>{value}</MenuItem>)}
        </TextField>
      </Box>
    </Card>
    {error && <Alert severity="error" sx={{ mb: 2 }}>Vehicles could not be loaded.</Alert>}
    {loading ? <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box> : <>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{pageInfo?.totalCount ?? 0} matching vehicles · Showing {cars.length} on page {page}</Typography>
      {cars.length ? <FleetSchedule cars={cars} bookings={scheduleData?.fleetSchedule ?? []} branches={branchData?.branches ?? []} periodStart={periodStart} onPeriodChange={setPeriodStart} loading={scheduleLoading} error={Boolean(scheduleError)} /> : <Alert severity="info">No vehicles match these filters.</Alert>}
      {(pageInfo?.totalPages ?? 1) > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}><Pagination page={page} count={pageInfo?.totalPages ?? 1} onChange={(_, value) => setPage(value)} color="primary" /></Box>}
    </>}
  </Box>;
}
