'use client';

import React, { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import IconButton from '@mui/material/IconButton';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import Link from 'next/link';
import { VehicleImagesField } from './VehicleImagesField';

interface AddCarViewProps {
  branches: Array<{ id: string; name: string; address: string }>;
  branchId: string;
  onBranchChange: (id: string) => void;
  branchLocked: boolean;
  canAssign: boolean;
  t: (path: string) => string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  error: string | null;
  success: boolean;
  loading: boolean;
  brands: Array<{ id: string; name: string }>;
  models: Array<{ id: string; name: string; brand: { id: string } }>;
  fuelTypes: Array<{ id: string; name: string }>;
  photos: File[];
  setPhotos: (files: File[]) => void;
}

export const AddCarView: React.FC<AddCarViewProps> = ({
  t,
  branches, branchId, onBranchChange, branchLocked, canAssign,
  onSubmit,
  error,
  success,
  loading,
  brands,
  models,
  fuelTypes,
  photos,
  setPhotos,
}) => {
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [selectedModelId, setSelectedModelId] = useState('');
  const filteredModels = models.filter((m) => m.brand.id === selectedBrandId);

  return (
    <Container maxWidth="md" disableGutters sx={{ py: { xs: 1, md: 3 } }}>
      <Card variant="outlined" sx={{ p: { xs: 2, md: 4 }, borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.5px' }}>
          {t('adminCars.add.title')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
          {t('adminCars.add.subtitle')}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 3, borderRadius: '8px' }}>{t('adminCars.add.success')}</Alert>}

        <Box component="form" onSubmit={onSubmit}>
          <Box sx={{ p: { xs: 2, sm: 3 }, mb: 3, bgcolor: 'primary.light', borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>{t('adminCars.add.branchTitle')}</Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>{t(branchLocked ? 'adminCars.add.branchLocked' : 'adminCars.add.branchHelp')}</Typography>
            <TextField select fullWidth required label={t('adminCars.add.branch')} value={branchId}
              disabled={loading || branchLocked || !branches.length} onChange={event => onBranchChange(event.target.value)}>
              {branches.map(branch => <MenuItem key={branch.id} value={branch.id}>{branch.name}</MenuItem>)}
            </TextField>
            {branches.find(branch => branch.id === branchId)?.address && <Typography variant="body2" sx={{ mt: 1 }}>{branches.find(branch => branch.id === branchId)?.address}</Typography>}
            {(!branches.length || (branchLocked && !canAssign)) && <Alert severity="warning" sx={{ mt: 2 }}>{t('adminCars.add.branchUnavailable')}</Alert>}
          </Box>
          <Grid container spacing={3}>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('cars.catalog.filters.brand')}
                </FormLabel>
                <TextField
                  select
                  required
                  value={selectedBrandId}
                  disabled={loading}
                  onChange={(e) => { setSelectedBrandId(e.target.value); setSelectedModelId(''); }}
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                >
                  <MenuItem value="">{t('cars.catalog.filters.allBrands')}</MenuItem>
                  {brands.map((b) => (
                    <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>
                  ))}
                </TextField>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('cars.catalog.filters.model')}
                </FormLabel>
                <TextField
                  select
                  name="modelId"
                  required
                  disabled={!selectedBrandId || loading}
                  value={selectedModelId}
                  onChange={event => setSelectedModelId(event.target.value)}
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                >
                  <MenuItem value="">{t('cars.catalog.filters.allModels')}</MenuItem>
                  {filteredModels.map((m) => (
                    <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>
                  ))}
                </TextField>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('adminCars.add.plateNumber')}
                </FormLabel>
                <TextField
                  name="plateNumber"
                  required
                  disabled={loading}
                  placeholder="AA-123-AA"
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                />
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('adminCars.add.fuelType')}
                </FormLabel>
                <TextField
                  select
                  name="fuelTypeId"
                  disabled={loading}
                  defaultValue=""
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                >
                  <MenuItem value="">{t('cars.catalog.filters.allFuels')}</MenuItem>
                  {fuelTypes.map((f) => (
                    <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>
                  ))}
                </TextField>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('adminCars.add.basePrice')}
                </FormLabel>
                <TextField
                  name="basePrice"
                  required
                  type="number"
                  disabled={loading}
                  inputProps={{ step: '0.01', min: '0.01' }}
                  placeholder="49.99"
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                />
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary', fontSize: '14px' }}>
                  {t('adminCars.add.status')}
                </FormLabel>
                <TextField
                  select
                  name="status"
                  disabled={loading}
                  defaultValue="AVAILABLE"
                  variant="outlined"
                  InputProps={{ sx: { borderRadius: '8px' } }}
                >
                  <MenuItem value="AVAILABLE">AVAILABLE</MenuItem>
                  <MenuItem value="UNAVAILABLE">UNAVAILABLE</MenuItem>
                </TextField>
              </FormControl>
            </Grid>

            <Grid item xs={12}><VehicleImagesField files={photos} onChange={setPhotos} disabled={loading} /></Grid>

            <Grid item xs={12} sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <Button
                  component={Link}
                  href="/admin/cars"
                  variant="outlined"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{ py: 1.5, borderRadius: '8px', fontWeight: 700, textTransform: 'none' }}
                >
                  {t('adminCars.common.cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading || !canAssign}
                  sx={{ py: 1.5, borderRadius: '8px', fontWeight: 700, textTransform: 'none' }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} color="inherit" />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Uploading to Cloud...</Typography>
                    </Box>
                  ) : (
                    t('adminCars.add.submit')
                  )}
                </Button>
              </Box>
            </Grid>

          </Grid>
        </Box>
      </Card>
    </Container>
  );
};
