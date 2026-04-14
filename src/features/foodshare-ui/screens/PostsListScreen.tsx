import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { PostCard } from '../components/PostCard';
import { currentUser } from '../mockData';
import { useAuth } from '../../../auth/AuthProvider';
import { usePostsStore } from '../store/usePostsStore';
import { colors, spacing, typography } from '../theme';
import { Post, ProfileStackParamList } from '../types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'PostsList'>;

function isMyPost(post: Post, userId: string, email?: string | null) {
  if (post.user_id === userId) {
    return true;
  }

  if (email && post.author.email?.toLowerCase() === email.toLowerCase()) {
    return true;
  }

  return false;
}

export function PostsListScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const posts = usePostsStore((state) => state.posts);
  const toggleSave = usePostsStore((state) => state.toggleSave);
  const toggleVote = usePostsStore((state) => state.toggleUpvote);

  const profileUserId = user?.id ?? currentUser.id;
  const profileEmail = user?.email ?? currentUser.email;
  const mode = route.params.mode;

  const data = useMemo(() => {
    if (mode === 'saved') {
      return posts.filter((post) => post.savedByMe);
    }

    return posts.filter((post) => isMyPost(post, profileUserId, profileEmail));
  }, [mode, posts, profileEmail, profileUserId]);

  const title = mode === 'saved' ? 'Saved Posts' : 'My Posts';
  const emptyTitle = mode === 'saved' ? 'No saved posts yet' : 'You have not posted anything yet';
  const emptyBody =
    mode === 'saved'
      ? 'Tap the bookmark icon on a post in the feed to save it here.'
      : 'Create a food post and it will show up here.';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={colors.primary} />
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{data.length} post{data.length === 1 ? '' : 's'}</Text>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => navigation.navigate('PostDetail', { post: item })}
            onToggleSave={() => toggleSave(item.id)}
            onToggleUpvote={() => toggleVote(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="bookmark-off-outline" size={36} color={colors.mediumGray} />
            <Text style={styles.emptyTitle}>{emptyTitle}</Text>
            <Text style={styles.emptyBody}>{emptyBody}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  headerTextWrap: {
    marginLeft: spacing.md,
    flex: 1,
  },
  title: {
    ...typography.h3,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    marginTop: spacing.xs,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.bodyLarge,
    color: colors.text,
    fontWeight: '700',
    marginTop: spacing.md,
  },
  emptyBody: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
