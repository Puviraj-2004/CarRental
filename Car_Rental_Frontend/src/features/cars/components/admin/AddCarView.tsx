'use client';

import { useState } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { VehicleImagesField } from './VehicleImagesField';
import type { VehicleFormErrors } from './vehicleFormErrors';

interface AddCarViewProps {
  branches: Array<{ id: string; name: string; address: string }>;
  branchId: string;
  onBranchChange: (id: string) => void;
  branchLocked: boolean;
  t: (path: string) => string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  error: string | null;
  fieldErrors: VehicleFormErrors;
  onClearErrors: () => void;
  createdCarId: string | null;
  loading: boolean;
  brands: Array<{ id: string; name: string }>;
  models: Array<{ id: string; name: string; brand: { id: string } }>;
  fuelTypes: Array<{ id: string; name: string }>;
  photos: File[];
  setPhotos: (files: File[]) => void;
}

export function AddCarView({ t, branches, branchId, onBranchChange, branchLocked, onSubmit, error, fieldErrors, onClearErrors, createdCarId, loading, brands, models, fuelTypes, photos, setPhotos }: AddCarViewProps) {
  const [brandId, setBrandId] = useState('');
  const [modelId, setModelId] = useState('');
  const selectedBranch = branches.find(branch => branch.id === branchId);

  return <Box sx={{ maxWidth: 960, mx: 'auto', py: { xs: 1, md: 3 } }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1} sx={{ mb: 3 }}>
      <Box><Typography variant="h4" sx={{ fontWeight: 800, mb: .5 }}>{t('adminCars.add.title')}</Typography><Typography color="text.secondary">Enter vehicle details and photos in one form.</Typography></Box>
      <Button component={Link} href="/admin/cars" variant="outlined" sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>Back to vehicles</Button>
    </Stack>

    {error && <Alert severity={createdCarId ? 'warning' : 'error'} sx={{ mb: 2 }} role="alert">{error}{createdCarId && <Button component={Link} href={`/admin/cars/${createdCarId}`} size="small" sx={{ ml: 1 }}>Open created vehicle</Button>}</Alert>}
    <Box component="form" noValidate onSubmit={onSubmit} onChange={onClearErrors}>
      <Stack spacing={2.5}>
        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: .5 }}>1. Vehicle location</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t(branchLocked ? 'adminCars.add.branchLocked' : 'adminCars.add.branchHelp')}</Typography>
          <TextField select fullWidth label={t('adminCars.add.branch')} value={branchId} disabled={loading || branchLocked || !branches.length || !!createdCarId} onChange={event => onBranchChange(event.target.value)} error={!!fieldErrors.branch} helperText={fieldErrors.branch || selectedBranch?.address || 'Choose an active branch.'} required>
            <MenuItem value="">Select a branch</MenuItem>
            {branches.map(branch => <MenuItem key={branch.id} value={branch.id}>{branch.name}</MenuItem>)}
          </TextField>
          {!branches.length && <Alert severity="warning" sx={{ mt: 2 }}>{t('adminCars.add.branchUnavailable')}</Alert>}
        </Card>

        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: .5 }}>2. Vehicle details</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Identify the vehicle and set its daily rental price.</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <TextField select label="Brand" value={brandId} onChange={event => { setBrandId(event.target.value); setModelId(''); }} disabled={loading || !!createdCarId} required>
              <MenuItem value="">Select a brand</MenuItem>{brands.map(brand => <MenuItem key={brand.id} value={brand.id}>{brand.name}</MenuItem>)}
            </TextField>
            <TextField select label="Model" name="modelId" value={modelId} onChange={event => setModelId(event.target.value)} disabled={!brandId || loading || !!createdCarId} error={!!fieldErrors.modelId} helperText={fieldErrors.modelId || (!brandId ? 'Choose a brand first.' : '')} required>
              <MenuItem value="">Select a model</MenuItem>{models.filter(model => model.brand.id === brandId).map(model => <MenuItem key={model.id} value={model.id}>{model.name}</MenuItem>)}
            </TextField>
            <TextField label={t('adminCars.add.plateNumber')} name="plateNumber" placeholder="AA-123-AA" disabled={loading || !!createdCarId} error={!!fieldErrors.plateNumber} helperText={fieldErrors.plateNumber || 'Use the plate shown on the vehicle.'} required inputProps={{ maxLength: 32 }} />
            <TextField select label={t('adminCars.add.fuelType')} name="fuelTypeId" defaultValue="" disabled={loading || !!createdCarId}>
              <MenuItem value="">Not specified</MenuItem>{fuelTypes.map(fuel => <MenuItem key={fuel.id} value={fuel.id}>{fuel.name}</MenuItem>)}
            </TextField>
            <TextField label={t('adminCars.add.basePrice')} name="basePrice" type="number" placeholder="49.99" disabled={loading || !!createdCarId} error={!!fieldErrors.basePrice} helperText={fieldErrors.basePrice || 'Price per day in EUR.'} required inputProps={{ step: '0.01', min: '0.01' }} />
            <TextField select label={t('adminCars.add.status')} name="status" defaultValue="AVAILABLE" disabled={loading || !!createdCarId} helperText="Use unavailable when the car must not appear for booking.">
              <MenuItem value="AVAILABLE">Available</MenuItem><MenuItem value="UNAVAILABLE">Unavailable</MenuItem>
            </TextField>
          </Box>
        </Card>

        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}><Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>3. Vehicle photos</Typography><VehicleImagesField files={photos} onChange={setPhotos} disabled={loading || !!createdCarId} /></Card>

        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="flex-end" gap={1.5}>
          <Button component={Link} href="/admin/cars" variant="outlined" disabled={loading}>Cancel</Button>
          <Button type="submit" variant="contained" size="large" disabled={loading || !!createdCarId} sx={{ minWidth: 180 }}>{loading ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />Saving vehicle and photos…</> : t('adminCars.add.submit')}</Button>
        </Stack>
      </Stack>
    </Box>
  </Box>;
}
