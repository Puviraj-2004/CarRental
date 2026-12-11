'use client';

import React from 'react';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import {
  BookingStepBar,
  BookingVehicleCard,
  PageShell,
  PriceBreakdown,
  SummaryRow,
} from '@/components/ui';

interface PaymentViewProps {
  t: (path: string) => string;
  booking: any;
  bookingId: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  taxPercentage: number;
  onPay: () => void;
  error: string | null;
  loading: boolean;
}

export const PaymentView: React.FC<PaymentViewProps> = ({
  t,
  booking,
  subtotal,
  taxAmount,
  totalAmount,
  taxPercentage,
  onPay,
  error,
  loading,
}) => {
  const carName = `${booking.car.model.brand.name} ${booking.car.model.name}`;
  const reference = String(booking.id).slice(0, 8).toUpperCase();
  const formattedTaxPercentage = Number.isInteger(taxPercentage) ? String(taxPercentage) : taxPercentage.toFixed(2);

  return (
    <PageShell maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h2" component="h1">
            {t('payment.checkout.title')}
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary', maxWidth: 620 }}>
            {t('payment.checkout.subtitle')}
          </Typography>
        </Box>

        <BookingStepBar activeStep={3} />

        {error && <Alert severity="error">{error}</Alert>}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 380px' }, gap: 3 }}>
          <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              {t('payment.checkout.summary')}
            </Typography>

            <Box sx={{ mb: 3 }}>
              <BookingVehicleCard
                imageUrl={booking.car.primaryImageUrl}
                title={carName}
                subtitle={`${t('payment.common.plate')}: ${booking.car.plateNumber}`}
                secondaryMeta={`${t('payment.common.bookingReference')}: ${reference}`}
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1.5}>
              <SummaryRow label={t('payment.common.tripDuration')} value={`${booking.numberOfDays} ${t('payment.common.days')}`} />
              <PriceBreakdown
                subtotalLabel={t('payment.common.subtotal')}
                subtotal={subtotal}
                taxLabel={`${t('payment.common.tax')} (${formattedTaxPercentage}%)`}
                taxAmount={taxAmount}
                totalLabel={t('payment.common.total')}
                totalAmount={totalAmount}
              />
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2, height: 'fit-content' }}>
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 1, bgcolor: 'primary.light', color: 'primary.dark' }}>
                  <LockOutlinedIcon fontSize="small" />
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t('payment.checkout.secureNotice')}
                </Typography>
              </Stack>

              <Button
                variant="contained"
                size="large"
                onClick={onPay}
                disabled={loading}
                fullWidth
                startIcon={!loading && <CreditCardRoundedIcon />}
              >
                {loading ? (
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CircularProgress size={18} color="inherit" />
                    <span>{t('payment.checkout.redirecting')}</span>
                  </Stack>
                ) : (
                  t('payment.checkout.payNow')
                )}
              </Button>

              <Button
                component={Link}
                href="/bookingRecords"
                variant="outlined"
                disabled={loading}
                fullWidth
                startIcon={<ArrowBackRoundedIcon />}
              >
                {t('payment.checkout.payLater')}
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </PageShell>
  );
};
