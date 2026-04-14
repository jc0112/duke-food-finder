// import React from 'react';
// import { StyleSheet, Text, View } from 'react-native';
// import { Image } from 'expo-image';

// import { colors, radius, spacing, typography } from '../theme';
// import { initialsFromName } from '../utils';

// type AvatarProps = {
//   name: string;
//   uri?: string | null;
//   size?: number;
// };

// export function Avatar({ name, uri, size = 40 }: AvatarProps) {
//   if (uri) {
//     return (
//       <Image
//         source={{ uri }}
//         style={{
//           width: size,
//           height: size,
//           borderRadius: size / 2,
//           backgroundColor: colors.border,
//         }}
//         contentFit="cover"
//         transition={150}
//         accessibilityLabel={`${name} avatar`}
//       />
//     );
//   }

//   return (
//     <View
//       style={[
//         styles.fallback,
//         {
//           width: size,
//           height: size,
//           borderRadius: size / 2,
//         },
//       ]}
//       accessibilityLabel={`${name} initials avatar`}
//     >
//       <Text style={styles.initials}>{initialsFromName(name)}</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   fallback: {
//     alignItems: 'center',
//     backgroundColor: colors.primary,
//     justifyContent: 'center',
//   },
//   initials: {
//     ...typography.bodySmall,
//     color: colors.white,
//     fontWeight: '700',
//     letterSpacing: 0.4,
//     paddingHorizontal: spacing.xs,
//   },
// });
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, spacing, typography } from '../theme';
import { initialsFromName } from '../utils';

type AvatarProps = {
  name: string;
  uri?: string | null;
  size?: number;
};

export function Avatar({ name, uri, size = 40 }: AvatarProps) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.border,
        }}
        contentFit="cover"
        transition={150}
        accessibilityLabel={`${name} avatar`}
      />
    );
  }

  const innerSize = size * 0.62;

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
      accessibilityLabel={`${name} initials avatar`}
    >
      <View
        style={[
          styles.innerCircle,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          },
        ]}
      >
        <Text style={styles.initials}>{initialsFromName(name)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  innerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  initials: {
    ...typography.bodySmall,
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.4,
    paddingHorizontal: spacing.xs,
  },
});