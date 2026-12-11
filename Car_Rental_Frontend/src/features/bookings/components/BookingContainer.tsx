'use client';

import React, { useState, useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import TextField from '@mui/material/TextField';
import { useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import {
  branchLocalToUtcIso,
  DEFAULT_BOOKING_TIME,
  FRANCE_TIMEZONE,
  getExactDurationDays,
  normalizeTimeInput,
} from '@/lib/dateUtils';
import { useBooking } from '../hooks/useBooking';
import { BookingView } from './BookingView';
import { GET_CAR_QUERY } from '@/features/cars/graphql/queries';
import { GET_BOOKING_QUOTE_QUERY } from '../graphql/queries';

interface BookingQuoteData {
  bookingQuote: {
    numberOfDays: number;
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    totalPrice: number;
  };
}

export const BookingContainer: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { executeCreate, loadingCreate } = useBooking();
  const [error, setError] = useState<string | null>(null);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const initialStartDate = searchParams.get('startDate') || '';
  const initialEndDate = searchParams.get('endDate') || '';
  const initialStartTime = normalizeTimeInput(searchParams.get('startTime'), DEFAULT_BOOKING_TIME);
  const initialEndTime = normalizeTimeInput(searchParams.get('endTime'), DEFAULT_BOOKING_TIME);
  const [pickupDate, setPickupDate] = useState(initialStartDate);
  const [returnDate, setReturnDate] = useState(initialEndDate);
  const [pickupTime, setPickupTime] = useState(initialStartTime);
  const [returnTime, setReturnTime] = useState(initialEndTime);
  const [pickupBranchId, setPickupBranchId] = useState('');
  const [returnBranchId, setReturnBranchId] = useState(searchParams.get('returnBranchId') || '');
  const { data: branchData } = useQuery(gql`query BookingBranchOptions { branches { id name address timezone active } }`);
  const activeBranches = branchData?.branches.filter((b: { active?: boolean }) => b.active !== false) ?? [];
  const selectedPickupBranch = activeBranches.find((b: { id: string }) => b.id === (pickupBranchId || ''));
  const branchTimezone = selectedPickupBranch?.timezone || FRANCE_TIMEZONE;
  const branchSelector = (carBranchId?: string) => (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}>
      <Typography variant="h5" sx={{ mb: 0.5, fontWeight: 800 }}>{t('flow.yourTrip')}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        {branchTimezone}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        <TextField fullWidth select label={t('flow.pickupBranch')} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }} value={pickupBranchId || carBranchId || ''} onChange={e => setPickupBranchId(e.target.value)}>
          <option value="">{t('flow.pickupBranch')}</option>{activeBranches.filter((b: { id: string }) => !carBranchId || b.id === carBranchId).map((b: { id: string; name: string; address: string }) => <option key={b.id} value={b.id}>{b.name} — {b.address}</option>)}
        </TextField>
        <TextField fullWidth select label={t('flow.returnBranch')} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }} value={returnBranchId} onChange={e => setReturnBranchId(e.target.value)}>
          <option value="">{t('flow.sameAsPickupBranch')}</option>{activeBranches.map((b: { id: string; name: string; address: string }) => <option key={b.id} value={b.id}>{b.name} — {b.address}</option>)}
        </TextField>
        <TextField fullWidth required type="date" label={t('flow.pickupDate')} InputLabelProps={{ shrink: true }} value={pickupDate} onChange={e => setPickupDate(e.target.value)} />
        <TextField fullWidth required type="time" label={t('flow.pickupTime')} InputLabelProps={{ shrink: true }} value={pickupTime} onChange={e => setPickupTime(e.target.value)} />
        <TextField fullWidth required type="date" label={t('flow.returnDate')} InputLabelProps={{ shrink: true }} value={returnDate} onChange={e => setReturnDate(e.target.value)} />
        <TextField fullWidth required type="time" label={t('flow.returnTime')} InputLabelProps={{ shrink: true }} value={returnTime} onChange={e => setReturnTime(e.target.value)} />
      </Box>
    </Paper>
  );

  // 1. Read parameters from URL query parameters
  const carId = searchParams.get('carId') || '';
  const hasDates = !!(pickupDate && returnDate && pickupTime && returnTime);
  const isoStart = hasDates ? branchLocalToUtcIso(pickupDate, pickupTime, branchTimezone) : '';
  const isoEnd = hasDates ? branchLocalToUtcIso(returnDate, returnTime, branchTimezone) : '';
  const isRangeValid = Boolean(isoStart && isoEnd && new Date(isoEnd).getTime() > new Date(isoStart).getTime());

  // 2. Fetch selected car details
  const { data: carData, loading: loadingCar, error: errorCar } = useQuery(
    GET_CAR_QUERY,
    {
      variables: { id: carId },
      skip: !carId,
      fetchPolicy: 'cache-first',
    }
  );

  const effectivePickupBranchId = pickupBranchId || carData?.car?.branchId || undefined;
  useEffect(() => {
    if (!pickupBranchId && carData?.car?.branchId) setPickupBranchId(carData.car.branchId);
  }, [carData?.car?.branchId, pickupBranchId]);

  const {
    data: quoteData,
    loading: loadingQuote,
    error: errorQuote,
    refetch: refetchQuote,
  } = useQuery<BookingQuoteData>(
    GET_BOOKING_QUOTE_QUERY,
    {
      variables: {
        pickupBranchId: effectivePickupBranchId,
        returnBranchId: returnBranchId || undefined,
        carId,
        startDate: isoStart,
        endDate: isoEnd,
        type: 'RENTAL',
      },
      skip: !carId || !isRangeValid,
      fetchPolicy: 'network-only',
    }
  );

  useEffect(() => {
    if (!carId || !initialStartDate || !initialEndDate) {
      showToast('Please select a branch and rental dates before booking.', 'error');
      router.replace('/cars');
    }
  }, [carId, initialStartDate, initialEndDate, router, showToast]);

  const car = carData?.car;
  const quote = quoteData?.bookingQuote;
  const bookingDuration = quote?.numberOfDays ?? (isRangeValid ? getExactDurationDays(isoStart, isoEnd) : 0);
  const subtotal = quote?.subtotal ?? 0;
  const taxAmount = quote?.taxAmount ?? 0;
  const estimatedTotal = quote?.totalPrice ?? 0;
  const taxPercentage = quote ? quote.taxRate * 100 : 0;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const nameInput = formData.get('guestName') as string;
    const phoneInput = formData.get('guestPhone') as string;
    const notes = formData.get('notes') as string;

    if (!isRangeValid) {
      setError('Return date and time must be after pickup date and time.');
      return;
    }
    if (!nameInput.trim() || !phoneInput.trim()) {
      setError(t('booking.checkout.validationError'));
      return;
    }

    try {
      const res = await executeCreate({
        pickupBranchId: effectivePickupBranchId,
        returnBranchId: returnBranchId || undefined,
        carId,
        startDate: isoStart,
        endDate: isoEnd,
        guestName: nameInput,
        guestPhone: phoneInput,
        notes: notes || undefined,
        type: 'RENTAL'
      });

      const newBookingId = res.data?.createBooking?.id;

      if (newBookingId) {
        showToast(t('booking.checkout.createSuccess'), 'success');
        // Corrected Redirect: Forward to the newly created Document Upload route [1]
        router.push(`/booking/${newBookingId}/drivers`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    }
  };

  const isPreparing = loadingCar;

  if (isPreparing) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (errorCar || !car) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        {branchSelector()}
        <Alert severity="error">{t('booking.checkout.quoteError')}</Alert>
      </Container>
    );
  }

  const pickupBranch = activeBranches.find((b: { id: string; name: string }) => b.id === effectivePickupBranchId);
  const returnBranch = activeBranches.find((b: { id: string; name: string }) => b.id === (returnBranchId || effectivePickupBranchId));
  const inlineQuoteError = !isRangeValid
    ? 'Return date and time must be after pickup date and time.'
    : errorQuote
      ? errorQuote.message || t('booking.checkout.quoteError')
      : null;

  const tripSection = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {branchSelector(car?.branchId)}
      {inlineQuoteError && (
        <Alert
          severity="error"
          action={
            isRangeValid ? (
              <Box
                component="button"
                type="button"
                onClick={() => void refetchQuote()}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Retry
              </Box>
            ) : undefined
          }
        >
          {inlineQuoteError}
        </Alert>
      )}
    </Box>
  );

  return (
    <BookingView
      t={t}
      car={car}
      startDate={isoStart}
      endDate={isoEnd}
      pickupBranchName={pickupBranch?.name}
      returnBranchName={returnBranch?.name}
      branchTimezone={branchTimezone}
      backHref={`/viewDetails/${car.id}?startDate=${encodeURIComponent(pickupDate)}&endDate=${encodeURIComponent(returnDate)}${returnBranchId ? `&returnBranchId=${encodeURIComponent(returnBranchId)}` : ''}`}
      quoteUnavailable={!quote || Boolean(inlineQuoteError)}
      tripSection={tripSection}
      bookingDuration={bookingDuration}
      subtotal={subtotal}
      taxAmount={taxAmount}
      estimatedTotal={estimatedTotal}
      taxPercentage={taxPercentage}
      onSubmit={handleSubmit}
      error={error}
      loading={loadingCreate || loadingQuote}
    />
  );
};
