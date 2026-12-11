'use client';

import { useState, useCallback } from 'react';
import { useQuery, gql } from '@apollo/client';
import type { PageInfo } from '../hooks/useBookingRecords';

export interface AdminBookingRow {
  id: string;
  type: 'RENTAL' | 'COURTESY';
  status: string;
  startDate: string;
  endDate: string;
  pickupBranchId?: string | null;
  returnBranchId?: string | null;
  totalPrice: number;
  guestName?: string | null;
  guestPhone?: string | null;
  user?: { id: string; email: string } | null;
  car: { plateNumber: string; model: { name: string; brand: { name: string } } };
  payment?: { status: string } | null;
  documents?: { status: string } | null;
}

export const GET_ADMIN_BOOKINGS_QUERY = gql`
  query GetAdminBookings($pagination: PaginationInput, $filter: BookingFilterInput) {
    bookings(pagination: $pagination, filter: $filter) {
      items {
        id
        startDate
        endDate
        pickupBranchId
        returnBranchId
        numberOfDays
        totalPrice
        status
        type
        guestName
        guestPhone
        createdAt
        payment {
          id
          status
        }
        user {
          id
          email
        }
        car {
          id
          plateNumber
          model {
            name
            brand {
              name
            }
          }
        }
        documents {
          id
          status
        }
      }
      pageInfo {
        totalCount
        totalPages
        currentPage
      }
    }
    branches { id name }
  }
`;

export interface UseAdminBookingsReturn {
  bookings:         AdminBookingRow[];
  totalCount:       number;
  pageInfo?:        PageInfo;
  branches:         Array<{ id: string; name: string }>;
  page:             number;
  setPage:          (page: number) => void;
  loading:          boolean;
  error:            any;
  refetch:          () => void;
  searchQuery:      string;
  setSearchQuery:   (query: string) => void;
  statusFilter:     string;
  setStatusFilter:  (status: string) => void;
}

export type AdminBookingLane = 'ONLINE' | 'ONSITE' | 'COURTESY';

export const useAdminBookings = (lane?: AdminBookingLane): UseAdminBookingsReturn => {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, loading, error, refetch } = useQuery<{ bookings: { items: AdminBookingRow[]; pageInfo: PageInfo }; branches: Array<{ id: string; name: string }> }>(GET_ADMIN_BOOKINGS_QUERY, {
    variables: {
      pagination: {
        page,
        pageSize: 10,
        search: searchQuery || undefined,
      },
      filter: {
        ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
        ...(lane ? { lane } : {}),
      },
    },
    fetchPolicy: 'network-only',
  });

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1); // Reset to page 1 on active search changes
  }, []);

  const handleStatusFilterChange = useCallback((status: string) => {
    setStatusFilter(status);
    setPage(1); // Reset to page 1 on filter adjustments
  }, []);

  return {
    bookings: data?.bookings?.items || [],
    totalCount: data?.bookings?.pageInfo?.totalCount || 0,
    pageInfo: data?.bookings?.pageInfo,
    branches: data?.branches ?? [],
    page,
    setPage,
    loading,
    error,
    refetch,
    searchQuery,
    setSearchQuery: handleSearchChange,
    statusFilter,
    setStatusFilter: handleStatusFilterChange,
  };
};
