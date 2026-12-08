'use client';

import { useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Card, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material';

const DRIVERS = gql`query BookingDriversForCustomer($bookingId: ID!) { bookingDrivers(bookingId: $bookingId) { id role fullName status } }`;
const ADD = gql`mutation AddBookingDriver($bookingId: ID!, $role: DriverRole!, $fullName: String!, $email: String, $phone: String, $dateOfBirth: DateTime!, $licenseNumber: String!, $licenseExpiry: DateTime!, $licenseCountry: String!, $consent: Boolean!) { addBookingDriver(bookingId: $bookingId, role: $role, fullName: $fullName, email: $email, phone: $phone, dateOfBirth: $dateOfBirth, licenseNumber: $licenseNumber, licenseExpiry: $licenseExpiry, licenseCountry: $licenseCountry, consent: $consent) { id status } }`;

export function DriverEntryView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { data } = useQuery(DRIVERS, { variables: { bookingId } });
  const [add, { loading }] = useMutation(ADD, { refetchQueries: [{ query: DRIVERS, variables: { bookingId } }] });
  const [role, setRole] = useState<'PRIMARY' | 'ADDITIONAL'>('PRIMARY');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', dateOfBirth: '', licenseNumber: '', licenseExpiry: '', licenseCountry: 'FR', consent: false });
  const [error, setError] = useState<string | null>(null);
  const update = (key: string, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async () => {
    setError(null);
    try {
      await add({ variables: { bookingId, role, ...form, dateOfBirth: new Date(`${form.dateOfBirth}T00:00:00.000Z`).toISOString(), licenseExpiry: new Date(`${form.licenseExpiry}T23:59:59.000Z`).toISOString() } });
      setForm({ fullName: '', email: '', phone: '', dateOfBirth: '', licenseNumber: '', licenseExpiry: '', licenseCountry: 'FR', consent: false });
      setRole('ADDITIONAL');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save driver.'); }
  };
  const drivers = data?.bookingDrivers ?? [];
  return <Box sx={{ maxWidth: 760, mx: 'auto', py: 5 }}><Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>Driver details</Typography><Typography color="text.secondary" sx={{ mb: 3 }}>Every driver must be listed and approved before the rental can be confirmed.</Typography>{error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}<Card variant="outlined" sx={{ p: 3 }}><Stack spacing={2}><TextField select label="Driver role" value={role} onChange={(e) => setRole(e.target.value as 'PRIMARY' | 'ADDITIONAL')}><MenuItem value="PRIMARY">Primary driver</MenuItem><MenuItem value="ADDITIONAL">Additional driver</MenuItem></TextField><TextField required label="Full name" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} /><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}><TextField fullWidth required type="date" label="Date of birth" InputLabelProps={{ shrink: true }} value={form.dateOfBirth} onChange={(e) => update('dateOfBirth', e.target.value)} /><TextField fullWidth required label="Licence country" value={form.licenseCountry} onChange={(e) => update('licenseCountry', e.target.value)} /></Stack><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}><TextField fullWidth required label="Licence number" value={form.licenseNumber} onChange={(e) => update('licenseNumber', e.target.value)} /><TextField fullWidth required type="date" label="Licence expiry" InputLabelProps={{ shrink: true }} value={form.licenseExpiry} onChange={(e) => update('licenseExpiry', e.target.value)} /></Stack><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}><TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} /><TextField fullWidth label="Phone" value={form.phone} onChange={(e) => update('phone', e.target.value)} /></Stack><FormControlLabel control={<Checkbox checked={form.consent} onChange={(e) => update('consent', e.target.checked)} />} label="I confirm this driver has consented to the rental policy." /><Button variant="contained" onClick={submit} disabled={loading || !form.consent || !form.fullName || !form.dateOfBirth || !form.licenseNumber || !form.licenseExpiry}>Save driver</Button></Stack></Card><Card variant="outlined" sx={{ p: 3, mt: 2 }}><Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>Submitted drivers</Typography>{drivers.length === 0 ? <Typography color="text.secondary">No drivers submitted yet.</Typography> : <Stack spacing={1}>{drivers.map((driver: any) => <Stack key={driver.id} direction="row" justifyContent="space-between"><Typography>{driver.fullName} · {driver.role}</Typography><Typography color="text.secondary">{driver.status}</Typography></Stack>)}</Stack>}<Button sx={{ mt: 2 }} onClick={() => router.push(`/booking/${bookingId}/documents`)}>Continue to documents</Button></Card></Box>;
}
