'use client';

import React, { useEffect, useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import { useLanguage } from '@/lib/LanguageContext';
import { useCars } from '../../hooks/useCar';
import { useAdminCars } from '../../hooks/useAdminCars';
import { AdminCarsView } from './AdminCarsView';

export interface AdminCarFilters { branchId?: string; status?: string; search?: string }

export const AdminCarsContainer: React.FC<{ initialFilters?: AdminCarFilters }> = ({ initialFilters = {} }) => {
  const [branchId, setBranchId] = useState(initialFilters.branchId ?? '');
  const [status, setStatus] = useState(initialFilters.status ?? '');
  const [search, setSearch] = useState(initialFilters.search ?? '');
  const [page, setPage] = useState(1);
  const filterQuery = new URLSearchParams(Object.entries({ branchId, status, search }).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();
  useEffect(() => {
    window.history.replaceState(null, '', `/admin/cars${filterQuery ? `?${filterQuery}` : ''}`);
  }, [filterQuery]);
  const { data: branchData } = useQuery<{ branches: Array<{ id: string; name: string }> }>(gql`query AdminCarBranches { branches { id name } }`);
  const { t } = useLanguage();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { cars, pageInfo, loading, error, refetch } = useCars({
    pagination: { page, pageSize: 20 },
    filter: { branchId: branchId || undefined, status: (status || undefined) as 'AVAILABLE' | undefined, search: search || undefined },
  });
  const { executeDelete } = useAdminCars();

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await executeDelete(id);
      if (res.data?.deleteCar) {
        await refetch();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminCarsView
      t={t}
      cars={cars}
      weeklyHref={`/admin/cars/weekly${filterQuery ? `?${filterQuery}` : ''}`}
      branches={branchData?.branches ?? []}
      branchId={branchId}
      status={status}
      search={search}
      page={page}
      totalPages={pageInfo?.totalPages ?? 1}
      onBranchChange={value => { setBranchId(value); setPage(1); }}
      onStatusChange={value => { setStatus(value); setPage(1); }}
      onSearchChange={value => { setSearch(value); setPage(1); }}
      onPageChange={setPage}
      loading={loading}
      error={error ? t('common.error') : null}
      onDelete={handleDelete}
      deletingId={deletingId}
    />
  );
};
