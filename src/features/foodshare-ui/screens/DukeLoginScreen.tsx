// import React, { useEffect } from 'react';
// import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
// import { MaterialCommunityIcons } from '@expo/vector-icons';
// import * as WebBrowser from 'expo-web-browser';
// import * as AuthSession from 'expo-auth-session';

// import { colors, radius, spacing, typography } from '../theme';
// import { useAuth } from '../../../auth/AuthProvider';

// WebBrowser.maybeCompleteAuthSession();

// const discovery = {
//   authorizationEndpoint: 'https://oauth.oit.duke.edu/oidc/authorize',
// };

// const CLIENT_ID = 'my-app-dev';

// type Props = {
//   onBack: () => void;
//   onLoggedIn: () => void;
// };

// export function DukeLoginScreen({ onBack, onLoggedIn }: Props) {
//   const { login } = useAuth();

//   const redirectUri = AuthSession.makeRedirectUri({
//     scheme: 'app',
//     path: 'oauth/callback',
//   });

//   const [request, response, promptAsync] = AuthSession.useAuthRequest(
//     {
//       clientId: CLIENT_ID,
//       redirectUri: redirectUri,
//       responseType: 'code',
//       scopes: ['openid'],
//       usePKCE: true,
//     },
//     discovery,
//   );

//   useEffect(() => {
//     console.log('redirectUri =', redirectUri);
//   }, [redirectUri]);

//   useEffect(() => {
//     console.log('auth response =', response);
//   }, [response]);

//   useEffect(() => {
//   if (request) {
//     console.log('auth request url =', request.url);
//   }
// }, [request]);

//   useEffect(() => {
//     if (!response) return;

//     if (response.type === 'success') {
//   (async () => {
//     try {
//       var res = await fetch('http://10.0.2.2:4000/auth/duke/exchange', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           code: response.params.code,
//           codeVerifier: request && request.codeVerifier ? request.codeVerifier : '',
//           redirectUri: redirectUri,
//         }),
//       });

//       var data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.error || 'Backend exchange failed');
//       }

//       await login(data.appToken);
//       onLoggedIn();
//     } catch (error) {
//       console.error('Login failed:', error);
//       Alert.alert('Login failed', 'Please try again.');
//     }
//   })();
// }

//     if (response.type === 'error') {
//       console.error('OAuth error:', response.error);
//       Alert.alert('Login error', 'Duke OAuth returned an error.');
//     }

//     if (response.type === 'dismiss') {
//       console.log('OAuth dismissed');
//     }

//     if (response.type === 'cancel') {
//       console.log('OAuth cancelled');
//     }
//   }, [response, login, onLoggedIn]);

//   return (
//     <View style={styles.container}>
//       <View style={styles.logoWrap}>
//         <Text style={styles.logo}>🍕</Text>
//       </View>

//       <Text style={styles.title}>Welcome to FoodShare</Text>
//       <Text style={styles.subtitle}>Sign in with your Duke NetID to continue</Text>

//       <View style={styles.infoCard}>
//         <MaterialCommunityIcons
//           name="shield-check-outline"
//           size={24}
//           color={colors.accent}
//         />
//         <View style={styles.infoTextWrap}>
//           <Text style={styles.infoTitle}>Secure Duke Login</Text>
//           <Text style={styles.infoDescription}>
//             You’ll be redirected to Duke’s secure authentication system to sign
//             in with your NetID and password.
//           </Text>
//         </View>
//       </View>

//       <Pressable
//         onPress={() => promptAsync()}
//         disabled={!request}
//         style={({ pressed }) => [
//           styles.button,
//           !request && styles.buttonDisabled,
//           pressed && request && styles.pressed,
//         ]}
//         accessibilityRole="button"
//         accessibilityLabel="Sign in with Duke NetID"
//       >
//         <Text style={styles.buttonText}>Sign in with Duke NetID</Text>
//       </Pressable>

//       <Pressable
//         onPress={onBack}
//         style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
//         accessibilityRole="button"
//         accessibilityLabel="Go back"
//       >
//         <Text style={styles.backText}>Back</Text>
//       </Pressable>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: colors.primary,
//     paddingHorizontal: spacing.lg,
//     paddingTop: spacing.xxl,
//     paddingBottom: spacing.xl,
//   },
//   logoWrap: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: colors.accent,
//     alignItems: 'center',
//     justifyContent: 'center',
//     alignSelf: 'center',
//     marginTop: spacing.xl,
//   },
//   logo: {
//     fontSize: 44,
//   },
//   title: {
//     ...typography.h2,
//     color: colors.white,
//     textAlign: 'center',
//     marginTop: spacing.xl,
//   },
//   subtitle: {
//     ...typography.bodySmall,
//     color: 'rgba(255,255,255,0.85)',
//     textAlign: 'center',
//     marginTop: spacing.sm,
//   },
//   infoCard: {
//     flexDirection: 'row',
//     backgroundColor: 'rgba(255,255,255,0.12)',
//     borderRadius: radius.md,
//     padding: spacing.md,
//     marginTop: spacing.xl,
//   },
//   infoTextWrap: {
//     flex: 1,
//     marginLeft: spacing.sm,
//   },
//   infoTitle: {
//     ...typography.body,
//     color: colors.white,
//     fontWeight: '700',
//   },
//   infoDescription: {
//     ...typography.caption,
//     color: 'rgba(255,255,255,0.85)',
//     marginTop: spacing.xs,
//   },
//   button: {
//     backgroundColor: colors.accent,
//     minHeight: 48,
//     borderRadius: radius.md,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: spacing.xl,
//   },
//   buttonDisabled: {
//     opacity: 0.5,
//   },
//   buttonText: {
//     ...typography.button,
//     color: colors.white,
//   },
//   backButton: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     minHeight: 44,
//     marginTop: spacing.md,
//   },
//   backText: {
//     ...typography.bodySmall,
//     color: colors.white,
//     fontWeight: '700',
//   },
//   pressed: {
//     opacity: 0.9,
//     transform: [{ scale: 0.98 }],
//   },
// });
import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';

