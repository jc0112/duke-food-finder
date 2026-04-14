import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';

import { useAuth } from '../../../auth/AuthProvider';
import { currentUser } from '../mockData';
import { usePostsStore } from '../store/usePostsStore';
import { colors, radius, spacing, typography } from '../theme';
import { CreatePostInput, FoodType, User } from '../types';
import { uploadImage } from '../../../services/postsService';

const FOOD_TYPES: Exclude<FoodType, 'All'>[] = [
  'Pizza',
  'Snacks',
  'Meals',
  'Desserts',
  'Drinks',
  'Other',
];

const QUANTITY_OPTIONS = ['1-10 servings', '10-25', '25-50', '50+'];

type CampusLocation = {
  label: string;
  aliases?: string[];
  // Hardcoded coordinates — avoids relying on the native geocoder (unreliable on iOS simulator)
  latitude: number;
  longitude: number;
};

type ResolvedLocation = {
  latitude: number;
  longitude: number;
  displayLocation: string;
};

const DUKE_LOCATION_OPTIONS: CampusLocation[] = [
  { label: 'Fitzpatrick Building',           aliases: ['Fitz', 'Fizt', 'Fitzpatrick'],                    latitude: 36.0017, longitude: -78.9400 },
  { label: 'Brodhead Center',                aliases: ['Brodhead'],                                        latitude: 36.0017, longitude: -78.9391 },
  { label: 'Bryan Center',                   aliases: ['Bryan'],                                           latitude: 36.0020, longitude: -78.9387 },
  { label: 'Perkins Library',                aliases: ['Perkins'],                                         latitude: 36.0020, longitude: -78.9381 },
  { label: 'Bostock Library',                aliases: ['Bostock'],                                         latitude: 36.0021, longitude: -78.9379 },
  { label: 'Rubenstein Library',             aliases: ['Rubenstein'],                                      latitude: 36.0023, longitude: -78.9380 },
  { label: 'West Union',                     aliases: ['WU'],                                              latitude: 36.0012, longitude: -78.9388 },
  { label: 'Penn Pavilion',                  aliases: ['Penn'],                                            latitude: 36.0015, longitude: -78.9384 },
  { label: 'Gross Hall',                     aliases: ['Gross'],                                           latitude: 36.0038, longitude: -78.9435 },
  { label: 'Wilkinson Building',             aliases: ['Wilkinson'],                                       latitude: 36.0024, longitude: -78.9397 },
  { label: 'Teer Building',                  aliases: ['Teer'],                                            latitude: 36.0026, longitude: -78.9401 },
  { label: 'Schiciano Auditorium',           aliases: ['Schiciano'],                                       latitude: 36.0021, longitude: -78.9402 },
  { label: 'French Family Science Center',   aliases: ['French Science Center', 'FFSC'],                   latitude: 36.0024, longitude: -78.9374 },
  { label: 'Hudson Hall',                    aliases: ['Hudson'],                                          latitude: 36.0022, longitude: -78.9409 },
  { label: 'LSRC',                           aliases: ['Levine Science Research Center', 'Levine Center'], latitude: 36.0031, longitude: -78.9424 },
  { label: 'Duke Chapel',                    aliases: ['Chapel'],                                          latitude: 36.0022, longitude: -78.9390 },
  { label: 'Page Auditorium',                aliases: ['Page'],                                            latitude: 36.0023, longitude: -78.9386 },
  { label: 'Cameron Indoor Stadium',         aliases: ['Cameron'],                                         latitude: 36.0016, longitude: -78.9413 },
  { label: 'Wilson Recreation Center',       aliases: ['Wilson Gym', 'Wilson Rec'],                        latitude: 36.0010, longitude: -78.9420 },
  { label: 'Karsh Alumni and Visitors Center', aliases: ['Karsh'],                                         latitude: 36.0009, longitude: -78.9381 },
  { label: 'Sanford School of Public Policy', aliases: ['Sanford'],                                        latitude: 36.0027, longitude: -78.9364 },
  { label: 'Fuqua School of Business',       aliases: ['Fuqua'],                                           latitude: 36.0019, longitude: -78.9357 },
];

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isSubsequence(needle: string, haystack: string) {
  let i = 0;
  let j = 0;

  while (i < needle.length && j < haystack.length) {
    if (needle[i] === haystack[j]) {
      i += 1;
    }
    j += 1;
  }

  return i === needle.length;
}

