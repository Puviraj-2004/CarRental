'use client';

import { useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import { Alert, Box, Button, Card, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';

const DRIVERS_QUERY = gql`query BookingDrivers($bookingId: ID!) { bookingDrivers(bookingId: $bookingId) { id role fullName email licenseNumber licenseExpiry status rejectionReason } }`;
const REVIEW_DRIVER = gql`mutation ReviewBookingDriver($id: ID!, $status: DriverEligibilityStatus!, $rejectionReason: String) { reviewBookingDriver(id: $id, status: $status, rejectionReason: $rejectionReason) { id status rejectionReason } }`;

export function BookingDriversPanel({ bookingId }: { bookingId: string }) {
  const { data, loading, error } = useQuery(DRIVERS_QUERY, { variables: { bookingId } });
  const [review] = useMutation(REVIEW_DRIVER, { refetchQueries: [{ query: DRIVERS_QUERY, variables: { bookingId } }] });
  const [reason, setReason] = useState('');
  const drivers = data?.bookingDrivers ?? [];
  return <Card variant="outlined" sx={{ p: 2.5, mt: 2 }}>
    <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>Drivers and eligibility</Typography>
    {loading && <Typography color="text.secondary">Loading drivers…</Typography>}
    {error && <Alert severity="error">{error.message}</Alert>}
    {!loading && !drivers.length && <Typography color="text.secondary">No drivers submitted. A primary driver is required before confirmation.</Typography>}
    <Stack spacing={1.25}>{drivers.map((driver: any) => <Box key={driver.id} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2 }}><Stack direction={{ xs: 'column', md: 'row' }} spacing={1} justifyContent="space-between"><Box><Typography fontWeight={700}>{driver.fullName} <Chip size="small" label={driver.role} sx={{ ml: 1 }} /></Typography><Typography variant="body2" color="text.secondary">Licence {driver.licenseNumber} · valid until {new Date(driver.licenseExpiry).toLocaleDateString()}</Typography></Box><Stack direction="row" spacing={1}><Chip size="small" label={driver.status} color={driver.status === 'APPROVED' ? 'success' : driver.status === 'REJECTED' ? 'error' : 'warning'} /><TextField select size="small" value={driver.status} onChange={async (e) => { const status = e.target.value; await review({ variables: { id: driver.id, status, rejectionReason: status === 'REJECTED' ? reason : undefined } }); }} sx={{ minWidth: 130 }}><MenuItem value="PENDING">Pending</MenuItem><MenuItem value="APPROVED">Approve</MenuItem><MenuItem value="REJECTED">Reject</MenuItem></TextField></Stack></Stack></Box>)}</Stack>
    {drivers.some((driver: any) => driver.status === 'PENDING') && <TextField fullWidth size="small" label="Rejection reason (when rejecting)" value={reason} onChange={(e) => setReason(e.target.value)} sx={{ mt: 1.5 }} />}
  </Card>;
}
