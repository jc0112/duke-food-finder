import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import { FilterChip } from '../components/FilterChip';
import { PostCard } from '../components/PostCard';
import { colors, radius, spacing, typography } from '../theme';
import { FeedStackParamList, FoodType, Post } from '../types';
import { usePostsStore } from '../store/usePostsStore';

const FILTERS: FoodType[] = ['All', 'Pizza', 'Snacks', 'Meals', 'Desserts', 'Drinks', 'Other'];

type Props = NativeStackScreenProps<FeedStackParamList, 'Feed'>;

export function FeedScreen({ navigation }: Props) {
  const [selectedFilter, setSelectedFilter] = useState<FoodType>('All');
  const [refreshing, setRefreshing] = useState(false);

  const posts = usePostsStore((state) => state.posts);
  const hydrated = usePostsStore((state) => state.hydrated);
  const syncFromServer = usePostsStore((state) => state.syncFromServer);
  const toggleSave = usePostsStore((state) => state.toggleSave);
  const toggleVote = usePostsStore((state) => state.toggleUpvote);

  // Refresh from server every time the user navigates to this tab
  useFocusEffect(
    useCallback(() => {
      syncFromServer();
    }, [syncFromServer]),
  );

  const activePosts = useMemo(
    () => posts.filter((post) => post.isActive !== false),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    if (selectedFilter === 'All') return activePosts;
    return activePosts.filter((post) => post.food_type === selectedFilter);
  }, [activePosts, selectedFilter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await syncFromServer();
    setRefreshing(false);
  }, [syncFromServer]);

  const renderRightActions = useCallback(
    (post: Post) => (
      <View style={styles.swipeActionsRight}>
        <Pressable
          onPress={() => toggleSave(post.id)}
          style={[styles.swipeButton, styles.saveAction]}
          accessibilityLabel={post.savedByMe ? 'Remove saved post' : 'Save post'}
        >
          <MaterialCommunityIcons
            name={post.savedByMe ? 'bookmark-remove-outline' : 'bookmark-outline'}
            size={22}
            color={colors.white}
          />
          <Text style={styles.swipeLabel}>{post.savedByMe ? 'Unsave' : 'Save'}</Text>
        </Pressable>
      </View>
    ),
    [toggleSave],
  );

  const renderLeftActions = useCallback(
    (post: Post) => (
      <View style={styles.swipeActionsLeft}>
        <Pressable
          onPress={() => toggleVote(post.id)}
          style={[styles.swipeButton, styles.voteAction]}
          accessibilityLabel={post.upvotedByMe ? 'Remove upvote' : 'Upvote post'}
        >
          <MaterialCommunityIcons
            name={post.upvotedByMe ? 'arrow-up-bold-circle-outline' : 'arrow-up-bold-circle'}
            size={22}
            color={colors.white}
          />
          <Text style={styles.swipeLabel}>{post.upvotedByMe ? 'Undo' : 'Upvote'}</Text>
        </Pressable>
      </View>
    ),
    [toggleVote],
  );

  const renderItem = useCallback(
    ({ item }: { item: Post }) => (
      <Swipeable
        overshootLeft={false}
        overshootRight={false}
        renderLeftActions={() => renderLeftActions(item)}
        renderRightActions={() => renderRightActions(item)}
      >
        <PostCard
          post={item}
          onPress={() => navigation.navigate('PostDetail', { post: item })}
          onToggleSave={() => toggleSave(item.id)}
          onToggleUpvote={() => toggleVote(item.id)}
        />
      </Swipeable>
    ),
    [navigation, renderLeftActions, renderRightActions, toggleSave, toggleVote],
  );

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading food feed…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Food Feed</Text>
          <Text style={styles.headerSubtitle}>Fresh campus posts from the Duke community</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            style={({ pressed }) => [styles.headerIconButton, pressed && styles.pressed]}
            onPress={() =>
              Alert.alert('Search hook', 'Connect this button to your team’s shared search flow.')
            }
            accessibilityRole="button"
            accessibilityLabel="Search food posts"
          >
            <MaterialCommunityIcons name="magnify" size={22} color={colors.primary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        horizontal
        contentContainerStyle={styles.filterContent}
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
      >
        {FILTERS.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            selected={selectedFilter === filter}
            onPress={() => setSelectedFilter(filter)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="food-off-outline" size={34} color={colors.mediumGray} />
            <Text style={styles.emptyTitle}>No posts in this filter yet</Text>
            <Text style={styles.emptyBody}>Try another food type or add a new food post.</Text>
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
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.primary,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  headerSubtitle: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerIconButton: {
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: radius.full,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  filterScroll: {
    backgroundColor: colors.white,
  },
  filterContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  swipeActionsLeft: {
    justifyContent: 'center',
    marginBottom: spacing.md,
    marginRight: spacing.sm,
  },
  swipeActionsRight: {
    justifyContent: 'center',
    marginBottom: spacing.md,
    marginLeft: spacing.sm,
  },
  swipeButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 120,
    minWidth: 84,
    paddingHorizontal: spacing.md,
  },
  voteAction: {
    backgroundColor: colors.success,
  },
  saveAction: {
    backgroundColor: colors.primary,
  },
  swipeLabel: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyBody: {
    ...typography.bodySmall,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
