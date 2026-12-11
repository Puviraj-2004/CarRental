'use client';

import React, { useRef, useState } from 'react';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import {
  BookingStepBar,
  BookingVehicleCard,
  PriceBreakdown,
  SummaryRow,
} from '@/components/ui';
import { formatBranchDateTime, FRANCE_TIMEZONE } from '@/lib/dateUtils';
import { RefundPolicyDialog } from './RefundPolicyDialog';

interface BookingViewProps {
  t: (path: string) => string;
  car: any;
  startDate: string;
  endDate: string;
  pickupBranchName?: string;
  returnBranchName?: string;
  branchTimezone?: string;
  backHref?: string;
  quoteUnavailable?: boolean;
  tripSection?: React.ReactNode;
  bookingDuration: number;
  subtotal: number;
  taxAmount: number;
  estimatedTotal: number;
  taxPercentage: number;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  error: string | null;
  loading: boolean;
}

export const BookingView: React.FC<BookingViewProps> = ({
  t,
  car,
  startDate,
  endDate,
  pickupBranchName,
  returnBranchName,
  branchTimezone = FRANCE_TIMEZONE,
  backHref,
  quoteUnavailable = false,
  tripSection,
  bookingDuration,
  subtotal,
  taxAmount,
  estimatedTotal,
  taxPercentage,
  onSubmit,
  error,
  loading,
}) => {
  const formRef = useRef<HTMLFormElement | null>(null);
  const [policyDialogOpen, setPolicyDialogOpen] = useState(false);
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const carName = `${car.model?.brand?.name ?? ''} ${car.model?.name ?? ''}`.trim();
  const formattedTaxPercentage = Number.isInteger(taxPercentage) ? String(taxPercentage) : taxPercentage.toFixed(2);

  const requestBrowserValidation = () => {
    const form = formRef.current;
    if (!form) return;

    if (typeof form.reportValidity === 'function') {
      form.reportValidity();
      return;
    }

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  };

  const handleReserveClick = () => {
    const form = formRef.current;
    if (!form) return;

    const formData = new FormData(form);
    const nameInput = formData.get('guestName') as string;
    const phoneInput = formData.get('guestPhone') as string;

    if (!nameInput?.trim() || !phoneInput?.trim()) {
      requestBrowserValidation();
      return;
    }

    setPolicyDialogOpen(true);
  };

  const handlePolicyConfirm = () => {
    setPolicyDialogOpen(false);
    formRef.current?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
        <Stack spacing={3.5}>
          <Box>
            <Typography variant="h2" component="h1">
              {t('booking.checkout.title')}
            </Typography>
            <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary', maxWidth: 680 }}>
              {t('booking.checkout.subtitle')}
            </Typography>
          </Box>

          <BookingStepBar activeStep={0} />

          {error && <Alert severity="error">{error}</Alert>}

          <Box component="form" ref={formRef} onSubmit={onSubmit}>
            <Grid container spacing={3} alignItems="flex-start">
              <Grid item xs={12} md={7}>
                <Stack spacing={3}>
                  {tripSection}
                  <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}>
                  <Stack spacing={3}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 1, bgcolor: 'primary.light', color: 'primary.dark' }}>
                        <PersonOutlineRoundedIcon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography variant="h5">{t('booking.checkout.driverDetails')}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t('booking.checkout.driverSubtitle')}
                        </Typography>
                      </Box>
                    </Stack>

                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          name="guestName"
                          label={t('booking.checkout.fullName')}
                          placeholder={t('booking.checkout.fullNamePlaceholder')}
                          disabled={loading}
                          required
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          name="guestPhone"
                          label={t('booking.checkout.phone')}
                          placeholder={t('booking.checkout.phonePlaceholder')}
                          disabled={loading}
                          required
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          name="notes"
                          label={t('booking.checkout.notes')}
                          placeholder={t('booking.checkout.notesPlaceholder')}
                          disabled={loading}
                          multiline
                          minRows={4}
                          fullWidth
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                  </Paper>
                </Stack>
              </Grid>

              <Grid item xs={12} md={5}>
                <Card
                  variant="outlined"
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 2,
                    position: { md: 'sticky' },
                    top: { md: 96 },
                  }}
                >
                  <Stack spacing={2.5}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 1, bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
                        <DirectionsCarRoundedIcon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography variant="h5">{t('booking.checkout.summary')}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t('booking.checkout.summarySubtitle')}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <BookingVehicleCard
                        imageUrl={car.primaryImageUrl}
                        title={carName}
                        subtitle={car.fuelType?.name || t('booking.checkout.notSpecified')}
                      />
                      <Button component={Link} href="/cars" size="small" sx={{ flexShrink: 0, minHeight: 32 }}>
                        {t('flow.changeCar')}
                      </Button>
                    </Stack>

                    <Divider />

                    <Stack spacing={1.5}>
                      {pickupBranchName && <SummaryRow label={t('flow.pickupBranch')} value={pickupBranchName} />}
                      {returnBranchName && <SummaryRow label={t('flow.returnBranch')} value={returnBranchName} />}
                      <SummaryRow
                        label={t('booking.checkout.startDate')}
                        value={
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <CalendarMonthRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <span>{formatBranchDateTime(startDate, branchTimezone)}</span>
                          </Stack>
                        }
                      />
                      <SummaryRow label={t('booking.checkout.endDate')} value={formatBranchDateTime(endDate, branchTimezone)} />
                      <SummaryRow label={t('payment.common.tripDuration')} value={`${bookingDuration} ${t('payment.common.days')}`} />
                    </Stack>

                    <Divider />

                    <PriceBreakdown
                      subtotalLabel={t('payment.common.subtotal')}
                      subtotal={subtotal}
                      taxLabel={`${t('payment.common.tax')} (${formattedTaxPercentage}%)`}
                      taxAmount={taxAmount}
                      totalLabel={t('booking.checkout.estimatedTotal')}
                      totalAmount={estimatedTotal}
                    />

                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                      <Stack spacing={1.25}>
                        <Stack direction="row" spacing={1.25} alignItems="flex-start">
                          <ShieldOutlinedIcon color="primary" fontSize="small" />
                          <Typography variant="body2" color="text.secondary">
                            {t('booking.checkout.policyNotice')}
                          </Typography>
                        </Stack>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={policyAccepted}
                              onChange={(e) => setPolicyAccepted(e.target.checked)}
                              disabled={loading}
                            />
                          }
                          label={
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {t('flow.acceptPolicy')}
                            </Typography>
                          }
                        />
                      </Stack>
                    </Paper>

                    <Stack spacing={1.25}>
                      <Button
                        type="button"
                        onClick={handleReserveClick}
                        variant="contained"
                        size="large"
                        fullWidth
                        disabled={loading || quoteUnavailable || !policyAccepted}
                        startIcon={!loading && <DescriptionOutlinedIcon />}
                      >
                        {loading ? (
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <CircularProgress size={18} color="inherit" />
                            <span>{t('booking.checkout.initializing')}</span>
                          </Stack>
                        ) : (
                          t('booking.checkout.reserve')
                        )}
                      </Button>

                      <Button
                        component={Link}
                        href={backHref || `/viewDetails/${car.id}`}
                        variant="outlined"
                        fullWidth
                        disabled={loading}
                        startIcon={<ArrowBackRoundedIcon />}
                      >
                        {t('booking.checkout.backToDetails')}
                      </Button>
                    </Stack>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Stack>

        <RefundPolicyDialog
          open={policyDialogOpen}
          onConfirm={handlePolicyConfirm}
          onCancel={() => setPolicyDialogOpen(false)}
          estimatedTotal={estimatedTotal}
          bookingDuration={bookingDuration}
        />
      </Container>
    </Box>
  );
};
