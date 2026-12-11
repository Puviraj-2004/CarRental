'use client';

import Link from 'next/link';
import { Box, Container, Stack, Typography } from '@mui/material';
import { useLanguage } from '@/lib/LanguageContext';

export function CustomerFooter() {
  const { t } = useLanguage();
  return <Box component="footer" sx={{ mt: 'auto', bgcolor: '#14213D', color: '#fff' }}>
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={4}>
        <Box><Typography sx={{ fontSize: 22, fontWeight: 850, letterSpacing: '-.04em' }}>{t('common.appName')}</Typography><Typography sx={{ color: '#BCC9DD', mt: 1, maxWidth: 330 }}>{t('home.hero.subtitle')}</Typography></Box>
        <Stack component="nav" aria-label="Footer navigation" direction="row" flexWrap="wrap" gap={2.5} sx={{ alignItems: 'flex-start' }}>
          {[[t('navbar.home'), '/'], [t('navbar.cars'), '/cars'], [t('navbar.about'), '/about'], [t('navbar.bookings'), '/bookingRecords']].map(([label, href]) => <Box key={href} component={Link} href={href} sx={{ color: '#EAF0FA', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}>{label}</Box>)}
        </Stack>
      </Stack>
      <Box sx={{ mt: 5, pt: 2, borderTop: '1px solid #34425E', color: '#BCC9DD', fontSize: 13 }}>© {new Date().getFullYear()} {t('common.appName')}</Box>
    </Container>
  </Box>;
}
