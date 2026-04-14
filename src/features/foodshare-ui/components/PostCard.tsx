import React, { memo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadows, spacing, typography } from '../theme';
import { Post } from '../types';
import { formatDistance, formatRelativeTime, formatTimeRemaining } from '../utils';

type PostCardProps = {
  post: Post;
  onPress: () => void;
  onToggleSave: () => void;
  onToggleUpvote: () => void;
};

function PostCardComponent({
  post,
  onPress,
  onToggleSave,
  onToggleUpvote,
}: PostCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open post ${post.title}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View>
        <Image
          source={{ uri: post.image_url }}
          style={styles.image}
          contentFit="cover"
          transition={120}
          accessibilityLabel={post.title}
        />
        <Pressable
          hitSlop={10}
          onPress={onToggleSave}
          style={styles.saveButton}
          accessibilityRole="button"
          accessibilityLabel={post.savedByMe ? 'Remove saved post' : 'Save post'}
        >
          <MaterialCommunityIcons
            name={post.savedByMe ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={post.savedByMe ? colors.accent : colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{post.title}</Text>

        <View style={styles.metaRow}>
          <Feather name="map-pin" size={14} color={colors.mediumGray} />
          <Text style={styles.location} numberOfLines={1}>
            {post.location}
          </Text>
        </View>

        <View style={styles.secondaryRow}>
          <Text style={styles.secondaryText}>{formatDistance(post.distanceKm)}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.secondaryText}>{formatRelativeTime(post.created_at)}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.secondaryText}>{formatTimeRemaining(post.expires_at)}</Text>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.typePill}>
            <Text style={styles.typeText}>{post.food_type}</Text>
          </View>

          <Pressable
            onPress={onToggleUpvote}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={post.upvotedByMe ? 'Remove upvote' : 'Upvote post'}
            style={({ pressed }) => [styles.voteRow, pressed && styles.votePressed]}
          >
            <MaterialCommunityIcons
              name={post.upvotedByMe ? 'arrow-up-bold-circle' : 'arrow-up-bold-circle-outline'}
              size={20}
              color={post.upvotedByMe ? colors.success : colors.primary}
            />
            <Text style={styles.voteText}>{post.upvotes}</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

export const PostCard = memo(PostCardComponent);

const styles = StyleSheet.create({
  card: {
    ...shadows.card,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  cardPressed: {
    ...shadows.elevated,
    transform: [{ scale: 0.995 }],
  },
  image: {
    backgroundColor: colors.border,
    height: 120,
    width: '100%',
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radius.full,
    height: 40,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
    width: 40,
  },
  content: {
    padding: spacing.md,
  },
  title: {
    ...typography.bodyLarge,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  location: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    flex: 1,
    marginLeft: spacing.xs,
  },
  secondaryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  secondaryText: {
    ...typography.caption,
    color: colors.mediumGray,
  },
  dot: {
    ...typography.caption,
    color: colors.mediumGray,
    marginHorizontal: spacing.xs,
  },
  footerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  typePill: {
    backgroundColor: '#EFF6FF',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  typeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  voteRow: {
    alignItems: 'center',
    columnGap: spacing.xs,
    flexDirection: 'row',
    minHeight: 44,
  },
  votePressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  voteText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
});
