'use client';

import React from 'react';
import { gql, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { branchLocalToUtcIso, DEFAULT_BOOKING_TIME, FRANCE_TIMEZONE, getLocalDateInputValue, normalizeTimeInput } from '@/lib/dateUtils';
import { HomeView, type HomeBranch, type HomeSearchInput } from './HomeView';
import { GET_CARS_QUERY } from '../../cars/graphql/queries';
import type { PaginatedCarsData, UseCarsVariables } from '../../cars/hooks/useCar';

const GET_HOME_BRANCHES_QUERY = gql`
  query HomeBranches {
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

export const HomeContainer: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();

  const { data, loading } = useQuery<PaginatedCarsData, UseCarsVariables>(
    GET_CARS_QUERY,
    {
      variables: {
        pagination: { page: 1, pageSize: 3 },
        filter: { status: 'AVAILABLE' },
      },
    }
  );

  const { data: branchesData, loading: loadingBranches } = useQuery<{ branches: HomeBranch[] }>(
    GET_HOME_BRANCHES_QUERY,
    { fetchPolicy: 'cache-first' }
  );

  const branches = (branchesData?.branches ?? []).filter((b) => b.active !== false);

  const handleSearch = (input: HomeSearchInput): string | null => {
    const todayStr = getLocalDateInputValue();

    if ((input.startDate && !input.endDate) || (!input.startDate && input.endDate)) {
      return 'Please select both pickup and return dates, or leave both empty to browse all cars.';
    }

    if (input.startDate && input.endDate) {
      if (input.startDate < todayStr) {
        return 'Pickup date cannot be in the past.';
      }
      const selectedBranch = branches.find((b) => b.id === input.branchId);
      const tz = selectedBranch?.timezone || FRANCE_TIMEZONE;
      const startIso = branchLocalToUtcIso(input.startDate, DEFAULT_BOOKING_TIME, tz);
      const endIso = branchLocalToUtcIso(input.endDate, DEFAULT_BOOKING_TIME, tz);
      if (!startIso || !endIso || new Date(endIso).getTime() <= new Date(startIso).getTime()) {
        return 'Return date must be after pickup date.';
      }
    }

    const params = new URLSearchParams();
    if (input.branchId) params.set('branchId', input.branchId);
    if (input.returnBranchId) params.set('returnBranchId', input.returnBranchId);
    if (input.startDate && input.endDate) {
      params.set('startDate', input.startDate);
      params.set('endDate', input.endDate);
    }

    const query = params.toString();
    showToast('Searching available vehicles...', 'info');
    router.push(query ? `/cars?${query}` : '/cars');
    return null;
  };

  return (
    <HomeView
      t={t}
      featuredCars={data?.cars.items || []}
      loadingCars={loading}
      branches={branches}
      loadingBranches={loadingBranches}
      onSearch={handleSearch}
    />
  );
};
