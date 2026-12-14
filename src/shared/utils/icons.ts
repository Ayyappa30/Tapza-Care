import { Ionicons } from '@expo/vector-icons';

export type IoniconName = keyof typeof Ionicons.glyphMap;

const ICON_ALIASES: Record<string, IoniconName> = {
  stethoscope: 'pulse-outline',
  consult: 'pulse-outline',
  labs: 'flask-outline',
  flask: 'flask-outline',
  pharmacy: 'bandage-outline',
  bandage: 'bandage-outline',
  vaccines: 'shield-checkmark-outline',
  'shield-checkmark': 'shield-checkmark-outline',
  calendar: 'calendar-outline',
  'calendar-outline': 'calendar-outline',
  medkit: 'medkit-outline',
  'medkit-outline': 'medkit-outline',
  alarm: 'alarm-outline',
  'alarm-outline': 'alarm-outline',
  people: 'people-outline',
  'people-outline': 'people-outline',
  sparkles: 'sparkles-outline',
  'sparkles-outline': 'sparkles-outline',
  bicycle: 'bicycle-outline',
  'bicycle-outline': 'bicycle-outline',
  gift: 'gift-outline',
  'gift-outline': 'gift-outline',
  apps: 'apps-outline',
  'apps-outline': 'apps-outline',
  heart: 'heart-outline',
  'heart-outline': 'heart-outline',
  home: 'home-outline',
  'home-outline': 'home-outline',
  'document-text-outline': 'document-text-outline',
  'person-circle-outline': 'person-circle-outline',
};

export function resolveIconName(name?: string): IoniconName {
  if (!name) return 'medical-outline';
  const normalized = name.trim().toLowerCase();
  const mapped = ICON_ALIASES[normalized];
  if (mapped) return mapped;
  if (normalized in Ionicons.glyphMap) {
    return normalized as IoniconName;
  }
  return 'medical-outline';
}
