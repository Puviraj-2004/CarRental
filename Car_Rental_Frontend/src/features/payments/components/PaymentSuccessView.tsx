'use client';

import React from 'react';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import {
  BookingVehicleCard,
  PageShell,
  PriceBreakdown,
  SummaryRow,
} from '@/components/ui';
import { formatBranchDateTime } from '@/lib/dateUtils';

interface PaymentSuccessViewProps {
  t: (path: string) => string;
  booking: any;
  bookingId: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  taxPercentage: number;
}

export const PaymentSuccessView: React.FC<PaymentSuccessViewProps> = ({
  t,
  booking,
  subtotal,
  taxAmount,
  totalAmount,
  taxPercentage,
}) => {
  const carName = `${booking.car.model.brand.name} ${booking.car.model.name}`;
  const reference = String(booking.id).slice(0, 8).toUpperCase();
  const formattedTaxPercentage = Number.isInteger(taxPercentage) ? String(taxPercentage) : taxPercentage.toFixed(2);
  const isConfirmed = booking.status === 'CONFIRMED';

  return (
    <PageShell maxWidth="md">
      <Stack spacing={3}>
        <Alert severity={isConfirmed ? 'success' : 'info'}>
          {isConfirmed
            ? 'Reservation confirmed. Next: staff will verify your documents before vehicle handover.'
            : 'Payment received — confirming your reservation with Stripe. This page updates automatically.'}
        </Alert>
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 2 }}>
          <Stack spacing={2} alignItems="center" textAlign="center">
            <Box sx={{ display: 'grid', placeItems: 'center', width: 48, height: 48, borderRadius: 1, bgcolor: 'success.light', color: 'success.dark' }}>
              <CheckRoundedIcon />
            </Box>
            <Box>
              <Typography variant="h2" component="h1">
                {t('payment.success.title')}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                {t('payment.success.subtitle')}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ mb: 2.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <ArticleOutlinedIcon color="primary" />
              <Typography variant="h5">{t('payment.success.receipt')}</Typography>
            </Stack>
            <Chip label={reference} size="small" variant="outlined" />
          </Stack>

          <Box sx={{ mb: 3 }}>
            <BookingVehicleCard
              imageUrl={booking.car.primaryImageUrl}
              title={carName}
              subtitle={`${t('payment.common.plate')}: ${booking.car.plateNumber}`}
              secondaryMeta={`${booking.numberOfDays} ${t('payment.common.days')}`}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <Stack spacing={1.5}>
            <SummaryRow label={t('payment.success.pickupDate')} value={formatBranchDateTime(booking.startDate)} />
            <SummaryRow label={t('payment.success.returnDate')} value={formatBranchDateTime(booking.endDate)} />
            <PriceBreakdown
              subtotalLabel={t('payment.common.subtotal')}
              subtotal={subtotal}
              taxLabel={`${t('payment.common.tax')} (${formattedTaxPercentage}%)`}
              taxAmount={taxAmount}
              totalLabel={t('payment.success.totalCharged')}
              totalAmount={totalAmount}
            />
          </Stack>
        </Paper>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button component={Link} href="/bookingRecords" variant="contained" fullWidth>
            {t('payment.success.goBookings')}
          </Button>
          <Button component={Link} href="/cars" variant="outlined" fullWidth>
            {t('payment.success.bookAnother')}
          </Button>
        </Stack>
      </Stack>
    </PageShell>
  );
};
