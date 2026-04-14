import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';

import { colors, radius, shadows, spacing, typography } from '../../foodshare-ui/theme';
import { MapStackParamList, Post } from '../../foodshare-ui/types';
import { usePostsStore } from '../../foodshare-ui/store/usePostsStore';
import { PostPreviewCard } from '../components/PostPreviewCard';
import { DUKE_CAMPUS_REGION, FOOD_TYPE_COLORS, FOOD_TYPE_EMOJI } from '../constants';

type Props = NativeStackScreenProps<MapStackParamList, 'Map'>;

export function MapScreen({ navigation }: Props) {
  const mapRef = useRef<MapView>(null);

  const posts = usePostsStore((state) => state.posts);
  const hydrated = usePostsStore((state) => state.hydrated);

  const [searchText, setSearchText] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: selectedPost ? 0 : 300,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [selectedPost, slideAnim]);

  const requestLocationAndCenter = useCallback(async () => {
    setLocationLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Enable location access in Settings to center the map on your position.',
          [{ text: 'OK' }],
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };

      setUserLocation(coords);

      mapRef.current?.animateToRegion(
        {
          ...coords,
          latitudeDelta: 0.012,
          longitudeDelta: 0.012,
        },
        600,
      );
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get your current location.');
    } finally {
      setLocationLoading(false);
    }
  }, []);

  const handlePinPress = useCallback((post: Post) => {
    setSelectedPost(post);

    mapRef.current?.animateToRegion(
      {
        latitude: post.latitude - 0.002,
        longitude: post.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      400,
    );
  }, []);

  const handleDismiss = useCallback(() => {
    setSelectedPost(null);
  }, []);

  const handleViewDetails = useCallback(() => {
    if (!selectedPost) return;
    navigation.navigate('PostDetail', { post: selectedPost });
  }, [navigation, selectedPost]);

  const handleMapPress = useCallback(() => {
    if (selectedPost) {
      setSelectedPost(null);
    }
  }, [selectedPost]);

  const handlePostPress = useCallback(() => {
    const parentNavigation = navigation.getParent() as NavigationProp<ParamListBase> | undefined;

    if (parentNavigation) {
      parentNavigation.navigate('PostTab');
    } else {
      Alert.alert('Navigation Error', 'Unable to open the post page.');
    }
  }, [navigation]);

  const activePosts = useMemo(
    () => posts.filter((p) => p.isActive !== false),
    [posts],
  );

  const visiblePosts = searchText.trim()
    ? activePosts.filter(
        (p) =>
          p.title.toLowerCase().includes(searchText.toLowerCase()) ||
          p.location.toLowerCase().includes(searchText.toLowerCase()) ||
          p.food_type.toLowerCase().includes(searchText.toLowerCase()),
      )
    : activePosts;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={DUKE_CAMPUS_REGION}
        showsUserLocation={userLocation !== null}
        showsMyLocationButton={false}
        onPress={handleMapPress}
      >
        {visiblePosts.map((post) => {
          const isSelected = selectedPost?.id === post.id;
          const pinColor = FOOD_TYPE_COLORS[post.food_type] ?? colors.mediumGray;
          const emoji = FOOD_TYPE_EMOJI[post.food_type] ?? '🍽️';

          return (
            <Marker
              key={post.id}
              coordinate={{ latitude: post.latitude, longitude: post.longitude }}
              onPress={() => handlePinPress(post)}
              anchor={{ x: 0.5, y: 1 }}
              zIndex={isSelected ? 1 : 0}
            >
              <View style={[styles.pin, { borderColor: pinColor }, isSelected && styles.pinSelected]}>
                <View style={[styles.pinInner, { backgroundColor: pinColor }]}>
                  <Text style={styles.pinEmoji}>{emoji}</Text>
                </View>
                <View
                  style={[
                    styles.pinTail,
                    { borderTopColor: isSelected ? colors.accent : pinColor },
                  ]}
                />
              </View>
            </Marker>
          );
        })}
      </MapView>

      <SafeAreaView edges={['top']} style={styles.topOverlay} pointerEvents="box-none">
        <View style={[styles.searchContainer, shadows.elevated]}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.mediumGray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search food, location…"
            placeholderTextColor={colors.mediumGray}
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Search food posts"
          />
          {searchText.length > 0 && (
            <Pressable onPress={() => setSearchText('')} accessibilityLabel="Clear search">
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.mediumGray} />
            </Pressable>
          )}
        </View>

        {searchText.trim().length > 0 && (
          <View style={styles.searchResultBadge}>
            <Text style={styles.searchResultText}>
              {visiblePosts.length} result{visiblePosts.length !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </SafeAreaView>

      {!hydrated && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.loadingCard}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Loading food posts…</Text>
          </View>
        </View>
      )}

      <SafeAreaView edges={['bottom']} style={styles.bottomControls} pointerEvents="box-none">
        <View style={styles.controlsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.circleButton,
              shadows.card,
              pressed && styles.pressed,
            ]}
            onPress={requestLocationAndCenter}
            accessibilityRole="button"
            accessibilityLabel="Center map on my location"
          >
            {locationLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <MaterialCommunityIcons
                name="crosshairs-gps"
                size={22}
                color={userLocation ? colors.primary : colors.mediumGray}
              />
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.fab, shadows.elevated, pressed && styles.pressed]}
            onPress={handlePostPress}
            accessibilityRole="button"
            accessibilityLabel="Post new food"
          >
            <MaterialCommunityIcons name="plus" size={28} color={colors.white} />
          </Pressable>
        </View>
      </SafeAreaView>

      <Animated.View
        style={[styles.previewContainer, { transform: [{ translateY: slideAnim }] }]}
        pointerEvents={selectedPost ? 'auto' : 'none'}
      >
        {selectedPost && (
          <PostPreviewCard
            post={selectedPost}
            onViewDetails={handleViewDetails}
            onDismiss={handleDismiss}
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  topOverlay: {
    left: 0,
    paddingHorizontal: spacing.md,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  searchContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.full,
    flexDirection: 'row',
    gap: spacing.sm,
    height: 48,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  searchResultBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  searchResultText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    gap: spacing.sm,
    padding: spacing.lg,
    ...({
      shadowColor: '#111827',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    } as any),
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.primary,
  },

  pin: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 2,
    padding: 2,
  },
  pinSelected: {
    borderColor: colors.accent,
    transform: [{ scale: 1.2 }],
  },
  pinInner: {
    alignItems: 'center',
    borderRadius: radius.sm,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  pinEmoji: {
    fontSize: 20,
  },
  pinTail: {
    borderLeftColor: 'transparent',
    borderLeftWidth: 6,
    borderRightColor: 'transparent',
    borderRightWidth: 6,
    borderTopWidth: 8,
    height: 0,
    width: 0,
  },

  bottomControls: {
    bottom: 0,
    position: 'absolute',
    right: 0,
  },
  controlsRow: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: spacing.md,
    paddingBottom: spacing.xl,
    paddingRight: spacing.md,
  },
  circleButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.full,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },

  previewContainer: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
});