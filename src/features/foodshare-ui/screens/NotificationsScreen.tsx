import { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { NotificationRow } from '../components/NotificationRow';
import { useNotificationsStore } from '../store/useNotificationsStore';
import { colors, radius, spacing, typography } from '../theme';
import { AppNotification } from '../types';
import { sortNotificationsDesc } from '../utils';

type Props = {
  onOpenPost?: (postId?: string) => void;
};

export function NotificationsScreen({ onOpenPost }: Props) {
  const rawNotifications = useNotificationsStore((s) => s.notifications);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationsStore((s) => s.deleteNotification);

  const notifications = useMemo(
    () => sortNotificationsDesc(rawNotifications),
    [rawNotifications],
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderRightActions = useCallback(
    (item: AppNotification) => (
      <View style={styles.swipeActions}>
        <Pressable
          onPress={() => deleteNotification(item.id)}
          style={[styles.swipeButton, styles.deleteAction]}
          accessibilityLabel="Delete notification"
        >
          <MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.white} />
          <Text style={styles.swipeLabel}>Delete</Text>
        </Pressable>
      </View>
    ),
    [deleteNotification],
  );

  const renderItem = useCallback(
    ({ item }: { item: AppNotification }) => (
      <Swipeable
        overshootRight={false}
        renderRightActions={() => renderRightActions(item)}
      >
        <NotificationRow
          item={item}
          onPress={() => {
            if (!item.read) {
              markAsRead(item.id);
            }
            if (item.post_id) {
              onOpenPost?.(item.post_id);
            }
          }}
        />
      </Swipeable>
    ),
    [markAsRead, onOpenPost, renderRightActions],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alerts</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </Text>
        </View>

        <Pressable
          onPress={markAllAsRead}
          style={({ pressed }) => [styles.markReadButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Mark all alerts as read"
        >
          <Text style={styles.markReadText}>Mark all read</Text>
        </Pressable>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="bell-check-outline"
              size={34}
              color={colors.mediumGray}
            />
            <Text style={styles.emptyTitle}>No alerts yet</Text>
            <Text style={styles.emptyBody}>
              New nearby food, comments, and upvotes will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    marginTop: spacing.xs,
  },
  markReadButton: {
    justifyContent: 'center',
    minHeight: 44,
    paddingLeft: spacing.sm,
  },
  markReadText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '700',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyBody: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  swipeActions: {
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  swipeButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 84,
    minWidth: 84,
    paddingHorizontal: spacing.md,
  },
  deleteAction: {
    backgroundColor: colors.error,
  },
  swipeLabel: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
