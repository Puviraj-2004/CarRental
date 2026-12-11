'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { FRANCE_TIMEZONE, getLocalDateInputValue, getNextDateInputValue } from '@/lib/dateUtils';
import type { Car } from '../../cars/hooks/useCar';

export interface HomeBranch {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  timezone?: string;
  active?: boolean;
}

export interface HomeSearchInput {
  branchId: string;
  returnBranchId: string;
  startDate: string;
  endDate: string;
}

interface HomeViewProps {
  t: (path: string) => string;
  featuredCars: Car[];
  loadingCars: boolean;
  branches: HomeBranch[];
  loadingBranches: boolean;
  onSearch: (input: HomeSearchInput) => string | null;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);

const FAQ_ITEMS = [
  {
    q: 'What documents are required to complete a booking?',
    a: 'You will enter driver details and upload a valid driving licence and identity document after creating your reservation. Staff review and verify documents before vehicle handover.',
  },
  {
    q: 'What timezone are pickup and return times in?',
    a: 'All pickup and return times use the branch local time in France (Europe/Paris, CET/CEST), including automatic daylight saving adjustments.',
  },
  {
    q: 'Can I return the car to a different branch?',
    a: 'Cross-branch returns are available on enabled routes. Select your return branch at checkout to see any applicable drop-off fee included in your live quote.',
  },
  {
    q: 'How do payment, cancellation, and extensions work?',
    a: 'Online rentals are paid by card through Stripe checkout after driver and document steps. You can review status, cancel, or request an extension from My Bookings.',
  },
];

