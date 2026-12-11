'use client';

import React from 'react';
import Box from '@mui/material/Box';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import Container from '@mui/material/Container';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLanguage } from '@/lib/LanguageContext';
import { formatMoney } from '@/lib/moneyUtils';

export const PageShell: React.FC<{
  maxWidth?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}> = ({ maxWidth = 'lg', children }) => (
  <Box sx={{ bgcolor: 'background.default', minHeight: '100%', pb: { xs: 8, md: 10 } }}>
    <Container maxWidth={maxWidth} sx={{ pt: { xs: 3, md: 5 } }}>
      {children}
    </Container>
  </Box>
);

export const SummaryRow: React.FC<{
  label: string;
  value: React.ReactNode;
  strong?: boolean;
}> = ({ label, value, strong = false }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
    <Typography
      variant="body2"
      sx={{ color: strong ? 'text.primary' : 'text.secondary', fontWeight: strong ? 750 : 600 }}
    >
      {label}
    </Typography>
    <Typography
      component="div"
      variant="body2"
      sx={{ textAlign: 'right', fontWeight: strong ? 850 : 700 }}
    >
      {value}
    </Typography>
  </Stack>
);

export const BookingStepBar: React.FC<{
  activeStep: 0 | 1 | 2 | 3 | 4;
  steps?: string[];
}> = ({ activeStep, steps }) => {
  const { t } = useLanguage();
  const resolvedSteps = steps ?? [
    t('flow.steps.trip'),
    t('flow.steps.drivers'),
    t('flow.steps.documents'),
    t('flow.steps.payment'),
  ];
  return (
  <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2.25 }, borderRadius: 2.5 }}>
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${resolvedSteps.length}, minmax(0, 1fr))` },
        gap: 1.5,
      }}
    >
      {resolvedSteps.map((label, index) => {
        const isDone = index < activeStep;
        const isActive = index === activeStep;
        return (
          <Stack
            key={label}
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: isActive ? 'action.hover' : 'transparent',
            }}
          >
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                fontSize: 12,
                fontWeight: 850,
                bgcolor: isDone ? 'success.main' : isActive ? 'primary.main' : 'grey.200',
                color: isDone || isActive ? 'common.white' : 'text.secondary',
              }}
            >
              {isDone ? <CheckRoundedIcon sx={{ fontSize: 15 }} /> : index + 1}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                noWrap
                sx={{
                  fontWeight: isActive ? 800 : 650,
                  color: isActive ? 'primary.main' : isDone ? 'text.primary' : 'text.secondary',
                }}
              >
                {label}
              </Typography>
            </Box>
          </Stack>
        );
      })}
    </Box>
  </Paper>
  );
};

export const BookingVehicleCard: React.FC<{
  imageUrl?: string | null;
  title: string;
  subtitle?: string;
  secondaryMeta?: string;
}> = ({ imageUrl, title, subtitle, secondaryMeta }) => (
  <Stack direction="row" spacing={2} alignItems="center">
    <Box
      sx={{
        width: 96,
        height: 68,
        borderRadius: 1.5,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'grey.100',
        flexShrink: 0,
      }}
    >
      {imageUrl ? (
        <Box
          component="img"
          src={imageUrl}
          alt={title}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <Box sx={{ display: 'grid', placeItems: 'center', height: '100%', color: 'text.secondary' }}>
          <DirectionsCarRoundedIcon />
        </Box>
      )}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="subtitle1" noWrap sx={{ fontWeight: 850 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" noWrap>
          {subtitle}
        </Typography>
      )}
      {secondaryMeta && (
        <Typography variant="caption" color="text.secondary">
          {secondaryMeta}
        </Typography>
      )}
    </Box>
  </Stack>
);

export const PriceBreakdown: React.FC<{
  subtotalLabel: string;
  subtotal: number;
  taxLabel: string;
  taxAmount: number;
  totalLabel: string;
  totalAmount: number;
}> = ({ subtotalLabel, subtotal, taxLabel, taxAmount, totalLabel, totalAmount }) => (
  <Stack spacing={1.25}>
    <SummaryRow label={subtotalLabel} value={formatMoney(subtotal)} />
    <SummaryRow label={taxLabel} value={formatMoney(taxAmount)} />
    <Divider />
    <SummaryRow label={totalLabel} value={formatMoney(totalAmount)} strong />
  </Stack>
);
