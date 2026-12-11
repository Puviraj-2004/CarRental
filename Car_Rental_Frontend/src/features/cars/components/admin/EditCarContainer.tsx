'use client';

import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { useAdminCars } from '../../hooks/useAdminCars';
import { EditCarView } from './EditCarView';
import { GET_CAR_QUERY } from '../../graphql/queries';
import { validDailyPrice, type VehicleFormErrors } from './vehicleFormErrors';
import { validateFileMime, validateFileExtension, validateFileSize } from '@/lib/fileValidation';
import type { GetCarData } from '../../hooks/useCarDetails';

import { gql } from '@apollo/client';
const GET_FUEL_TYPES_QUERY = gql`
  query GetFuelTypes {
    fuelTypes {
      id
      name
    }
  }
`;

export const EditCarContainer: React.FC<{ id: string }> = ({ id }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const { executeUpdate, executeDeleteImage, executeSetPrimary } = useAdminCars();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<VehicleFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [imageActionBusy, setImageActionBusy] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);

  const { data: carData, loading: loadingCar, error: errorCar, refetch: refetchCar } = useQuery<GetCarData, { id: string }>(
    GET_CAR_QUERY,
    { variables: { id } }
  );

  const { data: branchData } = useQuery<{ branches: Array<{ id: string; name: string }> }>(gql`query VehicleEditBranches { branches { id name } }`);
  const { data: fuelsData, loading: loadingFuels } = useQuery<{ fuelTypes: Array<{ id: string; name: string }> }>(GET_FUEL_TYPES_QUERY);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (saving) return;

    const formData = new FormData(e.currentTarget);
    const plateNumber = String(formData.get('plateNumber') ?? '').trim().toUpperCase();
    const fuelTypeId = (formData.get('fuelTypeId') as string) || null;
    const basePrice = Number(formData.get('basePrice') as string);

    const validation: VehicleFormErrors = {
      ...(!plateNumber ? { plateNumber: t('adminCars.common.required') } : {}),
      ...(!validDailyPrice(basePrice) ? { basePrice: 'Enter a price above zero with at most two decimal places.' } : {}),
    };
    setFieldErrors(validation);
    if (Object.keys(validation).length) {
      setError('Check the highlighted vehicle details before saving.');
      return;
    }

    if (photos.length > 12) { setError('Select no more than 12 photos.'); return; }
    for (const primaryImage of photos) {
      try {
        validateFileExtension(primaryImage.name, 'car_image');
        validateFileMime(primaryImage.type, 'car_image');
        validateFileSize(primaryImage.size, primaryImage.name, 'car_image');
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return;
      }
    }

    setSaving(true);
    try {
      await executeUpdate(id, {
        plateNumber,
        fuelTypeId,
        basePrice,
        photos,
      });

      showToast(t('adminCars.edit.success'), 'success');
      setSuccess(true);
      setPhotos([]);
      await refetchCar();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const isPreparing = loadingCar || loadingFuels;

  if (isPreparing) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (errorCar || !carData?.car) {
    return <Alert severity="error">{t('common.noData')}</Alert>;
  }

  return (
    <EditCarView
      t={t}
      car={carData.car}
      onSubmit={handleSubmit}
      error={error}
      fieldErrors={fieldErrors}
      onClearErrors={() => { setFieldErrors({}); setError(null); setSuccess(false); }}
      success={success}
      loading={saving || imageActionBusy}
      branchName={branchData?.branches.find(branch => branch.id === carData.car?.branchId)?.name ?? (carData.car.branchId ? `Branch #${carData.car.branchId.slice(0, 8)}` : 'Unassigned')}
      fuelTypes={fuelsData?.fuelTypes || []}
      photos={photos}
      setPhotos={setPhotos}
      onRemoveImage={async imageId => {
        setImageActionBusy(true);
        try { await executeDeleteImage(imageId); await refetchCar(); showToast('Photo removed.', 'success'); }
        catch (err) { setError(err instanceof Error ? err.message : t('common.error')); }
        finally { setImageActionBusy(false); }
      }}
      onSetCover={async imageId => {
        setImageActionBusy(true);
        try { await executeSetPrimary(id, imageId); await refetchCar(); showToast('Cover photo updated.', 'success'); }
        catch (err) { setError(err instanceof Error ? err.message : t('common.error')); }
        finally { setImageActionBusy(false); }
      }}
    />
  );
};
