'use client';

import React, { useState, useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import {
  branchLocalToUtcIso,
  DEFAULT_BOOKING_TIME,
  FRANCE_TIMEZONE,
  getLocalDateInputValue,
} from '@/lib/dateUtils';
import { CarsView } from './CarsView';
import { GET_BRANDS_QUERY, GET_CARS_QUERY, GET_AVAILABLE_CARS_QUERY, GET_FUEL_TYPES_QUERY } from '../graphql/queries';
import type { CarFilterInput } from '../hooks/useCar';

const GET_BRANCHES_QUERY = gql`query CarsBranchOptions { branches { id name address timezone active } }`;

// Reinstated the original prop definitions [1]
export interface CarsContainerProps {
  defaultBookingType?: string;
  defaultIsWalkIn?: boolean;
  layoutForAdmin?: boolean;
  showTopBar?: boolean;
}

export const CarsContainer: React.FC<CarsContainerProps> = ({
  defaultBookingType,
  defaultIsWalkIn,
  layoutForAdmin,
  showTopBar,
}) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [currentPage, setCurrentPage] = useState(1);

  // Read date and drop-off location parameters from the URL
  const urlStartDate = searchParams.get('startDate') || '';
  const urlEndDate = searchParams.get('endDate') || '';
  const urlReturnBranchId = searchParams.get('returnBranchId') || '';
  const urlSort = searchParams.get('sort') || 'price_asc';

  const hasDates = !!(urlStartDate && urlEndDate);

  const [filters, setFilters] = useState<CarFilterInput>({
    statusNot: 'UNAVAILABLE',
    brandId: undefined,
    modelId: undefined,
    fuelTypeId: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    search: undefined,
  });

  useEffect(() => {
    const search = searchParams.get('search') || undefined;
    const brandId = searchParams.get('brandId') || undefined;
    const modelId = searchParams.get('modelId') || undefined;
    const fuelTypeId = searchParams.get('fuelTypeId') || undefined;
    const branchId = searchParams.get('branchId') || undefined;
    const rawMinPrice = searchParams.get('minPrice');
    const rawMaxPrice = searchParams.get('maxPrice');
    const minPrice = rawMinPrice !== null && rawMinPrice !== '' && !Number.isNaN(Number(rawMinPrice)) ? Number(rawMinPrice) : undefined;
    const maxPrice = rawMaxPrice !== null && rawMaxPrice !== '' && !Number.isNaN(Number(rawMaxPrice)) ? Number(rawMaxPrice) : undefined;

    setFilters((prev) => ({
      ...prev,
      brandId,
      modelId,
      fuelTypeId,
      branchId,
      minPrice,
      maxPrice,
      statusNot: 'UNAVAILABLE',
      search,
    }));
  }, [searchParams]);

  const updateUrlParams = (newParams: Record<string, string | null>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null || value === '') {
        current.delete(key);
      } else {
        current.set(key, value);
      }
    });

    const query = current.toString() ? `?${current.toString()}` : '';
    router.replace(`${pathname}${query}`, { scroll: false });
  };

  const { data: brandsData } = useQuery(GET_BRANDS_QUERY, {
    fetchPolicy: 'cache-first',
  });

  const { data: fuelTypesData } = useQuery(GET_FUEL_TYPES_QUERY, {
    fetchPolicy: 'cache-first',
  });
  const { data: branchesData } = useQuery(GET_BRANCHES_QUERY, { fetchPolicy: 'cache-first' });

  const branchTimezone =
    branchesData?.branches?.find((b: { id: string; timezone?: string }) => b.id === filters.branchId)?.timezone ||
    FRANCE_TIMEZONE;

  const isoStartDate = urlStartDate ? branchLocalToUtcIso(urlStartDate, DEFAULT_BOOKING_TIME, branchTimezone) : '';
  const isoEndDate = urlEndDate ? branchLocalToUtcIso(urlEndDate, DEFAULT_BOOKING_TIME, branchTimezone) : '';

  // Query A: Executes ONLY when NO dates are selected [1]
  const { 
    data: carsData, 
    loading: loadingCars, 
    error: errorCars 
  } = useQuery(GET_CARS_QUERY, {
    variables: {
      pagination: { page: currentPage, pageSize: 6 },
      filter: {
        statusNot: 'UNAVAILABLE',
        brandId: filters.brandId,
        modelId: filters.modelId,
        fuelTypeId: filters.fuelTypeId,
        branchId: filters.branchId,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        search: filters.search,
      },
    },
    skip: hasDates,
    fetchPolicy: 'cache-first',
  });

  // Query B: Executes ONLY when dates ARE selected [1]
  const { 
    data: availData, 
    loading: loadingAvail, 
    error: errorAvail 
  } = useQuery(GET_AVAILABLE_CARS_QUERY, {
    variables: {
      filter: filters,
      startDate: isoStartDate,
      endDate: isoEndDate,
      pagination: { page: currentPage, pageSize: 6 },
    },
    skip: !hasDates,
    fetchPolicy: 'network-only',
  });

  const rawCars = hasDates ? availData?.availableCars?.items || [] : carsData?.cars?.items || [];
  const sortedCars = React.useMemo(() => {
    const list = [...rawCars];
    if (urlSort === 'price_desc') {
      return list.sort((a, b) => Number(b.basePrice) - Number(a.basePrice));
    }
    if (urlSort === 'name_asc') {
      return list.sort((a, b) =>
        `${a.model?.brand?.name ?? ''} ${a.model?.name ?? ''}`.localeCompare(
          `${b.model?.brand?.name ?? ''} ${b.model?.name ?? ''}`
        )
      );
    }
    return list.sort((a, b) => Number(a.basePrice) - Number(b.basePrice));
  }, [rawCars, urlSort]);
  const pageInfo = hasDates ? availData?.availableCars?.pageInfo : carsData?.cars?.pageInfo;
  const loading = hasDates ? loadingAvail : loadingCars;
  const error = hasDates ? errorAvail : errorCars;

  const handleFilterChange = (
    name: keyof CarFilterInput | 'startDate' | 'endDate' | 'returnBranchId' | 'sort',
    val: any
  ) => {
    setCurrentPage(1);

    if (name === 'startDate' || name === 'endDate') {
      const todayStr = getLocalDateInputValue();
      if (val && val < todayStr) {
        showToast('You cannot select a date in the past.', 'error');
        return;
      }
      if (name === 'startDate' && urlEndDate && new Date(val) >= new Date(urlEndDate)) {
        showToast('Pick-up date must be before Return date.', 'error');
        return;
      }
      if (name === 'endDate' && urlStartDate && new Date(urlStartDate) >= new Date(val)) {
        showToast('Return date must be after Pick-up date.', 'error');
        return;
      }
      updateUrlParams({ [name]: val || null });
    } else if (name === 'brandId') {
      updateUrlParams({
        brandId: val ? String(val) : null,
        modelId: null,
      });
    } else {
      updateUrlParams({ [name]: val ? String(val) : null });
    }
  };

  const handleClearFilters = () => {
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
    setFilters({
      statusNot: 'UNAVAILABLE',
      brandId: undefined,
      modelId: undefined,
      fuelTypeId: undefined,
      branchId: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      search: undefined,
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <CarsView
      t={t}
      cars={sortedCars}
      pageInfo={pageInfo}
      loading={loading}
      error={error ? t('common.error') : null}
      filters={filters}
      sortBy={urlSort}
      brands={brandsData?.brands || []}
      fuelTypes={fuelTypesData?.fuelTypes || []}
      branches={branchesData?.branches || []}
      startDate={urlStartDate}
      endDate={urlEndDate}
      returnBranchId={urlReturnBranchId}
      onFilterChange={handleFilterChange}
      onClearFilters={handleClearFilters}
      onPageChange={handlePageChange}
    />
  );
};
