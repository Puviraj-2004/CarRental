'use client';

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
import type { DetailedCar } from '../../hooks/useCarDetails';

interface EditCarViewProps {
  t: (path: string) => string;
  car: DetailedCar;
  branchName: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  error: string | null;
  fieldErrors: VehicleFormErrors;
  onClearErrors: () => void;
  success: boolean;
  loading: boolean;
  fuelTypes: Array<{ id: string; name: string }>;
  photos: File[];
  setPhotos: (files: File[]) => void;
  onRemoveImage: (id: string) => void | Promise<void>;
  onSetCover: (id: string) => void | Promise<void>;
}

export function EditCarView({ t, car, branchName, onSubmit, error, fieldErrors, onClearErrors, success, loading, fuelTypes, photos, setPhotos, onRemoveImage, onSetCover }: EditCarViewProps) {
  return <Box sx={{ maxWidth: 960, mx: 'auto', py: { xs: 1, md: 3 } }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1} sx={{ mb: 3 }}>
      <Box><Typography variant="h4" sx={{ fontWeight: 800, mb: .5 }}>{t('adminCars.edit.title')}</Typography><Typography color="text.secondary">{car.model.brand.name} {car.model.name} · {car.plateNumber}</Typography></Box>
      <Button component={Link} href="/admin/cars" variant="outlined" sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>Back to vehicles</Button>
    </Stack>
    {error && <Alert severity="error" sx={{ mb: 2 }} role="alert">{error}</Alert>}
    {success && <Alert severity="success" sx={{ mb: 2 }} role="status">Vehicle details and photos saved.</Alert>}

    <Box component="form" noValidate onSubmit={onSubmit} onChange={onClearErrors}>
      <Stack spacing={2.5}>
        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: .5 }}>Vehicle identity and location</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Brand and model are fixed for this vehicle. Branch assignments and transfers are managed on the Branches page. Rental and maintenance workflows update the fleet status.</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5, mb: 2 }}>
            <Box><Typography variant="body2" color="text.secondary">Brand and model</Typography><Typography sx={{ fontWeight: 750 }}>{car.model.brand.name} {car.model.name}</Typography></Box>
            <Box><Typography variant="body2" color="text.secondary">Assigned branch</Typography><Typography sx={{ fontWeight: 750 }}>{branchName}</Typography></Box>
            <Box><Typography variant="body2" color="text.secondary">Fleet status</Typography><Typography sx={{ fontWeight: 750 }}>{car.status}</Typography></Box>
          </Box>
          <Stack direction="row" flexWrap="wrap" gap={1}><Button component={Link} href="/admin/branches" variant="outlined" size="small">Manage branch</Button><Button component={Link} href={`/admin/cars/${car.id}/operations`} variant="outlined" size="small">Maintenance and inspections</Button></Stack>
        </Card>

        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: .5 }}>Editable details</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Update the registration and daily price, then save below.</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <TextField label={t('adminCars.add.plateNumber')} name="plateNumber" defaultValue={car.plateNumber} disabled={loading} error={!!fieldErrors.plateNumber} helperText={fieldErrors.plateNumber || 'Use the plate shown on the vehicle.'} required inputProps={{ maxLength: 32 }} />
            <TextField select label={t('adminCars.add.fuelType')} name="fuelTypeId" defaultValue={car.fuelType?.id || ''} disabled={loading}>
              <MenuItem value="">Not specified</MenuItem>{fuelTypes.map(fuel => <MenuItem key={fuel.id} value={fuel.id}>{fuel.name}</MenuItem>)}
            </TextField>
            <TextField label={t('adminCars.add.basePrice')} name="basePrice" type="number" defaultValue={car.basePrice} disabled={loading} error={!!fieldErrors.basePrice} helperText={fieldErrors.basePrice || 'Price per day in EUR.'} required inputProps={{ step: '0.01', min: '0.01' }} />
          </Box>
        </Card>

        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}><Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Vehicle photos</Typography><VehicleImagesField files={photos} onChange={setPhotos} existing={car.images} coverUrl={car.primaryImageUrl} onRemoveExisting={onRemoveImage} onSetCover={onSetCover} disabled={loading} /></Card>

        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="flex-end" gap={1.5}>
          <Button component={Link} href="/admin/cars" variant="outlined" disabled={loading}>Back to list</Button>
          <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ minWidth: 170 }}>{loading ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />Saving details and photos…</> : t('adminCars.edit.submit')}</Button>
        </Stack>
      </Stack>
    </Box>
  </Box>;
}
