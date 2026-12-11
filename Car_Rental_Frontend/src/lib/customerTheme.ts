'use client';

import { createTheme } from '@mui/material/styles';
import { getTheme } from './theme';

const ink = '#0F172A';
const accent = '#1D4ED8';
const accentDark = '#1E40AF';
const displayFont = 'var(--font-display), var(--font-sans), system-ui, sans-serif';
const sansFont = 'var(--font-sans), system-ui, -apple-system, sans-serif';

export const customerTheme = createTheme(getTheme(), {
  palette: {
    primary: { main: accent, dark: accentDark, light: '#EFF6FF', contrastText: '#FFFFFF' },
    secondary: { main: ink, contrastText: '#FFFFFF' },
    background: { default: '#F8FAFC', paper: '#FFFFFF' },
    text: { primary: ink, secondary: '#64748B' },
    divider: '#E2E8F0',
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: sansFont,
    h1: { fontFamily: displayFont, fontSize: 'clamp(2.25rem, 5.2vw, 4rem)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.035em' },
    h2: { fontFamily: displayFont, fontSize: 'clamp(1.65rem, 3.4vw, 2.5rem)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em' },
    h3: { fontFamily: displayFont, fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)', fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '-0.01em' },
    button: { textTransform: 'none', fontWeight: 650, letterSpacing: '-0.01em' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 10,
          fontWeight: 650,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
        containedPrimary: {
          background: accent,
          '&:hover': { background: accentDark },
        },
        outlined: {
          borderColor: '#CBD5E1',
          '&:hover': { borderColor: ink, backgroundColor: 'rgba(15, 23, 42, 0.03)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #E2E8F0',
          borderRadius: 14,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: '#E2E8F0', boxShadow: 'none' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: '#CBD5E1' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#94A3B8' },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 650 },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined' } },
  },
});
