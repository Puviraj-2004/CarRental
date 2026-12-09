'use client';

import { createTheme } from '@mui/material/styles';
import { getTheme } from './theme';

const ink = '#14213D';
const blue = '#1959C7';

export const customerTheme = createTheme(getTheme(), {
  palette: {
    primary: { main: blue, dark: '#1145A1', light: '#E9F1FF', contrastText: '#FFFFFF' },
    secondary: { main: ink, contrastText: '#FFFFFF' },
    background: { default: '#F7F9FC', paper: '#FFFFFF' },
    text: { primary: ink, secondary: '#58677E' },
    divider: '#E2E8F1',
  },
  shape: { borderRadius: 14 },
  typography: {
    h1: { fontSize: 'clamp(2.5rem, 6vw, 4.75rem)', fontWeight: 800, lineHeight: 1.06, letterSpacing: '-0.045em' },
    h2: { fontSize: 'clamp(1.9rem, 4vw, 3rem)', fontWeight: 800, lineHeight: 1.14, letterSpacing: '-0.035em' },
    h3: { fontSize: 'clamp(1.55rem, 3vw, 2.25rem)', fontWeight: 750, letterSpacing: '-0.025em' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { minHeight: 44, fontWeight: 700, boxShadow: 'none', '&:hover': { boxShadow: 'none' } }, containedPrimary: { background: blue, boxShadow: 'none', '&:hover': { background: '#1145A1' } } } },
    MuiCard: { styleOverrides: { root: { border: '1px solid #E2E8F1', borderRadius: 14, boxShadow: '0 10px 32px rgba(20,33,61,0.045)' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' }, outlined: { borderColor: '#E2E8F1' } } },
    MuiTextField: { defaultProps: { variant: 'outlined' } },
  },
});
