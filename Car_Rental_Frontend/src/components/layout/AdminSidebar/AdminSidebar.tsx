'use client';

import React from 'react';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useLanguage } from '@/lib/LanguageContext';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { LogoutConfirmDialog } from '../LogoutConfirmDialog';

interface AdminMenuItem { labelKey: string; path: string; superAdminOnly?: boolean; }
interface AdminMenuGroup { heading: string; items: AdminMenuItem[]; }

export const adminMenuItems: AdminMenuGroup[] = [
  { heading: 'overview', items: [{ labelKey: 'dashboard', path: '/admin/dashboard' }] },
  { heading: 'bookings', items: [
    { labelKey: 'onlineBookings', path: '/admin/bookings/online' },
    { labelKey: 'onsiteRentals', path: '/admin/bookings/onsite' },
    { labelKey: 'courtesyBookings', path: '/admin/bookings/courtesy' },
  ] },
  { heading: 'fleet', items: [{ labelKey: 'vehicles', path: '/admin/cars' }] },
  { heading: 'attributes', items: [
    { labelKey: 'brands', path: '/admin/setups/brands' },
    { labelKey: 'models', path: '/admin/setups/models' },
    { labelKey: 'fuelTypes', path: '/admin/setups/fuel-types' },
  ] },
  { heading: 'people', items: [{ labelKey: 'users', path: '/admin/users' }] },
  { heading: 'branches', items: [{ labelKey: 'branches', path: '/admin/branches' }] },
  { heading: 'finance', items: [
    { labelKey: 'paymentMethods', path: '/admin/setups/payment-methods' },
    { labelKey: 'reports', path: '/admin/reports' },
  ] },
  { heading: 'policies', items: [
    { labelKey: 'bookingRules', path: '/admin/policies/booking', superAdminOnly: true },
    { labelKey: 'driverEligibility', path: '/admin/policies/drivers', superAdminOnly: true },
    { labelKey: 'documentPolicies', path: '/admin/policies/documents', superAdminOnly: true },
    { labelKey: 'privacySettings', path: '/admin/policies/privacy', superAdminOnly: true },
  ] },
  { heading: 'account', items: [{ labelKey: 'account', path: '/admin/account' }] },
];

export const AdminNavigation: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const pathname = usePathname();
  const { data: session } = useSession();
  return (
    <Box component="nav" aria-label={t('admin.shell.menu')}>
      {adminMenuItems.map((group) => {
        const items = group.items.filter(item => !item.superAdminOnly || session?.user?.role === 'SUPER_ADMIN');
        if (!items.length) return null;
        return <Box component="section" key={group.heading} aria-labelledby={`nav-${group.heading}`} sx={{ mb: 2 }}>
          <Typography id={`nav-${group.heading}`} component="h2" sx={{
            px: 1.5, mb: .75, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: 'text.secondary',
          }}>{t(`admin.sections.${group.heading}`)}</Typography>
          <List disablePadding sx={{ display: 'grid', gap: .25 }}>
            {items.map(item => {
              const active = pathname === item.path || pathname.startsWith(item.path + '/');
              return <ListItemButton key={item.path} component={Link} href={item.path}
                aria-current={active ? 'page' : undefined} onClick={onNavigate}
                sx={{ minHeight: 44, px: 1.5, borderRadius: '10px',
                  borderLeft: '3px solid', borderColor: active ? 'primary.main' : 'transparent',
                  bgcolor: active ? 'primary.light' : 'transparent',
                  color: active ? 'primary.dark' : 'text.primary',
                  '&:hover': { bgcolor: 'primary.light' },
                }}>
                <ListItemText primary={t(`admin.menu.${item.labelKey}`)}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 750 : 500, lineHeight: 1.4 }} />
              </ListItemButton>;
            })}
          </List>
        </Box>;
      })}
    </Box>
  );
};

export const AdminSidebar: React.FC<{ collapsed: boolean; onToggle: () => void }> = ({ collapsed, onToggle }) => {
  const { t } = useLanguage();
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const handleLogout = async () => {
    setLoggingOut(true);
    try { await signOut({ callbackUrl: '/' }); }
    finally { setLoggingOut(false); }
  };
  return <>
    <Box component="aside" sx={{
      width: collapsed ? 64 : 248, height: '100dvh', position: 'fixed', top: 0, left: 0,
      background: 'linear-gradient(180deg, #E6F3FA 0%, #FFFFFF 45%)',
      borderRight: '1px solid', borderColor: 'divider', display: { xs: 'none', lg: 'flex' },
      flexDirection: 'column', zIndex: 1200, overflow: 'hidden', transition: 'width 0.2s ease',
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 1.25, minHeight: 80, borderBottom: '1px solid', borderColor: 'divider' }}>
        {!collapsed && <Box sx={{ pl: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.dark' }}>{t('common.appName')}</Typography>
          <Typography variant="caption" color="text.secondary">{t('admin.shell.workspace')}</Typography>
        </Box>}
        <IconButton aria-label={t(collapsed ? 'admin.shell.openSidebar' : 'admin.shell.closeSidebar')}
          title={t(collapsed ? 'admin.shell.openSidebar' : 'admin.shell.closeSidebar')}
          aria-expanded={!collapsed} aria-controls="desktop-admin-navigation" onClick={onToggle}>
          {collapsed ? <MenuRoundedIcon /> : <ChevronLeftRoundedIcon />}
        </IconButton>
      </Stack>
      <Box id="desktop-admin-navigation" hidden={collapsed} sx={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', px: 1.25, py: 1.5 }}>
        <AdminNavigation />
      </Box>
      {!collapsed && <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Stack alignItems="center" sx={{ mb: 1 }}><LanguageSwitcher /></Stack>
        <Button fullWidth color="error" onClick={() => setLogoutDialogOpen(true)}>{t('navbar.logout')}</Button>
      </Box>}
    </Box>
    <LogoutConfirmDialog open={logoutDialogOpen} loading={loggingOut} onClose={() => setLogoutDialogOpen(false)} onConfirm={() => { void handleLogout(); }} />
  </>;
};
