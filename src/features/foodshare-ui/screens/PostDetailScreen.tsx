import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { Avatar } from '../components/Avatar';
import { CommentBubble } from '../components/CommentBubble';
import { colors, radius, spacing, typography } from '../theme';
import { FeedStackParamList } from '../types';
import { formatRelativeTime, formatTimeRemaining } from '../utils';
import { usePostsStore } from '../store/usePostsStore';
import { useAuth } from '../../../auth/AuthProvider';

type Props = NativeStackScreenProps<FeedStackParamList, 'PostDetail'>;

export function PostDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');

  const fallbackPost = route.params.post;
  const post = usePostsStore(
    (state) => state.posts.find((item) => item.id === fallbackPost.id) ?? fallbackPost,
  );
  const isOwner = !!user && (user.id === post.user_id || user.email === post.author?.email);
  const toggleVote = usePostsStore((state) => state.toggleUpvote);
  const toggleSave = usePostsStore((state) => state.toggleSave);
  const addComment = usePostsStore((state) => state.addComment);
  const markGone = usePostsStore((state) => state.markGone);

  const dietaryTags = useMemo(() => post.dietary_tags ?? [], [post.dietary_tags]);

  const onSendComment = () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    addComment(post.id, trimmed);
    setCommentText('');
  };

  const onOpenDirections = async () => {
    const label = encodeURIComponent(post.location);
    const latLng = `${post.latitude},${post.longitude}`;
    const url = Platform.select({
      ios: `http://maps.apple.com/?ll=${latLng}&q=${label}`,
      android: `geo:${latLng}?q=${latLng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latLng}`,
    });

    if (!url) return;
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
  };

  const onShare = async () => {
    try {
      await Share.share({
        message: `${post.title}\n${post.location}\n${post.description}`,
      });
    } catch (error) {
      console.warn('Failed to share post', error);
    }
  };

  const onMarkGone = () => {
    markGone(post.id);
    Alert.alert('Post marked as gone', 'This post has been removed from the active feed.');
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
        style={styles.flex}
      >
        <View style={styles.flex}>
          <ScrollView
            contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <Image
                source={{ uri: post.image_url }}
                style={styles.heroImage}
                contentFit="cover"
                transition={160}
                accessibilityLabel={post.title}
              />

              <Pressable
                onPress={() => navigation.goBack()}
                style={({ pressed }) => [
                  styles.heroBackButton,
                  { top: insets.top + spacing.sm },
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <Ionicons name="arrow-back" size={20} color={colors.white} />
              </Pressable>
            </View>

            <View style={styles.contentCard}>
              <Text style={styles.title}>{post.title}</Text>

              <View style={styles.authorRow}>
                <Avatar name={post.author.name} uri={post.author.avatar} size={48} />
                <View style={styles.authorMeta}>
                  <Text style={styles.authorName}>{post.author.name}</Text>
                  <Text style={styles.authorTime}>{formatRelativeTime(post.created_at)}</Text>
                </View>
                <View style={styles.remainingPill}>
                  <Text style={styles.remainingText}>{formatTimeRemaining(post.expires_at)}</Text>
                </View>
              </View>

              <View style={styles.locationCard}>
                <View style={styles.locationLeft}>
                  <Feather name="map-pin" size={18} color={colors.primary} />
                  <View style={styles.locationTextWrap}>
                    <Text style={styles.locationLabel}>Pickup location</Text>
                    <Text style={styles.locationValue}>{post.location}</Text>
                  </View>
                </View>

                <Pressable
                  onPress={onOpenDirections}
                  style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Get directions"
                >
                  <Text style={styles.linkText}>Get Directions</Text>
                </Pressable>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoPill}>
                  <MaterialCommunityIcons name="silverware-fork-knife" size={16} color={colors.primary} />
                  <Text style={styles.infoPillText}>{post.food_type}</Text>
                </View>
                <View style={styles.infoPill}>
                  <MaterialCommunityIcons name="package-variant-closed" size={16} color={colors.primary} />
                  <Text style={styles.infoPillText}>{post.quantity}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{post.description}</Text>

              {dietaryTags.length > 0 ? (
                <>
                  <Text style={styles.sectionTitle}>Dietary tags</Text>
                  <View style={styles.tagsWrap}>
                    {dietaryTags.map((tag) => (
                      <View key={tag} style={styles.tagChip}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}

              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => toggleVote(post.id)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    post.upvotedByMe && styles.activeAction,
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={post.upvotedByMe ? 'arrow-up-bold-circle' : 'arrow-up-bold-circle-outline'}
                    size={20}
                    color={post.upvotedByMe ? colors.white : colors.primary}
                  />
                  <Text style={[styles.actionText, post.upvotedByMe && styles.activeActionText]}>
                    {post.upvotes}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => toggleSave(post.id)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    post.savedByMe && styles.savedAction,
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={post.savedByMe ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={post.savedByMe ? colors.white : colors.primary}
                  />
                  <Text style={[styles.actionText, post.savedByMe && styles.activeActionText]}>
                    Save
                  </Text>
                </Pressable>

                <Pressable onPress={onShare} style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <MaterialCommunityIcons name="share-variant-outline" size={20} color={colors.primary} />
                  <Text style={styles.actionText}>Share</Text>
                </Pressable>
              </View>

              {isOwner && (
                <Pressable
                  onPress={onMarkGone}
                  style={({ pressed }) => [styles.markGoneButton, pressed && styles.pressed]}
                >
                  <Text style={styles.markGoneText}>Mark as Gone</Text>
                </Pressable>
              )}

              <View style={styles.commentsHeader}>
                <Text style={styles.sectionTitle}>Comments</Text>
                <Text style={styles.commentsCount}>{post.comments.length}</Text>
              </View>

              {post.comments.length === 0 ? (
                <View style={styles.emptyComments}>
                  <MaterialCommunityIcons name="message-outline" size={28} color={colors.mediumGray} />
                  <Text style={styles.emptyCommentsText}>No comments yet. Ask a question or share an update.</Text>
                </View>
              ) : (
                post.comments.map((comment) => <CommentBubble key={comment.id} comment={comment} />)
              )}
            </View>
          </ScrollView>

          <View style={[styles.commentComposer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Ask a question or post an update..."
              placeholderTextColor={colors.mediumGray}
              style={styles.commentInput}
              multiline
              accessibilityLabel="Comment input"
            />
            <Pressable
              onPress={onSendComment}
              disabled={!commentText.trim()}
              style={({ pressed }) => [
                styles.sendButton,
                !commentText.trim() && styles.sendButtonDisabled,
                pressed && commentText.trim() && styles.pressed,
              ]}
            >
              <Ionicons name="send" size={18} color={colors.white} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { backgroundColor: colors.white, flex: 1 },
  heroImage: { backgroundColor: colors.border, height: 300, width: '100%' },
  heroBackButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(17,24,39,0.4)',
    borderRadius: radius.full,
    height: 40,
    justifyContent: 'center',
    left: spacing.md,
    position: 'absolute',
    width: 40,
  },
  contentCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    marginTop: -24,
    padding: spacing.md,
  },
  title: { ...typography.h2, marginBottom: spacing.md },
  authorRow: { alignItems: 'center', flexDirection: 'row', marginBottom: spacing.md },
  authorMeta: { flex: 1, marginLeft: spacing.sm },
  authorName: { ...typography.body, color: colors.text, fontWeight: '700' },
  authorTime: { ...typography.caption, marginTop: spacing.xs },
  remainingPill: {
    backgroundColor: '#EFF6FF',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  remainingText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  locationCard: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  locationLeft: { alignItems: 'center', flexDirection: 'row', flex: 1 },
  locationTextWrap: { marginLeft: spacing.sm, flex: 1 },
  locationLabel: { ...typography.caption, color: colors.mediumGray },
  locationValue: { ...typography.bodySmall, color: colors.text, fontWeight: '600', marginTop: spacing.xs },
  linkButton: { paddingLeft: spacing.sm },
  linkText: { ...typography.bodySmall, color: colors.primary, fontWeight: '700' },
  infoRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  infoPill: {
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: radius.full,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  infoPillText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  sectionTitle: { ...typography.h3, marginBottom: spacing.sm },
  description: { ...typography.body, marginBottom: spacing.md },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  tagChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tagText: { ...typography.caption, color: colors.text, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  actionButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  activeAction: { backgroundColor: colors.success, borderColor: colors.success },
  savedAction: { backgroundColor: colors.primary, borderColor: colors.primary },
  actionText: { ...typography.bodySmall, color: colors.primary, fontWeight: '700' },
  activeActionText: { color: colors.white },
  markGoneButton: {
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: radius.md,
    justifyContent: 'center',
    marginBottom: spacing.lg,
    minHeight: 48,
  },
  markGoneText: { ...typography.button, fontWeight: '700' },
  commentsHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  commentsCount: { ...typography.bodySmall, color: colors.mediumGray, fontWeight: '700' },
  emptyComments: { alignItems: 'center', backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.lg },
  emptyCommentsText: { ...typography.bodySmall, marginTop: spacing.sm, textAlign: 'center' },
  commentComposer: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  commentInput: {
    ...typography.bodySmall,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    color: colors.text,
    flex: 1,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  sendButtonDisabled: { backgroundColor: colors.mediumGray },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
