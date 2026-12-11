'use client';

import React, { useEffect, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import { BookingStepBar, PageShell } from '@/components/ui';

const DRIVERS = gql`
  query BookingDriversForCustomer($bookingId: ID!) {
    bookingDrivers(bookingId: $bookingId) {
      id
      role
      fullName
      status
    }
  }
`;

const ADD = gql`
  mutation AddBookingDriver(
    $bookingId: ID!
    $role: DriverRole!
    $fullName: String!
    $email: String
    $phone: String
    $dateOfBirth: DateTime!
    $licenseNumber: String!
    $licenseExpiry: DateTime!
    $licenseCountry: String!
    $consent: Boolean!
  ) {
    addBookingDriver(
      bookingId: $bookingId
      role: $role
      fullName: $fullName
      email: $email
      phone: $phone
      dateOfBirth: $dateOfBirth
      licenseNumber: $licenseNumber
      licenseExpiry: $licenseExpiry
      licenseCountry: $licenseCountry
      consent: $consent
    ) {
      id
      status
    }
  }
`;

interface SavedDriver {
  id: string;
  role: 'PRIMARY' | 'ADDITIONAL';
  fullName: string;
  status: string;
}

export function DriverEntryView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { data, loading: loadingDrivers } = useQuery<{ bookingDrivers: SavedDriver[] }>(DRIVERS, {
    variables: { bookingId },
  });
  const [add, { loading }] = useMutation(ADD, {
    refetchQueries: [{ query: DRIVERS, variables: { bookingId } }],
  });

  const drivers = data?.bookingDrivers ?? [];
  const hasPrimaryDriver = drivers.some((d) => d.role === 'PRIMARY');

  const [role, setRole] = useState<'PRIMARY' | 'ADDITIONAL'>('PRIMARY');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    licenseNumber: '',
    licenseExpiry: '',
    licenseCountry: 'FR',
    consent: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (hasPrimaryDriver && role === 'PRIMARY') {
      setRole('ADDITIONAL');
    }
  }, [hasPrimaryDriver, role]);

  const update = (key: string, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);

    const today = new Date().toISOString().split('T')[0];
    if (!form.fullName.trim() || !form.dateOfBirth || !form.licenseNumber.trim() || !form.licenseExpiry || !form.licenseCountry.trim()) {
      setError('Please fill in all required driver and licence fields.');
      return;
    }
    if (form.dateOfBirth >= today) {
      setError('Date of birth must be in the past.');
      return;
    }
    if (form.licenseExpiry <= today) {
      setError('Driving licence expiry date must be in the future.');
      return;
    }
    if (!form.consent) {
      setError('Driver consent is required before saving.');
      return;
    }

    try {
      await add({
        variables: {
          bookingId,
          role,
          fullName: form.fullName.trim(),
          email: form.email.trim() || undefined,
          phone: form.phone.trim() || undefined,
          licenseCountry: form.licenseCountry.trim().toUpperCase(),
          licenseNumber: form.licenseNumber.trim(),
          consent: form.consent,
          dateOfBirth: new Date(`${form.dateOfBirth}T00:00:00.000Z`).toISOString(),
          licenseExpiry: new Date(`${form.licenseExpiry}T23:59:59.000Z`).toISOString(),
        },
      });
      setSavedMessage(`${role === 'PRIMARY' ? 'Primary' : 'Additional'} driver saved.`);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        licenseNumber: '',
        licenseExpiry: '',
        licenseCountry: 'FR',
        consent: false,
      });
      setRole('ADDITIONAL');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save driver.');
    }
  };

  const canSave =
    !loading &&
    form.consent &&
    Boolean(form.fullName.trim()) &&
    Boolean(form.dateOfBirth) &&
    Boolean(form.licenseNumber.trim()) &&
    Boolean(form.licenseExpiry) &&
    Boolean(form.licenseCountry.trim());

  return (
    <PageShell maxWidth="md">
      <Stack spacing={3}>
        <BookingStepBar activeStep={1} />

        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 850 }}>
            Driver details
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            A primary driver is required before uploading documents. Additional drivers are optional.
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        {savedMessage && <Alert severity="success">{savedMessage}</Alert>}

        <Card component="form" onSubmit={submit} variant="outlined" sx={{ p: { xs: 2.25, sm: 3 }, borderRadius: 2.5 }}>
          <Stack spacing={2.25}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {hasPrimaryDriver ? 'Add driver (optional additional driver)' : 'Add primary driver (required)'}
              </Typography>
              <Chip
                size="small"
                color={hasPrimaryDriver ? 'success' : 'warning'}
                label={hasPrimaryDriver ? 'Primary driver saved' : 'Primary driver required'}
              />
            </Stack>

            <TextField
              select
              fullWidth
              label="Driver role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'PRIMARY' | 'ADDITIONAL')}
            >
              <MenuItem value="PRIMARY">Primary driver (Required)</MenuItem>
              <MenuItem value="ADDITIONAL">Additional driver (Optional)</MenuItem>
            </TextField>

            <TextField
              required
              fullWidth
              label="Full name"
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                required
                type="date"
                label="Date of birth"
                InputLabelProps={{ shrink: true }}
                value={form.dateOfBirth}
                onChange={(e) => update('dateOfBirth', e.target.value)}
              />
              <TextField
                fullWidth
                required
                label="Licence country (e.g. FR)"
                value={form.licenseCountry}
                onChange={(e) => update('licenseCountry', e.target.value)}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                required
                label="Licence number"
                value={form.licenseNumber}
                onChange={(e) => update('licenseNumber', e.target.value)}
              />
              <TextField
                fullWidth
                required
                type="date"
                label="Licence expiry"
                InputLabelProps={{ shrink: true }}
                value={form.licenseExpiry}
                onChange={(e) => update('licenseExpiry', e.target.value)}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                label="Email (optional)"
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
              <TextField
                fullWidth
                label="Phone (optional)"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </Box>

            <FormControlLabel
              control={<Checkbox checked={form.consent} onChange={(e) => update('consent', e.target.checked)} />}
              label="I confirm this driver has consented to the rental policy and eligibility check."
            />

            <Button
              type="submit"
              variant="outlined"
              startIcon={<PersonAddAlt1RoundedIcon />}
              disabled={!canSave}
              sx={{ minHeight: 46, alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
            >
              {loading ? 'Saving driver...' : 'Save driver'}
            </Button>
          </Stack>
        </Card>

        <Card variant="outlined" sx={{ p: { xs: 2.25, sm: 3 }, borderRadius: 2.5 }}>
          <Stack spacing={2}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Submitted drivers
            </Typography>

            {loadingDrivers ? (
              <Box sx={{ py: 2, textAlign: 'center' }}>
                <CircularProgress size={24} />
              </Box>
            ) : drivers.length === 0 ? (
              <Typography color="text.secondary">
                No drivers submitted yet. Save the primary driver above to continue.
              </Typography>
            ) : (
              <Stack divider={<Divider />} spacing={1.5}>
                {drivers.map((driver) => (
                  <Stack key={driver.id} direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                    <Box>
                      <Typography sx={{ fontWeight: 750 }}>{driver.fullName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {driver.role === 'PRIMARY' ? 'Primary driver' : 'Additional driver'}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={driver.status}
                      color={driver.status === 'APPROVED' ? 'success' : driver.status === 'REJECTED' ? 'error' : 'default'}
                      variant="outlined"
                    />
                  </Stack>
                ))}
              </Stack>
            )}

            <Divider />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} gap={1.5}>
              <Typography variant="body2" color="text.secondary">
                {hasPrimaryDriver
                  ? 'Next step: upload driving licence and identity documents.'
                  : 'Save at least one primary driver to unlock document upload.'}
              </Typography>
              <Button
                variant="contained"
                size="large"
                disabled={!hasPrimaryDriver || loading}
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={() => router.push(`/booking/${bookingId}/documents`)}
                sx={{ minHeight: 46 }}
              >
                Continue to documents
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </PageShell>
  );
}
