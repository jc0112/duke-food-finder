import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

import { useAuth } from '../../../auth/AuthProvider';
import { fetchNearbyPostsSince } from '../../../services/postsService';
import { useNotificationsStore } from '../store/useNotificationsStore';

const POLL_INTERVAL_MS = 30_000;  // poll every 30 seconds
const NEARBY_RADIUS_KM = 0.5;     // 500m radius
const LAST_CHECK_KEY = 'foodshare.lastNearbyCheck';

export function useNearbyFoodPoller() {
  const { user } = useAuth();
  const addNotification = useNotificationsStore((s) => s.addNotification);

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        // Check location permission — don't ask repeatedly if denied
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== 'granted') return;

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const { latitude, longitude } = loc.coords;

        const lastCheck = await AsyncStorage.getItem(LAST_CHECK_KEY);
        const now = new Date().toISOString();

        // First ever run: set the baseline timestamp and skip.
        // This prevents spamming notifications for all existing posts on launch.
        if (!lastCheck) {
          await AsyncStorage.setItem(LAST_CHECK_KEY, now);
          return;
        }

        // Save the new timestamp before fetching so we never double-count
        // even if the app is killed mid-request.
        await AsyncStorage.setItem(LAST_CHECK_KEY, now);

        const nearbyPosts = await fetchNearbyPostsSince(
          lastCheck,
          latitude,
          longitude,
          NEARBY_RADIUS_KM,
        );

        if (cancelled) return;

        for (const post of nearbyPosts) {
          // Don't notify users about their own posts
          if (user && post.user_id === user.id) continue;

          addNotification({
            type: 'nearby_food',
            message: `${post.title} is available nearby — ${post.location}`,
            user_id: post.user_id,
            post_id: post.id,
          });
        }
      } catch (error) {
        // Silently swallow errors — a failed poll should never crash the app
        console.warn('[NearbyPoller] poll failed:', error);
      }
    };

    // Run immediately on mount, then on the interval
    poll();
    const intervalId = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [addNotification]);
}