export function HomeView({
  t,
  featuredCars,
  loadingCars,
  branches,
  loadingBranches,
  onSearch,
}: HomeViewProps) {
  const todayStr = getLocalDateInputValue();
  const [branchId, setBranchId] = useState('');
  const [returnBranchId, setReturnBranchId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const activeTimezone = branches.find((b) => b.id === branchId)?.timezone || FRANCE_TIMEZONE;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSearch({ branchId, returnBranchId, startDate, endDate });
    setSearchError(err);
  };

  return (
    <Box sx={{ bgcolor: 'background.default', overflowX: 'clip' }}>
      {/* Hero + Integrated Search Entry */}
      <Box
        component="section"
        sx={{
          position: 'relative',
          bgcolor: '#14213D',
          color: 'white',
          overflow: 'hidden',
          minHeight: { xs: 520, sm: 580, md: 660 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          pt: { xs: 6, sm: 8, md: 10 },
          pb: { xs: 4, md: 6 },
        }}
      >
        <Image
          src="/images/home/hero-full.webp"
          alt="Rental car ready for a journey"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center' }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: {
              xs: 'linear-gradient(180deg, rgba(16,26,48,0.82) 0%, rgba(16,26,48,0.64) 50%, rgba(16,26,48,0.90) 100%)',
              md: 'linear-gradient(90deg, rgba(16,26,48,0.88) 0%, rgba(16,26,48,0.62) 52%, rgba(16,26,48,0.34) 100%), linear-gradient(180deg, transparent 55%, rgba(16,26,48,0.88) 100%)',
            },
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pb: { xs: 4, md: 6 } }}>
          <Box sx={{ maxWidth: 620 }}>
            <Typography
              sx={{
                color: '#99BFFF',
                fontWeight: 800,
                fontSize: 13,
                letterSpacing: '.12em',
                textTransform: 'uppercase',
                mb: 2,
              }}
            >
              {t('home.hero.eyebrow')}
            </Typography>
            <Typography component="h1" variant="h1" sx={{ color: 'white', maxWidth: 590 }}>
              {t('common.appName')}
            </Typography>
            <Typography sx={{ color: '#E2EAF6', fontSize: { xs: 16, md: 18 }, lineHeight: 1.65, maxWidth: 540, mt: 2.5 }}>
              {t('home.hero.subtitle')}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} sx={{ mt: 3.5 }}>
              <Button
                component={Link}
                href="/cars"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{ px: 3, minHeight: 48 }}
              >
                {t('home.hero.primaryCta')}
              </Button>
              <Button
                component={Link}
                href="/about"
                variant="outlined"
                size="large"
                sx={{
                  px: 3,
                  minHeight: 48,
                  borderColor: 'rgba(255,255,255,0.55)',
                  color: 'white',
                  bgcolor: 'rgba(16,26,48,0.28)',
                  '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.12)' },
                }}
              >
                {t('navbar.about')}
              </Button>
            </Stack>
          </Box>
        </Container>

        {/* Minimalist Search Bar */}
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Paper
            component="form"
            onSubmit={handleSubmit}
            sx={{
              p: { xs: 2, sm: 2.25, lg: 1.5 },
              borderRadius: 2,
              bgcolor: 'background.paper',
              color: 'text.primary',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.22)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: '1.15fr 1.15fr 1fr 1fr auto',
                },
                gap: { xs: 1.5, lg: 1 },
                alignItems: 'center',
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label={t('flow.pickupLocation')}
                value={branchId}
                onChange={(e) => {
                  setBranchId(e.target.value);
                  setSearchError(null);
                }}
                InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">{t('flow.allPickupLocations')}</MenuItem>
                {branches.map((branch) => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label={t('flow.dropoffLocation')}
                value={returnBranchId}
                onChange={(e) => {
                  setReturnBranchId(e.target.value);
                  setSearchError(null);
                }}
                InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">{t('flow.sameAsPickup')}</MenuItem>
                {branches.map((branch) => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                type="date"
                label={t('flow.pickupDate')}
                value={startDate}
                inputProps={{ min: todayStr }}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => {
                  const val = e.target.value;
                  setStartDate(val);
                  if (endDate && val && endDate <= val) setEndDate('');
                  setSearchError(null);
                }}
              />

              <TextField
                fullWidth
                size="small"
                type="date"
                label={t('flow.returnDate')}
                value={endDate}
                inputProps={{ min: startDate ? getNextDateInputValue(startDate) : todayStr }}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setSearchError(null);
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<SearchRoundedIcon />}
                sx={{
                  minHeight: 44,
                  px: 3,
                  whiteSpace: 'nowrap',
                  gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' },
                }}
              >
                {t('flow.findCars')}
              </Button>
            </Box>

            {searchError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {searchError}
              </Alert>
            )}
          </Paper>
        </Container>
      </Box>

      {/* Featured Fleet */}
      <Container component="section" maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'end' }} gap={2} sx={{ mb: 3 }}>
          <Box>
            <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>
              {t('home.fleet.eyebrow')}
            </Typography>
            <Typography variant="h2" sx={{ mt: 1 }}>
              {t('home.fleet.title')}
            </Typography>
          </Box>
          <Button component={Link} href="/cars" endIcon={<ArrowForwardRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
            {t('home.fleet.browseAll')}
          </Button>
        </Stack>

        {loadingCars ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <CircularProgress aria-label="Loading vehicles" />
          </Box>
        ) : featuredCars.length ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
            {featuredCars.map((car) => {
              const detailsParams = new URLSearchParams();
              if (returnBranchId) detailsParams.set('returnBranchId', returnBranchId);
              if (startDate && endDate) {
                detailsParams.set('startDate', startDate);
                detailsParams.set('endDate', endDate);
              }
              const detailsQuery = detailsParams.toString();
              const detailsHref = detailsQuery ? `/viewDetails/${car.id}?${detailsQuery}` : `/viewDetails/${car.id}`;

              return (
                <Card
                  key={car.id}
                  component={Link}
                  href={detailsHref}
                  variant="outlined"
                  sx={{
                    display: 'block',
                    color: 'text.primary',
                    textDecoration: 'none',
                    overflow: 'hidden',
                    borderRadius: 2.5,
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  <Box sx={{ height: 215, position: 'relative', bgcolor: '#EDF1F7' }}>
                    {car.primaryImageUrl ? (
                      <Box
                        component="img"
                        src={car.primaryImageUrl}
                        alt={`${car.model.brand.name} ${car.model.name}`}
                        sx={{ height: '100%', width: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', color: 'text.secondary' }}>
                        {t('navbar.cars')}
                      </Box>
                    )}
                  </Box>
                  <Box sx={{ p: 2.5 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: 20 }}>
                      {car.model.brand.name} {car.model.name}
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                      {car.fuelType?.name || ''}
                    </Typography>
                    <Stack direction="row" alignItems="end" justifyContent="space-between" sx={{ mt: 2.5 }}>
                      <Typography sx={{ color: 'primary.main', fontWeight: 850, fontSize: 22 }}>
                        {formatPrice(Number(car.basePrice))}
                        <Box component="span" sx={{ fontWeight: 500, fontSize: 13, color: 'text.secondary' }}>
                          {' '}
                          / {t('home.fleet.priceSuffix')}
                        </Box>
                      </Typography>
                      <ArrowForwardRoundedIcon color="primary" />
                    </Stack>
                  </Box>
                </Card>
              );
            })}
          </Box>
        ) : (
          <Card sx={{ p: 4, textAlign: 'center' }} variant="outlined">
            <Typography color="text.secondary">{t('home.fleet.emptyState')}</Typography>
            <Button component={Link} href="/cars" sx={{ mt: 1 }}>
              {t('home.fleet.browseAll')}
            </Button>
          </Card>
        )}
      </Container>

      {/* Active Branches in France */}
      {(loadingBranches || branches.length > 0) && (
        <Box component="section" sx={{ bgcolor: 'white', py: { xs: 6, md: 8 }, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Container maxWidth="lg">
            <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>
              Pickup & Return Locations
            </Typography>
            <Typography variant="h2" sx={{ mt: 1, mb: 3.5 }}>
              Our branches in France
            </Typography>

            {loadingBranches ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <CircularProgress size={28} aria-label="Loading branches" />
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
                {branches.map((branch) => (
                  <Card key={branch.id} variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} sx={{ mb: 1.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          {branch.name}
                        </Typography>
                        <Chip size="small" label={branch.timezone || FRANCE_TIMEZONE} variant="outlined" />
                      </Stack>
                      <Stack spacing={1} sx={{ color: 'text.secondary', fontSize: 14 }}>
                        <Stack direction="row" spacing={1} alignItems="flex-start">
                          <LocationOnOutlinedIcon sx={{ fontSize: 18, mt: 0.2, flexShrink: 0 }} />
                          <Typography variant="body2" color="text.secondary">
                            {branch.address}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <AccessTimeRoundedIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                          <Typography variant="body2" color="text.secondary">
                            {branch.hours}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PhoneOutlinedIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                          <Typography variant="body2" color="text.secondary">
                            {branch.phone}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>

                    <Button
                      component={Link}
                      href={`/cars?branchId=${encodeURIComponent(branch.id)}`}
                      endIcon={<ArrowForwardRoundedIcon />}
                      sx={{ mt: 2.5, alignSelf: 'flex-start', px: 0 }}
                    >
                      View branch vehicles
                    </Button>
                  </Card>
                ))}
              </Box>
            )}
          </Container>
        </Box>
      )}

      {/* Booking Steps */}
      <Box component="section" sx={{ py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>
            {t('home.process.eyebrow')}
          </Typography>
          <Typography variant="h2" sx={{ mt: 1, mb: 4 }}>
            {t('home.process.title')}
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 4 }}>
            {(['browse', 'verify', 'drive'] as const).map((step, index) => (
              <Box key={step} sx={{ borderTop: '2px solid', borderColor: 'primary.main', pt: 2.5 }}>
                <Typography sx={{ color: 'primary.main', fontWeight: 850, fontSize: 13 }}>0{index + 1}</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, mt: 1, mb: 1 }}>
                  {t(`home.process.${step}.title`)}
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  {t(`home.process.${step}.description`)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Practical FAQs */}
      <Box component="section" sx={{ bgcolor: 'white', py: { xs: 6, md: 8 }, borderTop: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>
            Good to know
          </Typography>
          <Typography variant="h2" sx={{ mt: 1, mb: 3 }}>
            Frequently asked questions
          </Typography>

          <Stack spacing={1.5}>
            {FAQ_ITEMS.map((item) => (
              <Accordion key={item.q} variant="outlined" disableGutters sx={{ borderRadius: '10px !important', '&:before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <Typography sx={{ fontWeight: 750 }}>{item.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                    {item.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* Final CTA */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Box
          sx={{
            bgcolor: '#EAF1FF',
            borderRadius: 3,
            p: { xs: 3, md: 6 },
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { md: 'center' },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="h2">{t('home.finalCta.title')}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 600 }}>
              {t('home.finalCta.subtitle')}
            </Typography>
          </Box>
          <Button component={Link} href="/cars" variant="contained" size="large" sx={{ flexShrink: 0 }}>
            {t('home.finalCta.cta')}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
