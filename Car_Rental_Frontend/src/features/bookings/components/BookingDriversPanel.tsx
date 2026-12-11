'use client';

import { useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

interface DriverRecord {
  id: string;
  role: 'PRIMARY' | 'ADDITIONAL';
  fullName: string;
  licenseNumber: string;
  licenseExpiry: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
}

const DRIVERS_QUERY = gql`query BookingDrivers($bookingId: ID!) { bookingDrivers(bookingId: $bookingId) { id role fullName licenseNumber licenseExpiry status rejectionReason } }`;
const REVIEW_DRIVER = gql`mutation ReviewBookingDriver($id: ID!, $status: DriverEligibilityStatus!, $rejectionReason: String) { reviewBookingDriver(id: $id, status: $status, rejectionReason: $rejectionReason) { id status rejectionReason } }`;

export function BookingDriversPanel({ bookingId, onChange }: { bookingId: string; onChange?: () => void }) {
  const { data, loading, error } = useQuery<{ bookingDrivers: DriverRecord[] }>(DRIVERS_QUERY, { variables: { bookingId } });
  const [review] = useMutation(REVIEW_DRIVER, { refetchQueries: [{ query: DRIVERS_QUERY, variables: { bookingId } }] });
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState('');
  const drivers = data?.bookingDrivers ?? [];

  const submitReview = async (id: string, status: DriverRecord['status']) => {
    if (status === 'REJECTED' && !reason.trim()) {
      setActionError('Enter a rejection reason before rejecting this driver.');
      return;
    }
    setActionError('');
    setReviewingId(id);
    try {
      await review({ variables: { id, status, rejectionReason: status === 'REJECTED' ? reason.trim() : undefined } });
      setRejectId(null);
      setReason('');
      onChange?.();
    } catch (reviewError) {
      setActionError(reviewError instanceof Error ? reviewError.message : 'Could not update driver review.');
    } finally {
      setReviewingId(null);
    }
  };

  return <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 3, borderRadius: 2 }}>
    <Typography variant="h6" sx={{ fontWeight: 800, mb: .5 }}>Drivers and eligibility</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>A rental needs an approved primary driver and approved additional drivers before confirmation.</Typography>
    {loading && <Typography color="text.secondary">Loading drivers…</Typography>}
    {error && <Alert severity="error" sx={{ mb: 2 }}>Could not load drivers.</Alert>}
    {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}
    {!loading && !error && !drivers.length && <Alert severity="warning">No drivers submitted. A primary driver is required before confirmation.</Alert>}
    <Stack spacing={1.5}>{drivers.map(driver => <Box key={driver.id} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={1}>
        <Box sx={{ minWidth: 0 }}><Typography sx={{ fontWeight: 750 }}>{driver.fullName}</Typography><Typography variant="body2" color="text.secondary">{driver.role === 'PRIMARY' ? 'Primary driver' : 'Additional driver'} · Licence {driver.licenseNumber} · Expires {new Date(driver.licenseExpiry).toLocaleDateString()}</Typography></Box>
        <Chip size="small" label={driver.status} color={driver.status === 'APPROVED' ? 'success' : driver.status === 'REJECTED' ? 'error' : 'warning'} />
      </Stack>
      {driver.status === 'REJECTED' && driver.rejectionReason && <Typography variant="body2" color="error.main" sx={{ mt: 1 }}>Reason: {driver.rejectionReason}</Typography>}
      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.5 }}>
        {driver.status !== 'APPROVED' && <Button size="small" variant="contained" disabled={!!reviewingId} onClick={() => void submitReview(driver.id, 'APPROVED')}>Approve driver</Button>}
        {driver.status !== 'REJECTED' && <Button size="small" variant="outlined" color="error" disabled={!!reviewingId} onClick={() => { setRejectId(driver.id); setReason(''); setActionError(''); }}>Reject driver</Button>}
        {driver.status !== 'PENDING' && <Button size="small" variant="text" disabled={!!reviewingId} onClick={() => void submitReview(driver.id, 'PENDING')}>Reset to pending</Button>}
      </Stack>
      {rejectId === driver.id && <Box sx={{ mt: 1.5 }}><TextField label="Rejection reason" value={reason} onChange={event => setReason(event.target.value)} fullWidth required multiline minRows={2} error={!!actionError && !reason.trim()} helperText="Explain why this driver cannot be approved." /><Stack direction="row" gap={1} sx={{ mt: 1 }}><Button variant="contained" color="error" disabled={!!reviewingId} onClick={() => void submitReview(driver.id, 'REJECTED')}>Confirm rejection</Button><Button onClick={() => { setRejectId(null); setReason(''); setActionError(''); }}>Keep review</Button></Stack></Box>}
    </Box>)}</Stack>
  </Card>;
}
