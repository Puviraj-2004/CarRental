'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Box, Button, Card, CircularProgress, Container, Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import type { Car } from '../../cars/hooks/useCar';

interface HomeViewProps {
  t: (path: string) => string;
  featuredCars: Car[];
  loadingCars: boolean;
}

const formatPrice = (price: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);

export function HomeView({ t, featuredCars, loadingCars }: HomeViewProps) {
  return <Box sx={{ bgcolor: 'background.default' }}>
    <Box component="section" sx={{ bgcolor: '#14213D', color: 'white', overflow: 'hidden' }}>
      <Container maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 4, md: 7 }, alignItems: 'center', py: { xs: 6, sm: 8, md: 11 } }}>
        <Box>
          <Typography sx={{ color: '#99BFFF', fontWeight: 800, fontSize: 13, letterSpacing: '.12em', textTransform: 'uppercase', mb: 2 }}>{t('home.hero.eyebrow')}</Typography>
          <Typography component="h1" variant="h1" sx={{ color: 'white', maxWidth: 590 }}>{t('home.hero.title')}</Typography>
          <Typography sx={{ color: '#D2DCEE', fontSize: { xs: 17, md: 19 }, lineHeight: 1.65, maxWidth: 560, mt: 2.5 }}>{t('home.hero.subtitle')}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} sx={{ mt: 4 }}>
            <Button component={Link} href="/cars" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />} sx={{ px: 3, minHeight: 52 }}>{t('home.hero.primaryCta')}</Button>
            <Button component={Link} href="/about" variant="outlined" size="large" sx={{ px: 3, minHeight: 52, borderColor: '#8799B8', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,.08)' } }}>{t('navbar.about')}</Button>
          </Stack>
        </Box>
        <Box sx={{ position: 'relative', height: { xs: 280, sm: 400, md: 510 }, borderRadius: { xs: 3, md: 4 }, overflow: 'hidden', bgcolor: '#243552' }}>
          <Image src="/images/home/HeroSection.png" alt="Rental car ready for a journey" fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(20,33,61,.48), transparent 45%)' }} />
          <Typography sx={{ position: 'absolute', left: 22, bottom: 20, fontWeight: 700, fontSize: 14 }}>{t('home.hero.stats.verified.value')} {t('home.hero.stats.verified.label')}</Typography>
        </Box>
      </Container>
    </Box>

    <Container component="section" maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'end' }} gap={2} sx={{ mb: 3 }}>
        <Box><Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>{t('home.fleet.eyebrow')}</Typography><Typography variant="h2" sx={{ mt: 1 }}>{t('home.fleet.title')}</Typography></Box>
        <Button component={Link} href="/cars" endIcon={<ArrowForwardRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>{t('home.fleet.browseAll')}</Button>
      </Stack>
      {loadingCars ? <Box sx={{ py: 6, textAlign: 'center' }}><CircularProgress aria-label="Loading vehicles" /></Box> : featuredCars.length ?
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
          {featuredCars.map(car => <Card key={car.id} component={Link} href={`/viewDetails/${car.id}`} sx={{ display: 'block', color: 'text.primary', textDecoration: 'none', overflow: 'hidden', '&:hover': { borderColor: 'primary.main' } }}>
            <Box sx={{ height: 215, position: 'relative', bgcolor: '#EDF1F7' }}>{car.primaryImageUrl ? <Box component="img" src={car.primaryImageUrl} alt={`${car.model.brand.name} ${car.model.name}`} sx={{ height: '100%', width: '100%', objectFit: 'cover' }} /> : <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', color: 'text.secondary' }}>{t('navbar.cars')}</Box>}</Box>
            <Box sx={{ p: 2.5 }}><Typography sx={{ fontWeight: 800, fontSize: 20 }}>{car.model.brand.name} {car.model.name}</Typography><Typography color="text.secondary" sx={{ mt: .5 }}>{car.fuelType?.name || ''}</Typography><Stack direction="row" alignItems="end" justifyContent="space-between" sx={{ mt: 2.5 }}><Typography sx={{ color: 'primary.main', fontWeight: 850, fontSize: 22 }}>{formatPrice(Number(car.basePrice))}<Box component="span" sx={{ fontWeight: 500, fontSize: 13, color: 'text.secondary' }}> / {t('home.fleet.priceSuffix')}</Box></Typography><ArrowForwardRoundedIcon color="primary" /></Stack></Box>
          </Card>)}
        </Box> : <Card sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">{t('home.fleet.emptyState')}</Typography><Button component={Link} href="/cars" sx={{ mt: 1 }}>{t('home.fleet.browseAll')}</Button></Card>}
    </Container>

    <Box component="section" sx={{ bgcolor: 'white', py: { xs: 6, md: 9 } }}><Container maxWidth="lg">
      <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em' }}>{t('home.process.eyebrow')}</Typography>
      <Typography variant="h2" sx={{ mt: 1, mb: 4 }}>{t('home.process.title')}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
        {(['browse', 'verify', 'drive'] as const).map((step, index) => <Box key={step} sx={{ borderTop: '2px solid', borderColor: 'primary.main', pt: 2 }}><Typography sx={{ color: 'primary.main', fontWeight: 850, fontSize: 13 }}>0{index + 1}</Typography><Typography variant="h5" sx={{ fontWeight: 800, mt: 1, mb: 1 }}>{t(`home.process.${step}.title`)}</Typography><Typography color="text.secondary" sx={{ lineHeight: 1.65 }}>{t(`home.process.${step}.description`)}</Typography></Box>)}
      </Box>
    </Container></Box>
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}><Box sx={{ bgcolor: '#EAF1FF', borderRadius: 3, p: { xs: 3, md: 6 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 3 }}><Box><Typography variant="h2">{t('home.finalCta.title')}</Typography><Typography color="text.secondary" sx={{ mt: 1, maxWidth: 600 }}>{t('home.finalCta.subtitle')}</Typography></Box><Button component={Link} href="/cars" variant="contained" size="large" sx={{ flexShrink: 0 }}>{t('home.finalCta.cta')}</Button></Box></Container>
  </Box>;
}
