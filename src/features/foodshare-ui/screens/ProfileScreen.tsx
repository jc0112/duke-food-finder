import React, { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';

import { Avatar } from '../components/Avatar';
import { currentUser } from '../mockData';
import { colors, radius, spacing, typography } from '../theme';
import { Post, ProfileStackParamList } from '../types';
import { usePostsStore } from '../store/usePostsStore';
import { useAuth } from '../../../auth/AuthProvider';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

const DUKE_LOGOUT_URL = 'https://oauth.oit.duke.edu/oidc/logout.jsp';

function MenuRow({
  icon,
  label,
  value,
  onPress,
  destructive = false,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value?: number;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={22}
        color={destructive ? colors.error : colors.primary}
      />
      <Text style={[styles.menuLabel, destructive && { color: colors.error }]}>{label}</Text>
      {typeof value === 'number' ? <Text style={styles.menuValue}>{value}</Text> : null}
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.mediumGray} />
    </Pressable>
  );
}

function isMyPost(post: Post, userId: string, email?: string | null) {
  if (post.user_id === userId) {
    return true;
  }

  if (email && post.author.email?.toLowerCase() === email.toLowerCase()) {
    return true;
  }

  return false;
}

export function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const posts = usePostsStore((state) => state.posts);

  const profileUser = {
    id: user?.id ?? currentUser.id,
    name: user?.name ?? currentUser.name,
    email: user?.email ?? currentUser.email,
    avatar: user?.avatar ?? currentUser.avatar,
  };

  const myPosts = useMemo(
    () => posts.filter((post) => isMyPost(post, profileUser.id, profileUser.email)),
    [posts, profileUser.email, profileUser.id],
  );

  const savedPosts = useMemo(
    () => posts.filter((post) => post.savedByMe),
    [posts],
  );

  const totalUpvotes = useMemo(
    () => myPosts.reduce((sum, post) => sum + post.upvotes, 0),
    [myPosts],
  );

  async function handleLogout() {
    try {
      await logout();

      setTimeout(() => {
        WebBrowser.openBrowserAsync(DUKE_LOGOUT_URL).catch(() => {});
      }, 300);
    } catch (error) {
      console.error('Logout failed', error);
      Alert.alert('Logout failed', 'Please try again.');
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.pageTitle}>Profile</Text>

        <View style={styles.headerCard}>
          <Avatar name={profileUser.name} uri={profileUser.avatar} size={96} />
          <Text style={styles.name}>{profileUser.name}</Text>
          <Text style={styles.email}>{profileUser.email}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{myPosts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{totalUpvotes}</Text>
              <Text style={styles.statLabel}>Upvotes</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{savedPosts.length}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuCard}>
          <MenuRow
            icon="silverware-fork-knife"
            label="My posts"
            value={myPosts.length}
            onPress={() => navigation.navigate('PostsList', { mode: 'mine' })}
          />
          <MenuRow
            icon="bookmark-outline"
            label="Saved posts"
            value={savedPosts.length}
            onPress={() => navigation.navigate('PostsList', { mode: 'saved' })}
          />
          <MenuRow
            icon="cog-outline"
            label="Settings"
            onPress={() => navigation.navigate('Settings')}
          />
          <MenuRow
            icon="logout"
            label="Log out"
            onPress={handleLogout}
            destructive
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  pageTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.md,
  },
  headerCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  name: {
    ...typography.h3,
    color: colors.white,
    marginTop: spacing.md,
  },
  email: {
    ...typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  statBlock: {
    alignItems: 'center',
    minWidth: 72,
  },
  statValue: {
    ...typography.h3,
    color: colors.white,
  },
  statLabel: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: spacing.md,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  menuRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    marginLeft: spacing.md,
  },
  menuValue: {
    ...typography.bodySmall,
    color: colors.mediumGray,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  pressed: {
    opacity: 0.9,
    backgroundColor: '#F9FAFB',
  },
});
