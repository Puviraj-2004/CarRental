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
import { getDateRangeDurationDays } from '@/lib/dateUtils';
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
  const [pickupDate, setPickupDate] = useState(initialStartDate);
  const [returnDate, setReturnDate] = useState(initialEndDate);
  const [pickupTime, setPickupTime] = useState('12:00');
  const [returnTime, setReturnTime] = useState('12:00');
  const [pickupBranchId, setPickupBranchId] = useState('');
  const [returnBranchId, setReturnBranchId] = useState('');
  const { data: branchData } = useQuery(gql`query BookingBranchOptions { branches { id name address active } }`);
  const activeBranches = branchData?.branches.filter((b: { active?: boolean }) => b.active !== false) ?? [];
  const branchSelector = (carBranchId?: string) => <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}><Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
    <Typography variant="h5" sx={{ mb: .5, fontWeight: 800 }}>Your trip</Typography>
    <Typography color="text.secondary" sx={{ mb: 2.5 }}>Choose where and when you will pick up and return the vehicle. Your quote updates with these details.</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2 }}>
    <TextField fullWidth select label="Pickup branch" SelectProps={{ native: true }} InputLabelProps={{ shrink: true }} value={pickupBranchId || carBranchId || ''} onChange={e => setPickupBranchId(e.target.value)}>
      <option value="">Vehicle branch</option>{activeBranches.filter((b: { id: string }) => !carBranchId || b.id === carBranchId).map((b: { id: string; name: string; address: string }) => <option key={b.id} value={b.id}>{b.name} — {b.address}</option>)}
    </TextField>
    <TextField fullWidth select label="Return branch" SelectProps={{ native: true }} InputLabelProps={{ shrink: true }} value={returnBranchId} onChange={e => setReturnBranchId(e.target.value)}>
      <option value="">Same as pickup branch</option>{activeBranches.map((b: { id: string; name: string; address: string }) => <option key={b.id} value={b.id}>{b.name} — {b.address}</option>)}
    </TextField>
    <TextField fullWidth required type="date" label="Pickup date" InputLabelProps={{ shrink: true }} value={pickupDate} onChange={e => setPickupDate(e.target.value)} />
    <TextField fullWidth required type="time" label="Pickup time" InputLabelProps={{ shrink: true }} value={pickupTime} onChange={e => setPickupTime(e.target.value)} />
    <TextField fullWidth required type="date" label="Return date" InputLabelProps={{ shrink: true }} value={returnDate} onChange={e => setReturnDate(e.target.value)} />
    <TextField fullWidth required type="time" label="Return time" InputLabelProps={{ shrink: true }} value={returnTime} onChange={e => setReturnTime(e.target.value)} />
  </Box></Paper></Container>;

  // 1. Read parameters from URL query parameters
  const carId = searchParams.get('carId') || '';
  const hasDates = !!(pickupDate && returnDate && pickupTime && returnTime);
  const isoStart = hasDates ? `${pickupDate}T${pickupTime}:00.000Z` : '';
  const isoEnd = hasDates ? `${returnDate}T${returnTime}:00.000Z` : '';
  const isRangeValid = hasDates && new Date(isoEnd).getTime() > new Date(isoStart).getTime();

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
    if (!carId || !hasDates) {
      showToast(t('booking.checkout.missingParams'), 'error');
      router.push('/cars');
    }
  }, [carId, hasDates, router, showToast]);

  const car = carData?.car;
  const quote = quoteData?.bookingQuote;
  const bookingDuration = quote?.numberOfDays ?? (hasDates ? getDateRangeDurationDays(pickupDate, returnDate) : 0);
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

  if (loadingQuote && !quoteData?.bookingQuote) {
    return <>{branchSelector(carData?.car?.branchId)}<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress aria-label="Updating quote" /></Box></>;
  }

  if (errorCar || errorQuote || !car || !quote) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        {branchSelector(car?.branchId)}
        <Alert severity="error">{errorQuote?.message || t('booking.checkout.quoteError')}</Alert>
      </Container>
    );
  }

  return (
    <>{branchSelector(car?.branchId)}
    <Container sx={{ pt: 2 }}><Alert severity="info">Pickup: {branchData?.branches.find((b: { id: string }) => b.id === car.branchId)?.name || 'Contact the rental office for pickup details'}. Any configured cross-branch drop-off fee is included in the quote.</Alert></Container>
    <BookingView
      t={t}
      car={car}
      startDate={isoStart}
      endDate={isoEnd}
      bookingDuration={bookingDuration}
      subtotal={subtotal}
      taxAmount={taxAmount}
      estimatedTotal={estimatedTotal}
      taxPercentage={taxPercentage}
      onSubmit={handleSubmit}
      error={error}
      loading={loadingCreate || loadingQuote}
    />
    </>
  );
};
