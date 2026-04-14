import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  deleteNotification as apiDeleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../../services/notificationsService';
import { AppNotification, NotificationType } from '../types';
import { sortNotificationsDesc } from '../utils';

export type AddNotificationPayload = {
  type: NotificationType;
  message: string;
  user_id?: string;
  post_id?: string;
};

type NotificationsState = {
  notifications: AppNotification[];
  pendingBanner: AppNotification | null;
  hydrated: boolean;

  syncFromServer: () => Promise<void>;
  addNotification: (payload: AddNotificationPayload) => void;
  dismissBanner: () => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
};

const LOCAL_ONLY_TYPES = new Set<NotificationType>(['nearby_food', 'saved_expiring']);

function isLocalOnlyNotification(item: AppNotification) {
  return item.source === 'local' || LOCAL_ONLY_TYPES.has(item.type);
}

function dedupeNotifications(items: AppNotification[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      pendingBanner: null,
      hydrated: false,

      syncFromServer: async () => {
        try {
          const previous = get().notifications;
          const previousServerIds = new Set(
            previous.filter((item) => item.source === 'server').map((item) => item.id),
          );
          const localOnly = previous.filter(isLocalOnlyNotification);
          const serverNotifications = (await fetchNotifications()).map((item) => ({
            ...item,
            source: 'server' as const,
          }));

          const merged = sortNotificationsDesc(
            dedupeNotifications([...serverNotifications, ...localOnly]),
          );

          const newestUnreadServerNotification = get().hydrated
            ? serverNotifications.find(
                (item) => !item.read && !previousServerIds.has(item.id),
              ) ?? null
            : null;

          set((state) => ({
            notifications: merged,
            hydrated: true,
            pendingBanner: newestUnreadServerNotification ?? state.pendingBanner,
          }));
        } catch (error) {
          console.warn('sync notifications failed:', error);
          set({ hydrated: true });
        }
      },

      addNotification: (payload) => {
        const notification: AppNotification = {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          user_id: payload.user_id ?? '',
          type: payload.type,
          message: payload.message,
          post_id: payload.post_id,
          read: false,
          created_at: new Date().toISOString(),
          source: 'local',
        };

        set((state) => ({
          notifications: sortNotificationsDesc([notification, ...state.notifications]),
          pendingBanner: notification,
        }));
      },

      dismissBanner: () => set({ pendingBanner: null }),

      markAsRead: async (id) => {
        const target = get().notifications.find((item) => item.id === id);
        if (!target) return;

        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.id === id ? { ...item, read: true } : item,
          ),
          pendingBanner:
            state.pendingBanner?.id === id
              ? state.pendingBanner.read
                ? state.pendingBanner
                : { ...state.pendingBanner, read: true }
              : state.pendingBanner,
        }));

        if (target.source !== 'server') return;

        try {
          await markNotificationRead(id);
        } catch (error) {
          console.warn('markAsRead failed:', error);
          set((state) => ({
            notifications: state.notifications.map((item) =>
              item.id === id ? { ...item, read: false } : item,
            ),
            pendingBanner:
              state.pendingBanner?.id === id
                ? state.pendingBanner.read === false
                  ? state.pendingBanner
                  : { ...state.pendingBanner, read: false }
                : state.pendingBanner,
          }));
        }
      },

      markAllAsRead: async () => {
        const snapshot = get().notifications;

        set((state) => ({
          notifications: state.notifications.map((item) => ({ ...item, read: true })),
          pendingBanner: state.pendingBanner ? { ...state.pendingBanner, read: true } : null,
        }));

        try {
          await markAllNotificationsRead();
        } catch (error) {
          console.warn('markAllAsRead failed:', error);
          set({ notifications: snapshot });
        }
      },

      deleteNotification: async (id) => {
        const snapshot = get().notifications;
        const target = snapshot.find((item) => item.id === id);
        if (!target) return;

        set((state) => ({
          notifications: state.notifications.filter((item) => item.id !== id),
          pendingBanner: state.pendingBanner?.id === id ? null : state.pendingBanner,
        }));

        if (target.source !== 'server') return;

        try {
          await apiDeleteNotification(id);
        } catch (error) {
          console.warn('deleteNotification failed:', error);
          set({ notifications: snapshot });
        }
      },
    }),
    {
      name: 'foodshare.notifications.store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ notifications: state.notifications }),
    },
  ),
);