import { colors, radius, spacing, typography } from '../theme';
import { useAuth } from '../../../auth/AuthProvider';

WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID = 'my-app';

const API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://127.0.0.1:4000';

type Props = {
  onBack: () => void;
  onLoggedIn: () => void;
};

function toBase64Url(base64: string) {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function bytesToHex(bytes: Uint8Array) {
  let hex = '';
  let i = 0;

  for (i = 0; i < bytes.length; i += 1) {
    hex += ('0' + bytes[i].toString(16)).slice(-2);
  }

  return hex;
}

async function createPkcePair() {
  const verifier = bytesToHex(Crypto.getRandomBytes(32));
  const digestBase64 = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier,
    { encoding: Crypto.CryptoEncoding.BASE64 }
  );

  return {
    verifier: verifier,
    challenge: toBase64Url(digestBase64),
  };
}

function getQueryParam(url: string, key: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = url.match(new RegExp('[?&]' + escapedKey + '=([^&#]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

export function DukeLoginScreen({ onBack, onLoggedIn }: Props) {
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    if (submitting) return;

    setSubmitting(true);

    try {
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: 'app',
        path: 'oauth/callback',
      });

      const state = String(Date.now());
      const nonce = String(Date.now() + 1);
      const pkce = await createPkcePair();

      const authUrl =
        'https://oauth.oit.duke.edu/oidc/authorize' +
        '?client_id=' + encodeURIComponent(CLIENT_ID) +
        '&redirect_uri=' + encodeURIComponent(redirectUri) +
        '&response_type=code' +
        '&scope=' + encodeURIComponent('openid profile email') +
        '&state=' + encodeURIComponent(state) +
        '&nonce=' + encodeURIComponent(nonce) +
        '&code_challenge=' + encodeURIComponent(pkce.challenge) +
        '&code_challenge_method=S256';

      console.log('redirectUri =', redirectUri);
      console.log('authUrl =', authUrl);

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      console.log('auth session result =', result);

      if (result.type !== 'success' || !('url' in result) || !result.url) {
        setSubmitting(false);
        Alert.alert('Login cancelled', 'Duke OAuth did not return a callback URL.');
        return;
      }

      const returnedState = getQueryParam(result.url, 'state');
      const code = getQueryParam(result.url, 'code');
      const error = getQueryParam(result.url, 'error');

      if (error) {
        setSubmitting(false);
        Alert.alert('Login error', error);
        return;
      }

      if (!code) {
        setSubmitting(false);
        Alert.alert('Login failed', 'No authorization code was returned.');
        return;
      }

      if (returnedState !== state) {
        setSubmitting(false);
        Alert.alert('Login failed', 'OAuth state mismatch.');
        return;
      }

      const exchangeRes = await fetch(API_BASE_URL + '/auth/duke/exchange', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          codeVerifier: pkce.verifier,
          redirectUri: redirectUri,
        }),
      });

      const exchangeData = await exchangeRes.json();

      console.log('backend exchange status =', exchangeRes.status);
      console.log('backend exchange data =', exchangeData);

      if (!exchangeRes.ok || !exchangeData.appToken) {
        setSubmitting(false);
        throw new Error(exchangeData.error || 'Backend exchange failed');
      }

      await login(exchangeData.appToken, exchangeData.user || null);
      setSubmitting(false);
      onLoggedIn();
    } catch (error) {
      console.error('Duke login failed:', error);
      setSubmitting(false);
      Alert.alert('Login failed', 'Please try again.');
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Text style={styles.logo}>🍕</Text>
      </View>

      <Text style={styles.title}>Welcome to FoodShare</Text>
      <Text style={styles.subtitle}>Sign in with your Duke NetID to continue</Text>

      <View style={styles.infoCard}>
        <MaterialCommunityIcons
          name="shield-check-outline"
          size={24}
          color={colors.accent}
        />
        <View style={styles.infoTextWrap}>
          <Text style={styles.infoTitle}>Secure Duke Login</Text>
          <Text style={styles.infoDescription}>
            You’ll be redirected to Duke’s secure authentication system to sign in
            with your NetID and password.
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleLogin}
        disabled={submitting}
        style={({ pressed }) => [
          styles.button,
          submitting && styles.buttonDisabled,
          pressed && !submitting && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Sign in with Duke NetID"
      >
        <Text style={styles.buttonText}>
          {submitting ? 'Signing in...' : 'Sign in with Duke NetID'}
        </Text>
      </Pressable>

      <Pressable
        onPress={onBack}
        disabled={submitting}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Text style={styles.backText}>Back</Text>
      </Pressable>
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
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.xl,
  },
  logo: {
    fontSize: 44,
  },
  title: {
    ...typography.h2,
    color: colors.white,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  subtitle: {
    ...typography.bodySmall,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  infoTextWrap: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  infoTitle: {
    ...typography.body,
    color: colors.white,
    fontWeight: '700',
  },
  infoDescription: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.85)',
    marginTop: spacing.xs,
  },
  button: {
    backgroundColor: colors.accent,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    ...typography.button,
    color: colors.white,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    marginTop: spacing.md,
  },
  backText: {
    ...typography.bodySmall,
    color: colors.white,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});