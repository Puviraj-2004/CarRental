'use client';

import React from 'react';
import { gql, useQuery } from '@apollo/client';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/LanguageContext';
import { getDateRangeDurationDays } from '@/lib/dateUtils';
import { GET_CAR_QUERY } from '../graphql/queries';
import type { GetCarData } from '../hooks/useCarDetails';
import { DetailsView, type DetailsBranch } from './DetailsView';

const GET_DETAILS_BRANCHES_QUERY = gql`
  query DetailsBranches {
    branches {
      id
      name
      address
      phone
      hours
      timezone
      active
    }
  }
`;

export const DetailsContainer: React.FC<{ id: string }> = ({ id }) => {
  const { t } = useLanguage();
  const searchParams = useSearchParams();

  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const returnBranchId = searchParams.get('returnBranchId') || '';

  const hasDates = !!(startDate && endDate);

  const { data: carData, loading: loadingCar } = useQuery<GetCarData, { id: string }>(
    GET_CAR_QUERY,
    { variables: { id } }
  );

  const { data: branchData } = useQuery<{ branches: DetailsBranch[] }>(
    GET_DETAILS_BRANCHES_QUERY,
    { fetchPolicy: 'cache-first' }
  );

  const car = carData?.car || null;
  const branch = (branchData?.branches ?? []).find((b) => b.id === (car as any)?.branchId) || null;
  const bookingDuration = hasDates ? getDateRangeDurationDays(startDate, endDate) : 0;
  const totalPrice = car && hasDates && bookingDuration > 0 ? Number(car.basePrice) * bookingDuration : null;

  return (
    <DetailsView
      t={t}
      car={car}
      loadingCar={loadingCar}
      branch={branch}
      startDate={startDate}
      endDate={endDate}
      returnBranchId={returnBranchId}
      bookingDuration={bookingDuration}
      totalPrice={totalPrice}
    />
  );
};
