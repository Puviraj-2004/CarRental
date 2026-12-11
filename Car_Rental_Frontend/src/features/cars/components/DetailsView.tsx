'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import LocalGasStationRoundedIcon from '@mui/icons-material/LocalGasStationRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import { FRANCE_TIMEZONE } from '@/lib/dateUtils';
import { formatMoney } from '@/lib/moneyUtils';
import { replaceToken } from '@/lib/textUtils';
import type { DetailedCar } from '../hooks/useCarDetails';

export interface DetailsBranch {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  timezone?: string;
  active?: boolean;
}

interface DetailsViewProps {
  t: (path: string) => string;
  car: DetailedCar | null;
  loadingCar: boolean;
  branch?: DetailsBranch | null;
  startDate?: string;
  endDate?: string;
  returnBranchId?: string;
  bookingDuration: number;
  totalPrice: number | null;
}

export const DetailsView: React.FC<DetailsViewProps> = ({
  t,
  car,
  loadingCar,
  branch,
  startDate = '',
  endDate = '',
  returnBranchId = '',
  bookingDuration,
  totalPrice,
}) => {
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const hasDates = Boolean(startDate && endDate && bookingDuration > 0);

  const imageList = useMemo(() => {
    if (!car) return [];

    const images = [
      car.primaryImageUrl
        ? {
            id: 'primary',
            url: car.primaryImageUrl,
            alt: t('cars.details.primaryImage'),
          }
        : null,
      ...(car.images || []).map((image) => ({
        id: image.id,
        url: image.url,
        alt: t('cars.details.galleryImage'),
      })),
    ].filter(Boolean) as { id: string; url: string; alt: string }[];

    const uniqueImages = new Map<string, { id: string; url: string; alt: string }>();
    images.forEach((image) => {
      if (image.url) uniqueImages.set(image.url, image);
    });

    return Array.from(uniqueImages.values());
  }, [car, t]);

  if (loadingCar || !car) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  const primaryImage = activeImage || car.primaryImageUrl || null;
  const carTitle = `${car.model.brand.name} ${car.model.name}`;

  const bookingParams = new URLSearchParams({ carId: car.id });
  if (hasDates) {
    bookingParams.set('startDate', startDate);
    bookingParams.set('endDate', endDate);
  }
  if (returnBranchId) bookingParams.set('returnBranchId', returnBranchId);
  const checkoutUrl = `/booking?${bookingParams.toString()}`;

  const backParams = new URLSearchParams();
  if (hasDates) {
    backParams.set('startDate', startDate);
    backParams.set('endDate', endDate);
  }
  if (returnBranchId) backParams.set('returnBranchId', returnBranchId);
  const backUrl = backParams.toString() ? `/cars?${backParams.toString()}` : '/cars';

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%', pb: { xs: 8, md: 10 } }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 2.5, md: 5 } }}>
        <Button
          component={Link}
          href={backUrl}
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ mb: 2, px: 0, fontWeight: 700 }}
        >
          Back to vehicles
        </Button>

        <Grid container spacing={{ xs: 2.5, md: 4 }} alignItems="flex-start">
          {/* LEFT: GALLERY & VEHICLE SPECIFICATIONS */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', bgcolor: 'background.paper' }}>
                <Box
                  sx={{
                    position: 'relative',
                    height: { xs: 250, sm: 380, md: 460 },
                    bgcolor: 'grey.100',
                    overflow: 'hidden',
                  }}
                >
                  {primaryImage ? (
                    <Box
                      component="img"
                      src={primaryImage}
                      alt={carTitle}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <Stack spacing={1.5} alignItems="center" justifyContent="center" sx={{ height: '100%', color: 'text.secondary' }}>
                      <DirectionsCarRoundedIcon sx={{ fontSize: 58 }} />
                      <Typography sx={{ fontWeight: 800 }}>{t('cars.details.noImage')}</Typography>
                    </Stack>
                  )}

                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, transparent 58%, rgba(2,6,23,0.4) 100%)',
                      pointerEvents: 'none',
                    }}
                  />

                  <Chip
                    icon={<VerifiedRoundedIcon />}
                    label={t('cars.details.verifiedVehicle')}
                    sx={{
                      position: 'absolute',
                      left: 16,
                      top: 16,
                      fontWeight: 800,
                      bgcolor: 'rgba(255,255,255,0.92)',
                      backdropFilter: 'blur(12px)',
                      '& .MuiChip-icon': { color: 'primary.main' },
                    }}
                  />
                </Box>

                {imageList.length > 1 && (
                  <Box sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 850, mb: 1.5 }}>
                      {t('cars.details.galleryTitle')}
                    </Typography>
                    <Grid container spacing={1.2}>
                      {imageList.map((image) => {
                        const selected = primaryImage === image.url;
                        return (
                          <Grid item xs={3} sm={2} key={image.id}>
                            <Box
                              component="button"
                              type="button"
                              onClick={() => setActiveImage(image.url)}
                              aria-label={image.alt}
                              sx={{
                                width: '100%',
                                aspectRatio: '1 / 1',
                                p: 0,
                                borderRadius: 2,
                                overflow: 'hidden',
                                border: '2px solid',
                                borderColor: selected ? 'primary.main' : 'transparent',
                                cursor: 'pointer',
                                bgcolor: 'grey.100',
                              }}
                            >
                              <Box
                                component="img"
                                src={image.url}
                                alt={image.alt}
                                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              />
                            </Box>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                )}
              </Paper>

              {/* Vehicle Specifications & Features */}
              <Paper variant="outlined" sx={{ borderRadius: 2.5, p: { xs: 2.5, md: 3 }, bgcolor: 'background.paper' }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 900 }}>
                  {carTitle}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  {car.model.brand.name} · {car.fuelType?.name || t('cars.catalog.notAvailable')}
                </Typography>

                <Divider sx={{ my: 2.5 }} />

                <Typography variant="subtitle1" sx={{ fontWeight: 850, mb: 2 }}>
                  Vehicle specifications
                </Typography>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Brand
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800, mt: 0.25 }}>
                      {car.model.brand.name}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Model
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800, mt: 0.25 }}>
                      {car.model.name}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Fuel type
                    </Typography>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
                      <LocalGasStationRoundedIcon fontSize="small" color="primary" />
                      <Typography variant="body1" sx={{ fontWeight: 800 }}>
                        {car.fuelType?.name || t('cars.catalog.notAvailable')}
                      </Typography>
                    </Stack>
                  </Box>

                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Registration
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800, mt: 0.25 }}>
                      {car.plateNumber}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Status
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800, mt: 0.25 }}>
                      {car.status}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                      Pickup branch
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800, mt: 0.25 }}>
                      {branch?.name || 'Main branch'}
                    </Typography>
                  </Box>
                </Box>

                {branch && (
                  <>
                    <Divider sx={{ my: 2.5 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 850, mb: 1.5 }}>
                      Assigned pickup location
                    </Typography>
                    <Stack spacing={1} sx={{ color: 'text.secondary' }}>
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <LocationOnOutlinedIcon fontSize="small" color="primary" sx={{ mt: 0.2 }} />
                        <Typography variant="body2">
                          <strong>{branch.name}</strong> — {branch.address}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <AccessTimeRoundedIcon fontSize="small" color="primary" />
                        <Typography variant="body2">
                          {branch.hours} ({branch.timezone || FRANCE_TIMEZONE})
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PhoneOutlinedIcon fontSize="small" color="primary" />
                        <Typography variant="body2">{branch.phone}</Typography>
                      </Stack>
                    </Stack>
                  </>
                )}

                <Divider sx={{ my: 2.5 }} />
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <BadgeOutlinedIcon color="primary" />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Required at booking
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      Valid driving licence and identity document verification, plus card payment at checkout. Exact pickup and return times are selected on the booking page.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Stack>
          </Grid>

          {/* RIGHT: PRICING & BOOKING CTA */}
          <Grid item xs={12} md={5}>
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                p: { xs: 2.5, md: 3 },
                bgcolor: 'background.paper',
                position: { md: 'sticky' },
                top: { md: 96 },
              }}
            >
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>
                    Pricing summary
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Choose your exact pickup & return times on the next step to get your final quote.
                  </Typography>
                </Box>

                <Divider />

                <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
                      {t('cars.details.dailyRentalRate')}
                    </Typography>
                    <Typography variant="h4" color="primary.main" sx={{ fontWeight: 950, lineHeight: 1.1 }}>
                      {formatMoney(Number(car.basePrice))}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('cars.details.pricePerDay')}
                    </Typography>
                  </Box>

                  {totalPrice != null && hasDates && (
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
                        {replaceToken(t('cars.details.totalEstimatedCost'), '{days}', String(bookingDuration))}
                      </Typography>
                      <Typography variant="h4" color="secondary.main" sx={{ fontWeight: 950, lineHeight: 1.1 }}>
                        {formatMoney(totalPrice)}
                      </Typography>
                    </Box>
                  )}
                </Stack>

                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  component={Link}
                  href={checkoutUrl}
                  startIcon={<PaymentsRoundedIcon />}
                  sx={{
                    minHeight: 48,
                    fontWeight: 850,
                    borderRadius: 2,
                    fontSize: '1rem',
                  }}
                >
                  Continue to booking
                </Button>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