function damerauLevenshtein(a: string, b: string) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 0; i < rows; i += 1) {
    dp[i][0] = i;
  }

  for (let j = 0; j < cols; j += 1) {
    dp[0][j] = j;
  }

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );

      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[a.length][b.length];
}

function scoreCampusLocation(query: string, option: CampusLocation) {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return -1;
  }

  const candidates = [option.label, ...(option.aliases ?? [])];
  let bestScore = -1;

  for (const candidate of candidates) {
    const normalizedCandidate = normalizeText(candidate);
    if (!normalizedCandidate) {
      continue;
    }

    if (normalizedCandidate.startsWith(normalizedQuery)) {
      bestScore = Math.max(bestScore, 120 - (normalizedCandidate.length - normalizedQuery.length));
    }

    if (normalizedCandidate.includes(normalizedQuery)) {
      bestScore = Math.max(bestScore, 100 - normalizedCandidate.indexOf(normalizedQuery));
    }

    const tokens = candidate.toLowerCase().split(/\s+/).map(normalizeText);
    if (tokens.some((token) => token.startsWith(normalizedQuery))) {
      bestScore = Math.max(bestScore, 110);
    }

    if (isSubsequence(normalizedQuery, normalizedCandidate)) {
      bestScore = Math.max(bestScore, 70);
    }

    const prefix = normalizedCandidate.slice(0, Math.max(normalizedQuery.length, 4));
    if (damerauLevenshtein(normalizedQuery, prefix) <= 1) {
      bestScore = Math.max(bestScore, 115);
    }
  }

  return bestScore;
}

