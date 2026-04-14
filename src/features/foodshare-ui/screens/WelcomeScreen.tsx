import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../theme';

type Props = {
  onGetStarted: () => void;
};

function FeatureRow({
  icon,
  title,
  description,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  description: string;
}) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.iconWrap}>
        <Feather name={icon} size={18} color={colors.white} />
      </View>
      <View style={styles.featureTextWrap}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );
}

export function WelcomeScreen({ onGetStarted }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Text style={styles.logo}>🍕</Text>
      </View>

      <Text style={styles.title}>FoodShare</Text>
      <Text style={styles.tagline}>Never miss free food on campus</Text>

      <View style={styles.featuresWrap}>
        <FeatureRow
          icon="map-pin"
          title="Live Map"
          description="See real-time food locations across campus"
        />
        <FeatureRow
          icon="users"
          title="Community Driven"
          description="Share and discover food posted by fellow students"
        />
        <FeatureRow
          icon="clock"
          title="Instant Alerts"
          description="Get notified when food is available nearby"
        />
      </View>

      <Pressable
        onPress={onGetStarted}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Get started"
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </Pressable>

      <Text style={styles.footer}>Join the Duke food-sharing community today</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  logoWrap: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.xl,
  },
  logo: {
    fontSize: 48,
  },
  title: {
    ...typography.h2,
    color: colors.white,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  tagline: {
    ...typography.bodySmall,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  featuresWrap: {
    marginTop: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextWrap: {
    flex: 1,
    marginLeft: spacing.md,
  },
  featureTitle: {
    ...typography.body,
    color: colors.white,
    fontWeight: '700',
  },
  featureDescription: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: spacing.xs,
  },
  button: {
    backgroundColor: colors.accent,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  buttonText: {
    ...typography.button,
    color: colors.white,
  },
  footer: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: spacing.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});