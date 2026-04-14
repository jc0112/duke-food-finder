import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '../theme';
import { ProfileStackParamList } from '../types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Settings'>;

function SettingToggleRow({
  icon,
  label,
  description,
  value,
  onValueChange,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  description: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
      <View style={styles.rowTextWrap}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D1D5DB', true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );
}

export function SettingsScreen({ navigation }: Props) {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [locationAlerts, setLocationAlerts] = useState(true);
  const [upvoteNotifications, setUpvoteNotifications] = useState(false);
  const [shareLocation, setShareLocation] = useState(true);
  const [anonymousPosting, setAnonymousPosting] = useState(false);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
      <SettingToggleRow
        icon="bell-outline"
        label="Push notifications"
        description="Receive alerts about new food posts"
        value={pushNotifications}
        onValueChange={setPushNotifications}
      />
      <SettingToggleRow
        icon="map-marker-outline"
        label="Location alerts"
        description="Get notified when food is posted nearby"
        value={locationAlerts}
        onValueChange={setLocationAlerts}
      />
      <SettingToggleRow
        icon="thumb-up-outline"
        label="Upvote notifications"
        description="Know when someone upvotes your posts"
        value={upvoteNotifications}
        onValueChange={setUpvoteNotifications}
      />

      <Text style={styles.sectionTitle}>PRIVACY</Text>
      <SettingToggleRow
        icon="web"
        label="Share my location"
        description="Allow app to access your location"
        value={shareLocation}
        onValueChange={setShareLocation}
      />
      <SettingToggleRow
        icon="incognito"
        label="Anonymous posting"
        description="Post without showing your name"
        value={anonymousPosting}
        onValueChange={setAnonymousPosting}
      />

      <Text style={styles.sectionTitle}>APP</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Language</Text>
        <Text style={styles.infoValue}>English (US)</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>App version</Text>
        <Text style={styles.infoValue}>1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: colors.primary,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.white,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.mediumGray,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  row: {
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowTextWrap: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.md,
  },
  rowLabel: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  rowDescription: {
    ...typography.caption,
    color: colors.mediumGray,
    marginTop: spacing.xs,
  },
  infoRow: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  infoValue: {
    ...typography.caption,
    color: colors.mediumGray,
    marginTop: spacing.xs,
  },
});