function formatAddress(address?: Location.LocationGeocodedAddress | null) {
  if (!address) {
    return '';
  }

  const streetLine = [address.streetNumber, address.street].filter(Boolean).join(' ');

  return [
    address.name,
    streetLine,
    address.city,
    address.region,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(', ');
}

function buildDisplayLocation(prefix: string | null, resolvedAddress: string, fallback: string) {
  const normalizedPrefix = prefix?.trim();
  const normalizedAddress = resolvedAddress.trim();

  if (normalizedPrefix && normalizedAddress) {
    const lowerPrefix = normalizedPrefix.toLowerCase();
    const lowerAddress = normalizedAddress.toLowerCase();
    if (lowerAddress.includes(lowerPrefix)) {
      return resolvedAddress;
    }
    return `${normalizedPrefix}, ${resolvedAddress}`;
  }

  return normalizedAddress || normalizedPrefix || fallback;
}

export function PostComposerScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { user } = useAuth();
  const addPost = usePostsStore((state) => state.addPost);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [foodType, setFoodType] = useState<Exclude<FoodType, 'All'>>('Meals');
  const [quantity, setQuantity] = useState('1-10 servings');
  const [locationName, setLocationName] = useState('');
  const [resolvedLocationText, setResolvedLocationText] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [imageUri, setImageUri] = useState('');
  const [posting, setPosting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const query = locationName.trim();
    if (query.length < 2) {
      return [];
    }

    return DUKE_LOCATION_OPTIONS
      .map((option) => ({ option, score: scoreCampusLocation(query, option) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((item) => item.option);
  }, [locationName]);

  const canSubmit = useMemo(
    () =>
      title.trim().length > 2 &&
      description.trim().length > 5 &&
      locationName.trim().length > 1 &&
      imageUri.trim().length > 0,
    [description, imageUri, locationName, title],
  );

  const closeComposer = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    const parentNavigation = navigation.getParent();
    if (parentNavigation) {
      parentNavigation.navigate('FeedTab');
    }
  };

  const imagePickerOptions = {
    mediaTypes: ['images'] as ImagePicker.MediaType[],
    quality: 0.8,
    allowsEditing: true,
    aspect: [4, 3] as [number, number],
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo permission needed', 'Please allow photo access to upload a food image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync(imagePickerOptions);

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera permission needed', 'Please allow camera access to take a food photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync(imagePickerOptions);

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const resolveAddressToCoordinates = async (
    query: string,
    prefix?: string | null,
  ): Promise<ResolvedLocation | null> => {
    const trimmed = query.trim();
    if (!trimmed) {
      Alert.alert('Add a location', 'Type a building name or address first.');
      return null;
    }

    try {
      setResolvingAddress(true);
      const matches = await Location.geocodeAsync(trimmed);
      const firstMatch = matches[0];

      if (!firstMatch) {
        Alert.alert(
          'Address not found',
          'We could not resolve that address. Try choosing a suggestion or typing a more complete address.',
        );
        return null;
      }

      let displayLocation = trimmed;

      try {
        const reverse = await Location.reverseGeocodeAsync({
          latitude: firstMatch.latitude,
          longitude: firstMatch.longitude,
        });
        const prettyAddress = formatAddress(reverse[0]);
        displayLocation = buildDisplayLocation(prefix ?? null, prettyAddress, trimmed);
      } catch {
        displayLocation = prefix ? `${prefix}, ${trimmed}` : trimmed;
      }

      return {
        latitude: firstMatch.latitude,
        longitude: firstMatch.longitude,
        displayLocation,
      };
    } catch {
      Alert.alert(
        'Address search unavailable',
        'The device geocoder could not resolve that address right now. Try again or choose a campus suggestion.',
      );
      return null;
    } finally {
      setResolvingAddress(false);
    }
  };

  const applyResolvedLocation = (resolved: ResolvedLocation) => {
    setLatitude(resolved.latitude);
    setLongitude(resolved.longitude);
    setLocationName(resolved.displayLocation);
    setResolvedLocationText(resolved.displayLocation);
    setShowSuggestions(false);
  };

  const selectCampusSuggestion = (option: CampusLocation) => {
    // Use hardcoded coordinates — avoids the native geocoder which is
    // unreliable on the iOS simulator and slow on real devices.
    applyResolvedLocation({
      latitude: option.latitude,
      longitude: option.longitude,
      displayLocation: option.label,
    });
  };

  const searchTypedAddress = async () => {
    const resolved = await resolveAddressToCoordinates(locationName);
    if (resolved) {
      applyResolvedLocation(resolved);
    }
  };

  const useCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Location permission needed', 'Enable location access to use your current position.');
      return;
    }

    const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const coords = current.coords;

    let finalLocation = 'Current location';

    try {
      const reverse = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
      const pretty = formatAddress(reverse[0]);
      if (pretty) {
        finalLocation = pretty;
      }
    } catch {
      finalLocation = 'Current location';
    }

    applyResolvedLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
      displayLocation: finalLocation,
    });
  };

  const openInGoogleMaps = async () => {
    const destination =
      locationName.trim() ||
      (latitude !== null && longitude !== null ? `${latitude},${longitude}` : '');

    if (!destination) {
      Alert.alert('Add a destination', 'Choose or resolve a location first.');
      return;
    }

    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to open Maps', 'Please make sure Google Maps or a browser is available on this device.');
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setFoodType('Meals');
    setQuantity('1-10 servings');
    setLocationName('');
    setResolvedLocationText('');
    setLatitude(null);
    setLongitude(null);
    setImageUri('');
    setShowSuggestions(false);
  };

  const submitPost = async () => {
    if (!canSubmit) {
      Alert.alert('Missing info', 'Please add an image, title, description, and location before posting.');
      return;
    }

    let finalLatitude = latitude;
    let finalLongitude = longitude;
    let finalLocation = locationName.trim();

    if (finalLatitude === null || finalLongitude === null) {
      const resolved = await resolveAddressToCoordinates(locationName);
      if (!resolved) {
        return;
      }
      finalLatitude = resolved.latitude;
      finalLongitude = resolved.longitude;
      finalLocation = resolved.displayLocation;
      applyResolvedLocation(resolved);
    }

    const author: User = user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar ?? null,
          created_at: new Date().toISOString(),
        }
      : currentUser;

    setPosting(true);

    try {
      // Upload the local image to Firebase Storage first, get back a permanent URL.
      setUploadingImage(true);
      let remoteImageUrl: string;
      try {
        remoteImageUrl = await uploadImage(imageUri);
      } catch {
        Alert.alert('Upload failed', 'Could not upload your photo. Please try again.');
        return;
      } finally {
        setUploadingImage(false);
      }

      const payload: CreatePostInput = {
        title,
        description,
        food_type: foodType,
        quantity,
        location: finalLocation,
        latitude: finalLatitude,
        longitude: finalLongitude,
        image_url: remoteImageUrl,
        user_id: author.id,
        author,
      };

      await addPost(payload);
      resetForm();
      Alert.alert('Posted', 'Your food post is now live in the feed and on the map.', [
        {
          text: 'OK',
          onPress: () => {
            const parentNavigation = navigation.getParent();
            if (parentNavigation) {
              parentNavigation.navigate('FeedTab');
            }
          },
        },
      ]);
    } catch {
      Alert.alert('Post failed', 'Could not save your post. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const onChangeLocationText = (text: string) => {
    setLocationName(text);
    setShowSuggestions(true);

    if (text !== resolvedLocationText) {
      setLatitude(null);
      setLongitude(null);
      setResolvedLocationText('');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerRow}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>Post Food</Text>
              <Text style={styles.subtitle}>Share food with a photo, pickup location, and details.</Text>
            </View>
            <Pressable onPress={closeComposer} style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
              <MaterialCommunityIcons name="close" size={22} color={colors.primary} />
            </Pressable>
          </View>

          <Pressable style={({ pressed }) => [styles.imagePicker, pressed && styles.pressed]} onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} contentFit="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <MaterialCommunityIcons name="image-plus" size={40} color={colors.primary} />
                <Text style={styles.imagePlaceholderTitle}>Add a food photo</Text>
                <Text style={styles.imagePlaceholderText}>Choose from your library or take a new photo</Text>
              </View>
            )}
          </Pressable>

          <View style={styles.photoButtonsRow}>
            <Pressable onPress={pickImage} style={styles.secondaryButton}>
              <MaterialCommunityIcons name="image-outline" size={18} color={colors.primary} />
              <Text style={styles.secondaryButtonText}>Choose Photo</Text>
            </Pressable>
            <Pressable onPress={takePhoto} style={styles.secondaryButton}>
              <MaterialCommunityIcons name="camera-outline" size={18} color={colors.primary} />
              <Text style={styles.secondaryButtonText}>Take Photo</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Title</Text>
            <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Ex: Free pizza in Bryan Center" />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              style={[styles.input, styles.textArea]}
              placeholder="Add pickup notes, leftovers amount, or timing"
              multiline
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Food Type</Text>
            <View style={styles.chipsWrap}>
              {FOOD_TYPES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setFoodType(item)}
                  style={[styles.chip, foodType === item && styles.chipActive]}
                >
                  <Text style={[styles.chipText, foodType === item && styles.chipTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Quantity</Text>
            <View style={styles.chipsWrap}>
              {QUANTITY_OPTIONS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setQuantity(item)}
                  style={[styles.chip, quantity === item && styles.chipActive]}
                >
                  <Text style={[styles.chipText, quantity === item && styles.chipTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Pickup Location</Text>
            <TextInput
              value={locationName}
              onChangeText={onChangeLocationText}
              onFocus={() => setShowSuggestions(true)}
              style={styles.input}
              placeholder="Type Fitz, Bryan, Perkins, or a full street address"
              autoCapitalize="words"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>
              Start typing a Duke building or a full address. Pick a suggestion, or tap Search Typed Address.
            </Text>

            {showSuggestions && suggestions.length > 0 ? (
              <View style={styles.suggestionsCard}>
                {suggestions.map((option) => (
                  <Pressable key={option.label} onPress={() => selectCampusSuggestion(option)} style={styles.suggestionRow}>
                    <MaterialCommunityIcons name="map-marker-outline" size={18} color={colors.primary} />
                    <View style={styles.suggestionTextWrap}>
                      <Text style={styles.suggestionTitle}>{option.label}</Text>
                      <Text style={styles.suggestionSubtitle}>Duke University, Durham, NC</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.locationButtonsRow}>
              <Pressable onPress={useCurrentLocation} style={styles.secondaryButton}>
                <MaterialCommunityIcons name="crosshairs-gps" size={18} color={colors.primary} />
                <Text style={styles.secondaryButtonText}>Use Current Location</Text>
              </Pressable>
              <Pressable onPress={searchTypedAddress} style={styles.secondaryButton} disabled={resolvingAddress}>
                <MaterialCommunityIcons name="magnify" size={18} color={colors.primary} />
                <Text style={styles.secondaryButtonText}>{resolvingAddress ? 'Searching...' : 'Search Typed Address'}</Text>
              </Pressable>
              <Pressable onPress={openInGoogleMaps} style={styles.secondaryButton}>
                <MaterialCommunityIcons name="google-maps" size={18} color={colors.primary} />
                <Text style={styles.secondaryButtonText}>Open in Google Maps</Text>
              </Pressable>
            </View>

            {latitude !== null && longitude !== null ? (
              <Text style={styles.coordinateText}>
                Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </Text>
            ) : null}
          </View>

          <Pressable
            disabled={!canSubmit || posting}
            onPress={submitPost}
            style={[styles.postButton, (!canSubmit || posting) && styles.postButtonDisabled]}
          >
            <Text style={styles.postButtonText}>
              {uploadingImage ? 'Uploading photo…' : posting ? 'Posting…' : 'Post Food'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerTextWrap: { flex: 1, paddingRight: spacing.md },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.bodySmall, marginTop: spacing.xs },
  closeButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  imagePicker: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  previewImage: { height: 220, width: '100%' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', minHeight: 220, padding: spacing.lg },
  imagePlaceholderTitle: { ...typography.bodyLarge, color: colors.text, fontWeight: '700', marginTop: spacing.sm },
  imagePlaceholderText: { ...typography.bodySmall, textAlign: 'center', marginTop: spacing.xs },
  photoButtonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  label: { ...typography.bodySmall, color: colors.text, fontWeight: '700', marginBottom: spacing.sm },
  input: {
    ...typography.body,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  helperText: { ...typography.caption, color: colors.mediumGray, marginTop: spacing.xs },
  chip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.bodySmall, color: colors.primary, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  suggestionsCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  suggestionRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  suggestionTextWrap: { flex: 1 },
  suggestionTitle: { ...typography.bodySmall, color: colors.text, fontWeight: '700' },
  suggestionSubtitle: { ...typography.caption, color: colors.mediumGray, marginTop: 2 },
  locationButtonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryButtonText: { ...typography.bodySmall, color: colors.primary, fontWeight: '700' },
  coordinateText: { ...typography.caption, marginTop: spacing.sm },
  postButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 52,
  },
  postButtonDisabled: { backgroundColor: colors.mediumGray },
  postButtonText: { ...typography.button, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
