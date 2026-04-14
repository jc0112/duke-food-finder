import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow, parseISO } from 'date-fns';

import { colors, radius, shadows, spacing, typography } from '../../foodshare-ui/theme';
import { Post } from '../../foodshare-ui/types';
import { FOOD_TYPE_COLORS, FOOD_TYPE_EMOJI } from '../constants';

type Props = {
  post: Post;
  onViewDetails: () => void;
  onDismiss: () => void;
};

export function PostPreviewCard({ post, onViewDetails, onDismiss }: Props) {
  const pinColor = FOOD_TYPE_COLORS[post.food_type] ?? colors.mediumGray;
  const emoji = FOOD_TYPE_EMOJI[post.food_type] ?? '🍽️';
  const timeAgo = formatDistanceToNow(parseISO(post.created_at), { addSuffix: true });
  const expiresIn = formatDistanceToNow(parseISO(post.expires_at), { addSuffix: true });

  return (
    <View style={[styles.card, shadows.elevated]}>
      {/* Dismiss handle */}
      <Pressable onPress={onDismiss} style={styles.dismissHit} accessibilityLabel="Dismiss preview">
        <View style={styles.handle} />
      </Pressable>

      <View style={styles.row}>
        {/* Food type badge */}
        <View style={[styles.badge, { backgroundColor: pinColor }]}>
          <Text style={styles.badgeEmoji}>{emoji}</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>{post.title}</Text>

          <View style={styles.metaRow}>
            <MaterialCommunityIcons name="map-marker-outline" size={13} color={colors.mediumGray} />
            <Text style={styles.metaText} numberOfLines={1}>{post.location}</Text>
          </View>

          <View style={styles.metaRow}>
            <MaterialCommunityIcons name="clock-outline" size={13} color={colors.mediumGray} />
            <Text style={styles.metaText}>Posted {timeAgo} · expires {expiresIn}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="arrow-up-bold-outline" size={14} color={colors.primary} />
              <Text style={styles.statText}>{post.upvotes}</Text>
            </View>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="comment-outline" size={14} color={colors.mediumGray} />
              <Text style={styles.statText}>{post.comments.length}</Text>
            </View>
            {post.dietary_tags.length > 0 && (
              <View style={styles.tagsRow}>
                {post.dietary_tags.slice(0, 2).map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
                {post.dietary_tags.length > 2 && (
                  <Text style={styles.moreTagsText}>+{post.dietary_tags.length - 2}</Text>
                )}
              </View>
            )}
          </View>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.detailButton, pressed && styles.pressed]}
        onPress={onViewDetails}
        accessibilityRole="button"
        accessibilityLabel="View full post details"
      >
        <Text style={styles.detailButtonText}>View Details</Text>
        <MaterialCommunityIcons name="arrow-right" size={18} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  dismissHit: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  handle: {
    backgroundColor: colors.border,
    borderRadius: radius.full,
    height: 4,
    width: 40,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  badge: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  badgeEmoji: {
    fontSize: 26,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  metaText: {
    ...typography.caption,
    color: colors.mediumGray,
    flex: 1,
  },
  statsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  statItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  statText: {
    ...typography.caption,
    color: colors.mediumGray,
    fontWeight: '600',
  },
  tagsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tag: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    ...typography.caption,
    color: colors.primary,
  },
  moreTagsText: {
    ...typography.caption,
    color: colors.mediumGray,
  },
  detailButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    flexDirection: 'row',
    height: 48,
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  detailButtonText: {
    ...typography.button,
    color: colors.white,
  },
});
