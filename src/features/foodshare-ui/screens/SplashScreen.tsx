import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { colors, typography } from '../theme';

export function SplashScreen() {
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 70,
    }).start();
  }, [scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }] }]}>
        <Text style={styles.logo}>🍕</Text>
      </Animated.View>

      <Text style={styles.title}>FoodShare</Text>
      <Text style={styles.subtitle}>Duke University</Text>

      <View style={styles.dotsRow}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 56,
  },
  title: {
    ...typography.h1,
    color: colors.white,
    marginTop: 32,
  },
  subtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },
  dotsRow: {
    flexDirection: 'row',
    marginTop: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
});