'use client';

import { useState } from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import { useVehicleOperations } from '../../hooks/useVehicleOperations';

export function VehicleOperationsView({ carId }: { carId: string }) {
  const { maintenance, inspections, audit, loading, error, saving, createMaintenance, updateMaintenance, createInspection } = useVehicleOperations(carId);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [odometerKm, setOdometerKm] = useState('');
  const [fuel, setFuel] = useState('');
  const [inspectionType, setInspectionType] = useState<'PICKUP' | 'RETURN'>('PICKUP');
  const [bookingId, setBookingId] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const submitMaintenance = async () => {
    if (!reason.trim()) return;
    try { await createMaintenance({ reason, notes }); setReason(''); setNotes(''); setMessage('Maintenance scheduled.'); } catch (e) { setMessage(e instanceof Error ? e.message : 'Unable to schedule maintenance.'); }
  };
  const submitInspection = async () => {
    const odometer = Number(odometerKm); const fuelLevel = fuel === '' ? undefined : Number(fuel);
    if (!Number.isInteger(odometer) || odometer < 0) return setMessage('Enter a valid nonnegative odometer value.');
    if (fuelLevel !== undefined && (!Number.isInteger(fuelLevel) || fuelLevel < 0 || fuelLevel > 100)) return setMessage('Fuel level must be between 0 and 100.');
    try { await createInspection({ type: inspectionType, bookingId: bookingId || undefined, odometerKm: odometer, fuelLevelPercent: fuelLevel, notes }); setOdometerKm(''); setFuel(''); setBookingId(''); setNotes(''); setMessage('Inspection saved.'); } catch (e) { setMessage(e instanceof Error ? e.message : 'Unable to save inspection.'); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  return <Box sx={{ maxWidth: 1100, mx: 'auto', py: 3 }}>
    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Vehicle operations</Typography>
    <Typography color="text.secondary" sx={{ mb: 3 }}>Record maintenance, pickup/return inspections, and operational history.</Typography>
    {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
    {message && <Alert severity="info" onClose={() => setMessage(null)} sx={{ mb: 2 }}>{message}</Alert>}
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
      <Card variant="outlined" sx={{ p: 2.5, flex: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}><BuildRoundedIcon color="primary" /><Typography variant="h6" fontWeight={800}>Maintenance</Typography></Stack>
        <Stack spacing={1.5}>
          <TextField label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
          <TextField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={2} />
          <Button variant="contained" onClick={submitMaintenance} disabled={saving || !reason.trim()}>Schedule maintenance</Button>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack spacing={1}>{maintenance.length === 0 ? <Typography color="text.secondary">No maintenance records.</Typography> : maintenance.map((item: any) => <Stack key={item.id} direction="row" justifyContent="space-between" alignItems="center"><Box><Typography fontWeight={700}>{item.reason}</Typography><Typography variant="caption" color="text.secondary">{item.notes || 'No notes'}</Typography></Box><Stack direction="row" spacing={1} alignItems="center"><Chip size="small" label={item.status} /><TextField select size="small" value={item.status} onChange={(e) => updateMaintenance(item.id, e.target.value)} disabled={saving} sx={{ minWidth: 145 }}>{['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((status) => <MenuItem key={status} value={status}>{status}</MenuItem>)}</TextField></Stack></Stack>)}</Stack>
      </Card>
      <Card variant="outlined" sx={{ p: 2.5, flex: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}><FactCheckRoundedIcon color="primary" /><Typography variant="h6" fontWeight={800}>Inspection</Typography></Stack>
        <Stack spacing={1.5}>
          <TextField select label="Inspection type" value={inspectionType} onChange={(e) => setInspectionType(e.target.value as 'PICKUP' | 'RETURN')}><MenuItem value="PICKUP">Pickup</MenuItem><MenuItem value="RETURN">Return</MenuItem></TextField>
          <TextField label="Booking ID (optional)" value={bookingId} onChange={(e) => setBookingId(e.target.value)} />
          <TextField label="Odometer (km)" type="number" value={odometerKm} onChange={(e) => setOdometerKm(e.target.value)} required />
          <TextField label="Fuel level (%)" type="number" value={fuel} onChange={(e) => setFuel(e.target.value)} />
          <TextField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={2} />
          <Button variant="contained" onClick={submitInspection} disabled={saving || !odometerKm}>Save inspection</Button>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack spacing={1}>{inspections.length === 0 ? <Typography color="text.secondary">No inspections recorded.</Typography> : inspections.slice(0, 8).map((item: any) => <Stack key={item.id} direction="row" justifyContent="space-between"><Typography>{item.type} · {item.odometerKm.toLocaleString()} km</Typography><Typography color="text.secondary">{item.fuelLevelPercent == null ? '—' : `${item.fuelLevelPercent}%`}</Typography></Stack>)}</Stack>
      </Card>
    </Stack>
    <Card variant="outlined" sx={{ p: 2.5, mt: 2 }}><Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>Audit trail</Typography>{audit.length === 0 ? <Typography color="text.secondary">No operational events yet.</Typography> : audit.slice(0, 20).map((event: any) => <Stack key={event.id} direction="row" justifyContent="space-between" sx={{ py: .75 }}><Typography>{event.action}</Typography><Typography variant="caption" color="text.secondary">{new Date(event.createdAt).toLocaleString()}</Typography></Stack>)}</Card>
  </Box>;
}
