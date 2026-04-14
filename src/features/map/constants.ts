import { Region } from 'react-native-maps';

/** Duke University main campus center */
export const DUKE_CAMPUS_REGION: Region = {
  latitude: 36.0014,
  longitude: -78.9382,
  latitudeDelta: 0.018,
  longitudeDelta: 0.018,
};

export const FOOD_TYPE_COLORS: Record<string, string> = {
  Pizza: '#EF4444',
  Snacks: '#F97316',
  Meals: '#10B981',
  Desserts: '#EC4899',
  Drinks: '#3B82F6',
  Other: '#6B7280',
};

export const FOOD_TYPE_EMOJI: Record<string, string> = {
  Pizza: '🍕',
  Snacks: '🍿',
  Meals: '🍱',
  Desserts: '🍰',
  Drinks: '🥤',
  Other: '🍽️',
};
