import { MOCK_PRESCRIPTIONS } from '@core/api';
import { countTotalDoses, groupMedicinesByTiming } from '../hooks/usePrescriptions';

describe('prescription schedule helpers', () => {
  it('groups medicines into morning, afternoon, and night buckets', () => {
    const rx = MOCK_PRESCRIPTIONS[0]!;
    const grouped = groupMedicinesByTiming(rx.medicines);

    expect(grouped).toHaveLength(3);
    expect(grouped[0]?.timing).toBe('morning');
    expect(grouped[0]?.medicines.map((m) => m.id)).toEqual(['med-1', 'med-2', 'med-3']);
    expect(grouped[1]?.timing).toBe('afternoon');
    expect(grouped[1]?.medicines.map((m) => m.id)).toEqual(['med-1', 'med-4']);
    expect(grouped[2]?.timing).toBe('night');
    expect(grouped[2]?.medicines.map((m) => m.id)).toEqual(['med-1', 'med-4']);
  });

  it('counts total daily doses across all timing slots', () => {
    const rx = MOCK_PRESCRIPTIONS[0]!;
    expect(countTotalDoses(rx)).toBe(7);
  });
});
