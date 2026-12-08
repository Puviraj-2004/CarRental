'use client';

import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { useAdminCars } from '../../hooks/useAdminCars';
import { EditCarView } from './EditCarView';
import { GET_CAR_QUERY, GET_BRANDS_QUERY, GET_MODELS_QUERY } from '../../graphql/queries';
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
  const router = useRouter();
  
  const { executeUpdate, executeDeleteImage, executeSetPrimary, loadingUpdate } = useAdminCars();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);

  const { data: carData, loading: loadingCar, error: errorCar, refetch: refetchCar } = useQuery<GetCarData, { id: string }>(
    GET_CAR_QUERY,
    { variables: { id } }
  );

  const { data: brandsData, loading: loadingBrands } = useQuery<{ brands: Array<{ id: string; name: string }> }>(GET_BRANDS_QUERY);
  const { data: modelsData, loading: loadingModels } = useQuery<{ models: Array<{ id: string; name: string; brand: { id: string } }> }>(GET_MODELS_QUERY);
  const { data: fuelsData, loading: loadingFuels } = useQuery<{ fuelTypes: Array<{ id: string; name: string }> }>(GET_FUEL_TYPES_QUERY);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    const plateNumber = formData.get('plateNumber') as string;
    const fuelTypeId = (formData.get('fuelTypeId') as string) || null;
    const basePrice = Number(formData.get('basePrice') as string);

    if (isNaN(basePrice) || basePrice <= 0) {
      setError(t('adminCars.common.invalidPrice'));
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

    try {
      await executeUpdate(id, {
        plateNumber,
        fuelTypeId,
        basePrice,
        photos,
      });

      showToast(t('adminCars.edit.success'), 'success');
      setSuccess(true);
      router.push('/admin/cars');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    }
  };

  const isPreparing = loadingCar || loadingBrands || loadingModels || loadingFuels;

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
      success={success}
      loading={loadingUpdate}
      brands={brandsData?.brands || []}
      models={modelsData?.models || []}
      fuelTypes={fuelsData?.fuelTypes || []}
      photos={photos}
      setPhotos={setPhotos}
      onRemoveImage={async imageId => {
        if (!window.confirm('Remove this vehicle photo?')) return;
        try { await executeDeleteImage(imageId); await refetchCar(); }
        catch (err) { setError(err instanceof Error ? err.message : t('common.error')); }
      }}
      onSetCover={async imageId => {
        try { await executeSetPrimary(id, imageId); await refetchCar(); }
        catch (err) { setError(err instanceof Error ? err.message : t('common.error')); }
      }}
    />
  );
};
