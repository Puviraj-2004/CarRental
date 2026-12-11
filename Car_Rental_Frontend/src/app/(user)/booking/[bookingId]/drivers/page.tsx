import { DriverEntryView } from '@/features/bookings/components/DriverEntryView';

export default async function BookingDriversPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  return <DriverEntryView bookingId={bookingId} />;
}
