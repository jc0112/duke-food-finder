import { AppNotification, NotificationType } from './types';

export const formatRelativeTime = (iso: string): string => {
  const now = Date.now();
  const target = new Date(iso).getTime();
  const diffMs = Math.max(0, now - target);

  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return 'Just now';
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
  return `${Math.floor(diffMs / day)}d ago`;
};

export const formatTimeRemaining = (iso: string): string => {
  const now = Date.now();
  const target = new Date(iso).getTime();
  const diffMs = target - now;

  if (diffMs <= 0) return 'Expired';

  const minute = 60_000;
  const hour = 60 * minute;

  if (diffMs < hour) return `${Math.max(1, Math.floor(diffMs / minute))} min left`;
  if (diffMs < 24 * hour) return `${Math.floor(diffMs / hour)} hr left`;
  return `${Math.floor(diffMs / (24 * hour))} day left`;
};

export const formatDistance = (distanceKm?: number): string => {
  if (distanceKm == null) return 'Unknown distance';
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m away`;
  return `${distanceKm.toFixed(1)} km away`;
};

export const initialsFromName = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const notificationMeta = (
  type: NotificationType,
): {
  icon:
    | 'map-marker-radius'
    | 'arrow-up-bold-circle-outline'
    | 'message-text-outline'
    | 'clock-alert-outline';
  iconColor: string;
} => {
  switch (type) {
    case 'nearby_food':
      return { icon: 'map-marker-radius', iconColor: '#003087' };
    case 'upvote':
      return { icon: 'arrow-up-bold-circle-outline', iconColor: '#10B981' };
    case 'comment':
      return { icon: 'message-text-outline', iconColor: '#3B82F6' };
    case 'saved_expiring':
      return { icon: 'clock-alert-outline', iconColor: '#F59E0B' };
    default:
      return { icon: 'message-text-outline', iconColor: '#003087' };
  }
};

export const sortNotificationsDesc = (items: AppNotification[]) =>
  [...items].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
