import { useLocalSearchParams } from 'expo-router';
import { BookingScreen } from '@modules/booking';

export default function DoctorBookingRoute() {
  const params = useLocalSearchParams<{
    id?: string;
    serviceName?: string;
    servicePrice?: string;
  }>();

  const doctorId = typeof params.id === 'string' && params.id.length > 0 ? params.id : 'doc-1';
  const parsedPrice =
    typeof params.servicePrice === 'string' && !Number.isNaN(Number(params.servicePrice))
      ? Number(params.servicePrice)
      : undefined;

  return (
    <BookingScreen
      doctorId={doctorId}
      serviceName={typeof params.serviceName === 'string' ? params.serviceName : undefined}
      servicePrice={parsedPrice}
    />
  );
}
