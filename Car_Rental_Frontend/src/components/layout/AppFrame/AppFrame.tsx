'use client';

import React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { ThemeProvider } from '@mui/material/styles';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { CustomerNavbar } from '@/components/layout/CustomerNavbar';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { BottomNav } from '@/components/layout/BottomNav/BottomNav';
import { useIsNativeApp } from '@/features/native/hooks/useIsNativeApp';
import { isAdminRole } from '@/lib/permissions';
import { customerTheme } from '@/lib/customerTheme';

export const AppFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isNativeApp = useIsNativeApp();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAdmin = isAdminRole(session?.user?.role);

  React.useEffect(() => {
    if (!isNativeApp || status === 'loading') return;

    if (status === 'unauthenticated') {
      router.replace('/login');
      return;
    }

    if (isAdmin) {
      router.replace('/admin/dashboard');
      return;
    }

    if (pathname === '/' || pathname === '/about' || pathname === '/waiting-for-approval') {
      router.replace('/cars');
    }
  }, [isNativeApp, isAdmin, pathname, router, status]);

  if (isNativeApp && status === 'loading') {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isNativeApp && (status === 'unauthenticated' || isAdmin)) {
    return null;
  }

  if (isNativeApp && status === 'authenticated' && (pathname === '/' || pathname === '/about' || pathname === '/waiting-for-approval')) {
    return null;
  }

  return (
    <ThemeProvider theme={customerTheme}><Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        bgcolor: 'background.default',
        pb: { xs: 'calc(68px + env(safe-area-inset-bottom))', md: 0 },
      }}
    >
      <CustomerNavbar />

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        {children}
      </Box>

      {!isNativeApp && <CustomerFooter />}

      <BottomNav />
    </Box></ThemeProvider>
  );
};
