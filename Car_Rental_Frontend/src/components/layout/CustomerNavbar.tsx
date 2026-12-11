'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { AppBar, Box, Button, Container, Drawer, IconButton, Stack, Typography } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useLanguage } from '@/lib/LanguageContext';
import { useIsNativeApp } from '@/features/native/hooks/useIsNativeApp';
import { LanguageSwitcher } from './LanguageSwitcher';
import { isAdminRole } from '@/lib/permissions';

export function CustomerNavbar() {
  const { t } = useLanguage();
  const isNativeApp = useIsNativeApp();
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const signedIn = status === 'authenticated';
  const appName = t('common.appName');
  const appInitial = (appName || 'S').trim().charAt(0).toUpperCase();
  const links = [
    ...(!isNativeApp ? [{ href: '/', label: t('navbar.home') }] : []),
    { href: '/cars', label: t('navbar.cars') },
    ...(signedIn ? [{ href: '/bookingRecords', label: t('navbar.bookings') }, { href: '/profile', label: t('navbar.profile') }] : []),
    ...(!isNativeApp ? [{ href: '/about', label: t('navbar.about') }] : []),
  ];
  const logout = async () => {
    setLoggingOut(true);
    await signOut({ callbackUrl: '/' });
    setLoggingOut(false);
  };
  const navigation = (mobile = false) => links.map(({ href, label }) => {
    const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
    return <Button key={href} component={Link} href={href} onClick={() => setOpen(false)}
      aria-current={active ? 'page' : undefined}
      sx={{ justifyContent: mobile ? 'flex-start' : 'center', px: mobile ? 2 : 1.5, minHeight: mobile ? 52 : 44,
        color: active ? 'primary.main' : 'text.primary', fontWeight: active ? 800 : 600,
        bgcolor: active ? 'primary.light' : 'transparent' }}>{label}</Button>;
  });

  return <>
    <AppBar position="sticky" elevation={0} sx={{ pt: 'env(safe-area-inset-top)', bgcolor: 'rgba(255,255,255,.96)', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider', backdropFilter: 'blur(16px)' }}>
      <Container maxWidth="lg" sx={{ minHeight: { xs: 64, md: 76 }, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Stack component={Link} href={isNativeApp ? '/cars' : '/'} direction="row" spacing={1.25} alignItems="center" sx={{ color: 'text.primary', textDecoration: 'none', mr: 'auto' }}>
          <Box aria-hidden sx={{ width: 36, height: 36, borderRadius: 1.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: 'white', fontWeight: 900, fontSize: 20 }}>{appInitial}</Box>
          <Typography sx={{ fontWeight: 850, fontSize: 20, letterSpacing: '-.04em' }}>{appName}</Typography>
        </Stack>
        <Stack component="nav" aria-label="Main navigation" direction="row" spacing={.25} sx={{ display: { xs: 'none', md: 'flex' } }}>{navigation()}</Stack>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}><LanguageSwitcher /></Box>
        {isAdminRole(session?.user?.role) && <Button component={Link} href="/admin/dashboard" size="small" sx={{ display: { xs: 'none', md: 'inline-flex' } }}>{t('navbar.admin')}</Button>}
        {!signedIn && <Button component={Link} href="/login" variant="contained" endIcon={<ArrowForwardRoundedIcon />} sx={{ display: { xs: 'none', md: 'inline-flex' } }}>{t('navbar.login')}</Button>}
        <IconButton onClick={() => setOpen(true)} aria-label={t('navbar.openMenu')} sx={{ display: { md: 'none' }, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}><MenuRoundedIcon /></IconButton>
      </Container>
    </AppBar>
    <Drawer anchor="right" open={open} onClose={() => setOpen(false)} sx={{ '& .MuiDrawer-paper': { width: 'min(340px, 88vw)', p: 2, pt: 'calc(16px + env(safe-area-inset-top))', pb: 'calc(16px + env(safe-area-inset-bottom))' } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}><Typography sx={{ fontWeight: 800, fontSize: 18 }}>{t('common.appName')}</Typography><IconButton onClick={() => setOpen(false)} aria-label={t('navbar.closeMenu')}><CloseRoundedIcon /></IconButton></Stack>
      <Stack component="nav" aria-label="Mobile navigation" spacing={.5}>{navigation(true)}</Stack>
      <Box sx={{ mt: 'auto', pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <LanguageSwitcher />
        {isAdminRole(session?.user?.role) && <Button fullWidth component={Link} href="/admin/dashboard" onClick={() => setOpen(false)} sx={{ mt: 1 }}>{t('navbar.admin')}</Button>}
        {signedIn ? <Button fullWidth onClick={logout} disabled={loggingOut} sx={{ mt: 1 }}>{t('navbar.logout')}</Button> : <Button fullWidth variant="contained" component={Link} href="/login" onClick={() => setOpen(false)} sx={{ mt: 1 }}>{t('navbar.login')}</Button>}
      </Box>
    </Drawer>
  </>;
}
