'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { Car } from '../../hooks/useCar';

export interface ScheduleBooking { id: string; carId: string; startDate: string; endDate: string; status: string }

interface Props {
  cars: Car[];
  bookings: ScheduleBooking[];
  branches: Array<{ id: string; name: string }>;
  periodStart: Date;
  onPeriodChange: (start: Date) => void;
  loading: boolean;
  error: boolean;
}

const dayAt = (start: Date, offset: number) => {
  const day = new Date(start);
  day.setDate(day.getDate() + offset);
  return day;
};

export function FleetSchedule({ cars, bookings, branches, periodStart, onPeriodChange, loading, error }: Props) {
  const days = 7;
  const dates = useMemo(() => Array.from({ length: days }, (_, index) => dayAt(periodStart, index)), [days, periodStart]);
  const bookedDays = cars.reduce((total, car) => total + dates.filter(day => bookings.some(booking => booking.carId === car.id && new Date(booking.startDate) < dayAt(day, 1) && new Date(booking.endDate) > day)).length, 0);
  const totalDays = cars.length * days;
  const rangeLabel = `${periodStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} – ${dayAt(periodStart, days - 1).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  return <Box sx={{ mb: 3 }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2} sx={{ mb: 2 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>Booking schedule</Typography>
        <Typography variant="body2" color="text.secondary">See reservations across the vehicles on this page.</Typography>
      </Box>
    </Stack>

    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 1.5, mb: 2.5 }}>
      {[
        ['Vehicles shown', cars.length],
        ['Booked vehicle-days', loading || error ? '…' : bookedDays],
        ['No booking days', loading || error ? '…' : totalDays - bookedDays],
        ['Booked share', loading || error || !totalDays ? '…' : `${Math.round(bookedDays / totalDays * 100)}%`],
      ].map(([label, value]) => <Card key={label} variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}><Typography variant="body2" color="text.secondary">{label}</Typography><Typography variant="h5" sx={{ fontWeight: 800, mt: .5 }}>{value}</Typography></Card>)}
    </Box>

    <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Stack direction="row" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1} sx={{ px: { xs: 1.5, sm: 2 }, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 750 }}>Weekly view</Typography>
        <Stack direction="row" alignItems="center" spacing={.5}>
          <Button aria-label="Previous period" onClick={() => onPeriodChange(dayAt(periodStart, -days))} sx={{ minWidth: 34, px: .5 }}><ChevronLeftRoundedIcon /></Button>
          <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'center', minWidth: { xs: 130, sm: 185 } }}>{rangeLabel}</Typography>
          <Button aria-label="Next period" onClick={() => onPeriodChange(dayAt(periodStart, days))} sx={{ minWidth: 34, px: .5 }}><ChevronRightRoundedIcon /></Button>
        </Stack>
      </Stack>
      {error && <Alert severity="error" sx={{ m: 1.5 }}>Booking schedule could not be loaded.</Alert>}
      {loading && <CircularProgress size={20} sx={{ display: 'block', m: 1.5 }} aria-label="Loading booking schedule" />}
      {!error && !loading && <Box role="region" aria-label="Vehicle booking schedule" sx={{ overflowX: 'auto' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: `minmax(190px, 1.4fr) repeat(${days}, minmax(122px, 1fr))`, width: '100%', minWidth: 1044 }}>
          <Box sx={{ position: 'sticky', left: 0, zIndex: 3, bgcolor: 'grey.50', p: 1.5, borderRight: '1px solid', borderBottom: '1px solid', borderColor: 'divider', fontWeight: 750 }}>Vehicle / plate</Box>
          {dates.map(day => <Box key={day.toISOString()} sx={{ p: 1.5, textAlign: 'center', bgcolor: 'grey.50', borderRight: '1px solid', borderBottom: '1px solid', borderColor: 'divider', fontWeight: 750, fontSize: 13 }}>{day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</Box>)}
          {cars.map(car => {
            const carBookings = bookings.filter(booking => booking.carId === car.id);
            return <Box key={car.id} sx={{ display: 'contents' }}>
              <Box sx={{ position: 'sticky', left: 0, zIndex: 2, bgcolor: 'background.paper', p: 1, borderRight: '1px solid', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', gap: 1, alignItems: 'center', minHeight: 82 }}>
                {car.primaryImageUrl ? <Box component="img" src={car.primaryImageUrl} alt="" sx={{ width: 54, height: 48, objectFit: 'cover', borderRadius: 1, bgcolor: 'grey.100' }} /> : <Box sx={{ width: 54, height: 48, flexShrink: 0, borderRadius: 1, bgcolor: 'grey.100' }} />}
                <Box sx={{ minWidth: 0 }}>
                  <Typography component={Link} href={`/admin/cars/${car.id}`} variant="body2" sx={{ color: 'text.primary', fontWeight: 800, textDecoration: 'none', display: 'block', '&:hover': { color: 'primary.main' } }}>{car.model.brand.name} {car.model.name}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', fontWeight: 650 }}>{car.plateNumber}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>{branches.find(branch => branch.id === car.branchId)?.name ?? 'Unassigned'}</Typography>
                </Box>
              </Box>
              {dates.map(day => {
                const next = dayAt(day, 1);
                const booking = carBookings.find(item => new Date(item.startDate) < next && new Date(item.endDate) > day);
                return <Box key={`${car.id}-${day.toISOString()}`} sx={{ p: .75, borderRight: '1px solid', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'stretch' }}>
                  {booking ? <Box component={Link} href={`/admin/bookings/${booking.id}`} title={`View booking ${booking.id}`} sx={{ bgcolor: '#dc2626', color: 'common.white', border: '1px solid #b91c1c', borderRadius: 1.5, p: 1, width: '100%', textDecoration: 'none', '&:hover': { bgcolor: '#b91c1c' } }}><Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>Booked</Typography><Typography variant="caption" noWrap sx={{ display: 'block' }}>{booking.id.slice(0, 8)}</Typography></Box>
                    : <Box sx={{ bgcolor: 'background.paper', color: 'text.secondary', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5, p: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Typography variant="caption" sx={{ fontWeight: 700 }}>No booking</Typography></Box>}
                </Box>;
              })}
            </Box>;
          })}
        </Box>
      </Box>}
    </Card>
  </Box>;
}
