'use client';

import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { useAdminCars } from '../../hooks/useAdminCars';
import { AddCarView } from './AddCarView';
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
  const { executeAdd, loadingAdd } = useAdminCars();
  const { data: assignment, loading: loadingBranches, error: branchError } = useQuery(GET_ASSIGNMENT, { fetchPolicy: 'network-only' });
  const [branchId, setBranchId] = useState('');
  const branchLocked = assignment?.me?.role !== 'SUPER_ADMIN';
  const selectedBranchId = branchLocked ? (assignment?.me?.branchId ?? '') : branchId;
  const branches = assignment?.branches ?? [];
  const canAssign = branches.some((branch: { id: string }) => branch.id === selectedBranchId);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);

  const { data: brandsData, loading: loadingBrands } = useQuery<{ brands: Array<{ id: string; name: string }> }>(GET_BRANDS_QUERY);
  const { data: modelsData, loading: loadingModels } = useQuery<{ models: Array<{ id: string; name: string; brand: { id: string } }> }>(GET_MODELS_QUERY);
  const { data: fuelsData, loading: loadingFuels } = useQuery<{ fuelTypes: Array<{ id: string; name: string }> }>(GET_FUEL_TYPES_QUERY);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    setSuccess(false);
    if (!canAssign) { setError(t('adminCars.add.branchRequired')); return; }

    const formData = new FormData(form);
    const modelId = formData.get('modelId') as string;
    const plateNumber = formData.get('plateNumber') as string;
    const fuelTypeId = (formData.get('fuelTypeId') as string) || null;
    const basePrice = Number(formData.get('basePrice') as string);
    const status = formData.get('status') as 'AVAILABLE' | 'UNAVAILABLE';

    if (isNaN(basePrice) || basePrice <= 0) {
      setError(t('adminCars.common.invalidPrice'));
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
      setSuccess(true);
      setPhotos([]);
      form.reset();
      router.push('/admin/cars');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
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
      branches={branches}
      branchId={selectedBranchId}
      onBranchChange={setBranchId}
      branchLocked={branchLocked}
      canAssign={canAssign}
      success={success}
      loading={loadingAdd}
      brands={brandsData?.brands || []}
      models={modelsData?.models || []}
      fuelTypes={fuelsData?.fuelTypes || []}
      photos={photos}
      setPhotos={setPhotos}
    />
  );
};
