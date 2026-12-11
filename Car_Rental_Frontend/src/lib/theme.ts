'use client';

import { createTheme, responsiveFontSizes, Theme } from '@mui/material/styles';

export const appFontFamily = 'var(--font-sans), Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const designTokens = {
  fontFamily: appFontFamily,
  breakpoints: {
    mobile: 0,
    tablet: 600,
    desktop: 900,
  },
  touchTarget: 44,
  radius: {
  control: 12,
  card: 20,
  },
  color: {
  primary: '#087EAC',
  primaryLight: '#E0F4FC',
  primaryDark: '#075685',
  secondary: '#123F70',
  secondaryLight: '#346A98',
  secondaryDark: '#092C51',
  background: '#F3F8FC',
  paper: '#FFFFFF',
  textPrimary: '#132F49',
  textSecondary: '#526B80',
  divider: '#DCE8F1',
  },
};

const { radius, color } = designTokens;

export const getTheme = (_mode: 'light' | 'dark' = 'light'): Theme => {
  const theme = createTheme({
    palette: {
      mode: 'light',
      primary: {
        main: color.primary,
        light: color.primaryLight,
        dark: color.primaryDark,
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: color.secondary,
        light: color.secondaryLight,
        dark: color.secondaryDark,
        contrastText: '#FFFFFF',
      },
      background: {
        default: color.background,
        paper: color.paper,
      },
      text: {
        primary: color.textPrimary,
        secondary: color.textSecondary,
      },
      divider: color.divider,
      success: {
        main: '#16A34A',
        light: '#DCFCE7',
        dark: '#15803D',
      },
      warning: {
        main: '#D97706',
        light: '#FEF3C7',
        dark: '#B45309',
      },
      error: {
        main: '#DC2626',
        light: '#FEE2E2',
        dark: '#B91C1C',
      },
      info: {
        main: '#0284C7',
        light: '#E0F2FE',
        dark: '#0369A1',
      },
    },
    typography: {
      fontFamily: appFontFamily,
      h1: { fontWeight: 750, fontSize: '2.25rem', lineHeight: 1.15, letterSpacing: 0 },
      h2: { fontWeight: 750, fontSize: '1.875rem', lineHeight: 1.2, letterSpacing: 0 },
      h3: { fontWeight: 750, fontSize: '1.5rem', lineHeight: 1.25, letterSpacing: 0 },
      h4: { fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.3, letterSpacing: 0 },
      h5: { fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.35, letterSpacing: 0 },
      h6: { fontWeight: 700, fontSize: '1rem', lineHeight: 1.4, letterSpacing: 0 },
      subtitle1: { fontWeight: 650, lineHeight: 1.45, letterSpacing: 0 },
      subtitle2: { fontWeight: 650, lineHeight: 1.45, letterSpacing: 0 },
      body1: { lineHeight: 1.55, letterSpacing: 0 },
      body2: { lineHeight: 1.5, letterSpacing: 0 },
      button: { textTransform: 'none', fontWeight: 650, letterSpacing: 0 },
      overline: { fontWeight: 750, letterSpacing: 0.4, textTransform: 'uppercase' },
    },
    shape: {
      borderRadius: radius.control,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            backgroundColor: color.background,
          },
          body: {
            backgroundColor: color.background,
            color: color.textPrimary,
          },
          '*': {
            boxSizing: 'border-box',
          },
          'a, button, input, select, textarea': {
            WebkitTapHighlightColor: 'transparent',
          },
          ':focus-visible': {
            outline: `3px solid ${color.primary}`,
            outlineOffset: 3,
          },
          '::selection': { backgroundColor: '#C6EAF8', color: color.secondaryDark },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            boxShadow: 'none',
            borderBottom: `1px solid ${color.divider}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
          outlined: {
            borderColor: color.divider,
          },
          elevation1: {
            boxShadow: '0 4px 20px rgba(18, 63, 112, 0.05)',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${color.divider}`,
            borderRadius: radius.card,
            boxShadow: '0 4px 20px rgba(18, 63, 112, 0.05)',
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            minHeight: designTokens.touchTarget,
            borderRadius: radius.control,
            padding: '8px 14px',
            boxShadow: 'none',
          },
          sizeLarge: {
            minHeight: designTokens.touchTarget,
            padding: '10px 16px',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
          containedPrimary: {
            background: `linear-gradient(120deg, ${color.primaryDark}, ${color.primary})`,
            '&:hover': { background: color.primaryDark },
          },
          outlined: {
            borderColor: '#D1D5DB',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            minWidth: 44,
            minHeight: 44,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: 'small',
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            backgroundColor: color.paper,
            minHeight: 48,
          },
          input: { fontSize: '1rem' },
          notchedOutline: {
            borderColor: '#D1D5DB',
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: color.textSecondary,
          },
        },
      },
      MuiSelect: {
        defaultProps: {
          size: 'small',
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            fontWeight: 650,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: radius.card,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            backgroundColor: '#EDF5FA',
            color: color.secondaryLight,
            fontWeight: 750,
            borderBottom: `1px solid ${color.divider}`,
          },
          body: {
            borderBottom: '1px solid #EEF2F7',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            minHeight: 44,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: radius.card,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

  return responsiveFontSizes(theme, { factor: 2 });
};
