import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  primary: '#003087',
  secondary: '#002870',
  accent: '#E89923',
  accentHover: '#D88913',

  white: '#FFFFFF',
  background: '#F9FAFB',
  mediumGray: '#6B7280',
  border: '#E5E7EB',
  text: '#1F2937',

  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  unreadBackground: '#EFF6FF',
  shadow: 'rgba(31, 41, 55, 0.08)',
  overlay: 'rgba(17, 24, 39, 0.35)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
};

const fontWeight = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
};

export const typography = {
  h1: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  } satisfies TextStyle,
  h2: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  } satisfies TextStyle,
  h3: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  } satisfies TextStyle,
  bodyLarge: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeight.regular,
    color: colors.text,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: fontWeight.regular,
    color: colors.text,
  } satisfies TextStyle,
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeight.regular,
    color: colors.mediumGray,
  } satisfies TextStyle,
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeight.regular,
    color: colors.mediumGray,
  } satisfies TextStyle,
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: fontWeight.medium,
    color: colors.white,
  } satisfies TextStyle,
};

export const shadows = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#111827',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
  elevated: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#111827',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),
};

export const layout = {
  screenPadding: spacing.md,
  maxContentWidth: 680,
};

export const appTheme = {
  colors,
  spacing,
  radius,
  typography,
  shadows,
  layout,
};
