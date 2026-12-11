'use client';

import React from 'react';
import { useAdminBookings } from '@/features/bookings/hooks/useAdminBookings';
import { AdminBookingsView } from './AdminBookingsView';

type AdminBookingLane = 'ONLINE' | 'ONSITE' | 'COURTESY';

interface AdminBookingsContainerProps {
  lane?: AdminBookingLane;
  title?: string;
  subtitle?: string;
  createHref?: string;
  createLabel?: string;
}

export const AdminBookingsContainer: React.FC<AdminBookingsContainerProps> = ({
  lane,
  title = 'Bookings',
  subtitle = 'Manage reservations, customer details, payments, documents, and handovers.',
  createHref,
  createLabel,
}) => {
  
  const {
    bookings,
    pageInfo,
    branches,
    page,
    setPage,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
  } = useAdminBookings(lane);

  return (
    <AdminBookingsView
      title={title}
      subtitle={subtitle}
      createHref={createHref}
      createLabel={createLabel}
      bookings={bookings}
      pageInfo={pageInfo}
      branches={branches}
      page={page}
      onPageChange={setPage}
      loading={loading}
      error={error ? 'Failed to fetch bookings.' : null}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      statusFilter={statusFilter}
      onStatusFilterChange={setStatusFilter}
    />
  );
};
