import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadows, spacing, typography } from '../theme';
import { AppNotification } from '../types';
import { formatRelativeTime, notificationMeta } from '../utils';

type NotificationRowProps = {
  item: AppNotification;
  onPress?: () => void;
};

export function NotificationRow({ item, onPress }: NotificationRowProps) {
  const meta = notificationMeta(item.type);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={item.message}
      style={({ pressed }) => [
        styles.card,
        item.read ? styles.readCard : styles.unreadCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: `${meta.iconColor}12` }]}>
        <MaterialCommunityIcons name={meta.icon} size={22} color={meta.iconColor} />
      </View>

      <View style={styles.content}>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.timestamp}>{formatRelativeTime(item.created_at)}</Text>
      </View>

      {!item.read ? <View style={styles.unreadDot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...shadows.card,
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    marginBottom: spacing.md,
    minHeight: 84,
    padding: spacing.md,
  },
  readCard: {
    backgroundColor: colors.white,
  },
  unreadCard: {
    backgroundColor: colors.unreadBackground,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.full,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
  },
  message: {
    ...typography.bodySmall,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  timestamp: {
    ...typography.caption,
    color: colors.mediumGray,
  },
  unreadDot: {
    backgroundColor: colors.info,
    borderRadius: radius.full,
    height: 10,
    marginLeft: spacing.sm,
    width: 10,
  },
});
