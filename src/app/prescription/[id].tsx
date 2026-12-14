import { useLocalSearchParams } from 'expo-router';
import { PrescriptionDetailScreen } from '@modules/prescriptions';

export default function PrescriptionDetailRoute() {
  const params = useLocalSearchParams<{ id?: string }>();
  const prescriptionId =
    typeof params.id === 'string' && params.id.length > 0 ? params.id : 'rx-1';

  return <PrescriptionDetailScreen prescriptionId={prescriptionId} />;
}
