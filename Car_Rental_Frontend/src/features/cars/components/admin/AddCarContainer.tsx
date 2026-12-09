'use client';

import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { useAdminCars, VehiclePhotoUploadError } from '../../hooks/useAdminCars';
import { AddCarView } from './AddCarView';
import { validDailyPrice, type VehicleFormErrors } from './vehicleFormErrors';
import { GET_BRANDS_QUERY, GET_MODELS_QUERY } from '../../graphql/queries';
import { validateFileMime, validateFileExtension, validateFileSize } from '@/lib/fileValidation';

import { gql } from '@apollo/client';
const GET_FUEL_TYPES_QUERY = gql`
  query GetFuelTypes {
    fuelTypes {
      id
      name
    }
  }
`;
const GET_ASSIGNMENT = gql`query VehicleCreationBranches { me { id role branchId } branches { id name address active } }`;

export const AddCarContainer: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const { executeAdd } = useAdminCars();
  const { data: assignment, loading: loadingBranches, error: branchError } = useQuery(GET_ASSIGNMENT, { fetchPolicy: 'network-only' });
  const [branchId, setBranchId] = useState('');
  const branchLocked = assignment?.me?.role !== 'SUPER_ADMIN';
  const selectedBranchId = branchLocked ? (assignment?.me?.branchId ?? '') : branchId;
  const branches = (assignment?.branches ?? []).filter((branch: { active: boolean }) => branch.active);
  const canAssign = branches.some((branch: { id: string }) => branch.id === selectedBranchId);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<VehicleFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [createdCarId, setCreatedCarId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);

  const { data: brandsData, loading: loadingBrands } = useQuery<{ brands: Array<{ id: string; name: string }> }>(GET_BRANDS_QUERY);
  const { data: modelsData, loading: loadingModels } = useQuery<{ models: Array<{ id: string; name: string; brand: { id: string } }> }>(GET_MODELS_QUERY);
  const { data: fuelsData, loading: loadingFuels } = useQuery<{ fuelTypes: Array<{ id: string; name: string }> }>(GET_FUEL_TYPES_QUERY);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    if (saving || createdCarId) return;

    const formData = new FormData(form);
    const modelId = formData.get('modelId') as string;
    const plateNumber = String(formData.get('plateNumber') ?? '').trim().toUpperCase();
    const fuelTypeId = (formData.get('fuelTypeId') as string) || null;
    const basePrice = Number(formData.get('basePrice') as string);
    const status = formData.get('status') as 'AVAILABLE' | 'UNAVAILABLE';

    const validation: VehicleFormErrors = {
      ...(!canAssign ? { branch: t('adminCars.add.branchRequired') } : {}),
      ...(!modelId ? { modelId: t('adminCars.common.required') } : {}),
      ...(!plateNumber ? { plateNumber: t('adminCars.common.required') } : {}),
      ...(!validDailyPrice(basePrice) ? { basePrice: 'Enter a price above zero with at most two decimal places.' } : {}),
    };
    setFieldErrors(validation);
    if (Object.keys(validation).length) {
      setError('Check the highlighted vehicle details before saving.');
      return;
    }

    if (photos.length > 12) { setError('Select no more than 12 photos.'); return; }
    for (const primaryFile of photos) {
      try {
        validateFileExtension(primaryFile.name, 'car_image');
        validateFileMime(primaryFile.type, 'car_image');
        validateFileSize(primaryFile.size, primaryFile.name, 'car_image');
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return;
      }
    }

    setSaving(true);
    try {
      await executeAdd({
        branchId: selectedBranchId,
        modelId,
        plateNumber,
        fuelTypeId,
        basePrice,
        status,
        photos,
      });

      showToast(t('adminCars.add.success'), 'success');
      setPhotos([]);
      router.push('/admin/cars');
    } catch (err) {
      if (err instanceof VehiclePhotoUploadError) setCreatedCarId(err.carId);
      setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const isPreparing = loadingBrands || loadingModels || loadingFuels || loadingBranches;

  if (isPreparing) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <AddCarView
      t={t}
      onSubmit={handleSubmit}
      error={branchError ? t('adminCars.add.branchLoadError') : error}
      fieldErrors={fieldErrors}
      onClearErrors={() => { setFieldErrors({}); setError(null); }}
      createdCarId={createdCarId}
      branches={branches}
      branchId={selectedBranchId}
      onBranchChange={setBranchId}
      branchLocked={branchLocked}
      loading={saving}
      brands={brandsData?.brands || []}
      models={modelsData?.models || []}
      fuelTypes={fuelsData?.fuelTypes || []}
      photos={photos}
      setPhotos={setPhotos}
    />
  );
};
