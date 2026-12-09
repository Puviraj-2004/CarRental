'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import type { AdminBookingRow } from '@/features/bookings/hooks/useAdminBookings';

interface AdminBookingsViewProps {
  title: string;
  subtitle: string;
  createHref?: string;
  createLabel?: string;
  bookings: AdminBookingRow[];
  pageInfo?: { totalCount: number; totalPages: number; currentPage: number };
  branches: Array<{ id: string; name: string }>;
  page: number;
  onPageChange: (page: number) => void;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
}

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const bookingType = (booking: AdminBookingRow) => booking.type === 'COURTESY' ? 'Courtesy booking' : booking.user?.id ? 'Online booking' : 'Onsite rental';

const statusColor = (status: string): 'default' | 'info' | 'success' | 'warning' | 'error' => {
  if (status === 'CONFIRMED') return 'info';
  if (status === 'ONGOING' || status === 'COMPLETED' || status === 'PAID' || status === 'APPROVED') return 'success';
  if (status === 'RESERVED' || status === 'PENDING') return 'warning';
  if (status === 'CANCELLED' || status === 'REJECTED' || status === 'EXPIRED' || status === 'FAILED') return 'error';
  return 'default';
};

function BookingActions({ booking }: { booking: AdminBookingRow }) {
  const reviewDocuments = booking.type === 'RENTAL' && booking.documents && booking.documents.status !== 'APPROVED' && !['CANCELLED', 'COMPLETED', 'REJECTED', 'EXPIRED'].includes(booking.status);
  return <Stack direction="row" flexWrap="wrap" gap={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
    {reviewDocuments && <Button component={Link} href={`/admin/bookings/${booking.id}/documents`} size="small" variant="outlined">Review documents</Button>}
    <Button component={Link} href={`/admin/bookings/${booking.id}`} size="small" variant="contained">Open booking</Button>
  </Stack>;
}

export function AdminBookingsView({ title, subtitle, createHref, createLabel, bookings, pageInfo, branches, page, onPageChange, loading, error, searchQuery, onSearchChange, statusFilter, onStatusFilterChange }: AdminBookingsViewProps) {
  const branchName = (id?: string | null) => id ? branches.find(branch => branch.id === id)?.name ?? `Branch #${id.slice(0, 8)}` : 'Not assigned';
  return <Box sx={{ py: 2, minWidth: 0, containerType: 'inline-size' }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
      <Box><Typography variant="h4" sx={{ fontWeight: 800, mb: .5 }}>{title}</Typography><Typography color="text.secondary">{subtitle}</Typography></Box>
      {createHref && createLabel && <Button component={Link} href={createHref} variant="contained" sx={{ flexShrink: 0 }}>{createLabel}</Button>}
    </Stack>

    <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2.5, borderRadius: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <TextField label="Search bookings" placeholder="Plate, customer, phone, email, or booking ID" value={searchQuery} onChange={event => onSearchChange(event.target.value)} sx={{ flex: '2 1 300px', minWidth: 'min(100%, 220px)' }} />
        <TextField select label="Booking status" value={statusFilter} onChange={event => onStatusFilterChange(event.target.value)} sx={{ flex: '1 1 180px', minWidth: 'min(100%, 180px)' }}>
          <MenuItem value="ALL">All statuses</MenuItem>
          {['RESERVED', 'CONFIRMED', 'ONGOING', 'COMPLETED', 'EXPIRED', 'CANCELLED', 'REJECTED'].map(status => <MenuItem key={status} value={status}>{status}</MenuItem>)}
        </TextField>
      </Box>
    </Card>

    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
    {loading && !bookings.length ? <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress aria-label="Loading bookings" /></Box> : !error && !bookings.length ? <Alert severity="info">No bookings match these filters. Try another status or search term.</Alert> : <>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }} aria-live="polite">{pageInfo?.totalCount ?? bookings.length} matching bookings{loading ? ' · Updating…' : ''}</Typography>
      <Card variant="outlined" sx={{ display: 'none', '@container (min-width: 1050px)': { display: 'block' }, borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: 'grey.50' }}><TableRow>
            <TableCell sx={{ fontWeight: 800 }}>Booking / vehicle</TableCell><TableCell sx={{ fontWeight: 800 }}>Customer</TableCell><TableCell sx={{ fontWeight: 800 }}>Pickup / return</TableCell><TableCell sx={{ fontWeight: 800 }}>Payment</TableCell><TableCell sx={{ fontWeight: 800 }}>Status</TableCell><TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Next step</TableCell>
          </TableRow></TableHead>
          <TableBody>{bookings.map(booking => <TableRow key={booking.id} hover>
            <TableCell><Typography sx={{ fontWeight: 750 }}>{booking.car.model.brand.name} {booking.car.model.name}</Typography><Typography variant="body2" color="text.secondary">{booking.car.plateNumber} · {bookingType(booking)}</Typography><Typography variant="caption" color="text.secondary">#{booking.id.slice(0, 8)}</Typography></TableCell>
            <TableCell><Typography sx={{ fontWeight: 650 }}>{booking.guestName || booking.user?.email || 'Customer'}</Typography><Typography variant="body2" color="text.secondary">{booking.guestPhone || booking.user?.email || 'No contact listed'}</Typography></TableCell>
            <TableCell><Typography variant="body2">{formatDate(booking.startDate)}</Typography><Typography variant="caption" color="text.secondary">{branchName(booking.pickupBranchId)}</Typography><Typography variant="body2" sx={{ mt: .5 }}>{formatDate(booking.endDate)}</Typography><Typography variant="caption" color="text.secondary">{branchName(booking.returnBranchId)}</Typography></TableCell>
            <TableCell>{booking.type === 'COURTESY' ? <Typography variant="body2">Not required</Typography> : <><Typography variant="body2" sx={{ fontWeight: 750 }}>{Number(booking.totalPrice).toFixed(2)} EUR</Typography><Typography variant="caption" color="text.secondary">{booking.payment?.status ?? 'No payment'}</Typography></>}</TableCell>
            <TableCell><Chip size="small" color={statusColor(booking.status)} label={booking.status} sx={{ fontWeight: 750 }} /></TableCell>
            <TableCell><BookingActions booking={booking} /></TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </Card>

      <Stack spacing={1.5} sx={{ display: 'flex', '@container (min-width: 1050px)': { display: 'none' } }}>
        {bookings.map(booking => <Card key={booking.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1} sx={{ mb: 1 }}><Box><Typography sx={{ fontWeight: 800 }}>{booking.car.model.brand.name} {booking.car.model.name}</Typography><Typography variant="body2" color="text.secondary">{booking.car.plateNumber} · {bookingType(booking)}</Typography></Box><Chip size="small" color={statusColor(booking.status)} label={booking.status} sx={{ fontWeight: 750 }} /></Stack>
          <Typography variant="body2" sx={{ fontWeight: 650 }}>{booking.guestName || booking.user?.email || 'Customer'}</Typography>
          <Typography variant="body2" color="text.secondary">Pickup {formatDate(booking.startDate)} · {branchName(booking.pickupBranchId)}</Typography><Typography variant="body2" color="text.secondary">Return {formatDate(booking.endDate)} · {branchName(booking.returnBranchId)}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>{booking.type === 'COURTESY' ? 'Payment not required' : `Payment: ${booking.payment?.status ?? 'Not recorded'}`}</Typography>
          <Box sx={{ mt: 1.5 }}><BookingActions booking={booking} /></Box>
        </Card>)}
      </Stack>
      {(pageInfo?.totalPages ?? 1) > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={pageInfo?.totalPages ?? 1} page={page} onChange={(_, next) => onPageChange(next)} color="primary" /></Box>}
    </>}
  </Box>;
}
