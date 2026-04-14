import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useNotificationsStore } from '../store/useNotificationsStore';
import { getPostById } from '../store/usePostsStore';
import { fetchPostById } from '../../../services/postsService';
import { colors, radius, spacing, typography } from '../theme';
import { notificationMeta } from '../utils';

const BANNER_VISIBLE_MS = 4000;
const SLIDE_HIDDEN = -140;

export function NotificationBanner() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const pendingBanner = useNotificationsStore((s) => s.pendingBanner);
  const dismissBanner = useNotificationsStore((s) => s.dismissBanner);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);

  const translateY = useRef(new Animated.Value(SLIDE_HIDDEN)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slideOut = () => {
    Animated.timing(translateY, {
      toValue: SLIDE_HIDDEN,
      duration: 280,
      useNativeDriver: true,
    }).start(() => dismissBanner());
  };

  useEffect(() => {
    if (!pendingBanner) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    Animated.spring(translateY, {
      toValue: 0,
      bounciness: 5,
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(slideOut, BANNER_VISIBLE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBanner?.id]);

  if (!pendingBanner) return null;

  const meta = notificationMeta(pendingBanner.type);

  const onOpen = async () => {
    if (!pendingBanner.read) {
      await markAsRead(pendingBanner.id);
    }

    if (!pendingBanner.post_id) {
      slideOut();
      return;
    }

    const post = getPostById(pendingBanner.post_id) ?? await fetchPostById(pendingBanner.post_id);
    slideOut();

    if (!post) return;

    navigation.navigate('FeedTab', {
      screen: 'PostDetail',
      params: { post },
    });
  };

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          top: insets.top + spacing.sm,
          transform: [{ translateY }],
        },
      ]}
    >
      <Pressable onPress={onOpen} style={styles.mainPressable}>
        <View style={[styles.iconWrap, { backgroundColor: `${meta.iconColor}18` }]}>
          <MaterialCommunityIcons name={meta.icon} size={20} color={meta.iconColor} />
        </View>

        <Text style={styles.message} numberOfLines={2}>
          {pendingBanner.message}
        </Text>
      </Pressable>

      <Pressable onPress={slideOut} hitSlop={12} style={styles.closeButton}>
        <MaterialCommunityIcons name="close" size={18} color={colors.mediumGray} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    elevation: 10,
    flexDirection: 'row',
    left: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    position: 'absolute',
    right: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    zIndex: 9999,
  },
  mainPressable: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.full,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  message: {
    ...typography.bodySmall,
    color: colors.text,
    flex: 1,
    fontWeight: '600',
  },
  closeButton: {
    padding: spacing.xs,
  },
});
