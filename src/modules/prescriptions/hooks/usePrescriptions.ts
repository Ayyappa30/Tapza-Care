import { useCallback, useEffect, useState } from 'react';
import { mockApi } from '@core/api';
import { useAppStore } from '@core/store';
import { DoseTiming, Medicine, Prescription } from '@shared/types';

export interface TimingGroup {
  timing: DoseTiming;
  medicines: Medicine[];
}

export function groupMedicinesByTiming(medicines: Medicine[]): TimingGroup[] {
  const timings: DoseTiming[] = ['morning', 'afternoon', 'night'];
  return timings.map((timing) => ({
    timing,
    medicines: medicines.filter((m) => m.timing.includes(timing)),
  }));
}

export function countTotalDoses(prescription: Prescription): number {
  return prescription.medicines.reduce((sum, med) => sum + med.timing.length, 0);
}

export function usePrescriptions() {
  const { chaos } = useAppStore();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mockApi.getPrescriptions();
      setPrescriptions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load prescriptions.');
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    mockApi
      .getPrescriptions()
      .then((data) => {
        if (!active) return;
        setPrescriptions(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load prescriptions.');
        setPrescriptions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [chaos.simulateEmptyData]);

  return {
    prescriptions,
    loading,
    error,
    reload,
  };
}
