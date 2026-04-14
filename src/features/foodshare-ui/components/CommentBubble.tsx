import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../theme';
import { Comment } from '../types';
import { formatRelativeTime } from '../utils';
import { Avatar } from './Avatar';

type CommentBubbleProps = {
  comment: Comment;
};

export function CommentBubble({ comment }: CommentBubbleProps) {
  return (
    <View style={styles.row}>
      <Avatar name={comment.user_name} uri={comment.user_avatar} size={40} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.name}>{comment.user_name}</Text>
          <Text style={styles.time}>{formatRelativeTime(comment.created_at)}</Text>
        </View>
        <View style={styles.bubble}>
          <Text style={styles.text}>{comment.text}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  content: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  name: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  time: {
    ...typography.caption,
    color: colors.mediumGray,
  },
  bubble: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    ...typography.body,
    color: colors.text,
  },
});
