// import { NavigationIndependentTree } from '@react-navigation/native';
// import { FoodShareUiDemo } from '../features/foodshare-ui';


// export default function IndexPage() {
//   return (
//     <NavigationIndependentTree>
//       <FoodShareUiDemo />
//     </NavigationIndependentTree>
//   );
// }


// import { useEffect, useState } from 'react';
// import { NavigationIndependentTree } from '@react-navigation/native';

// import { AuthProvider, useAuth } from '../auth/AuthProvider';
// import { FoodShareUiDemo } from '../features/foodshare-ui';
// import { SplashScreen } from '../features/foodshare-ui/screens/SplashScreen';
// import { WelcomeScreen } from '../features/foodshare-ui/screens/WelcomeScreen';
// import { DukeLoginScreen } from '../features/foodshare-ui/screens/DukeLoginScreen';
// import { setAuthToken } from '../services/apiClient';

// type AuthStage = 'welcome' | 'login';

// function AppEntry() {
//   const { token, loading } = useAuth();
//   const [showSplash, setShowSplash] = useState(true);
//   const [stage, setStage] = useState<AuthStage>('welcome');

//   useEffect(() => {
//     if (loading) return;

//     const timer = setTimeout(() => {
//       setShowSplash(false);
//     }, 900);

//     return () => clearTimeout(timer);
//   }, [loading]);

//   // Keep the API client's Authorization header in sync with the auth token.
//   useEffect(() => {
//     setAuthToken(token);
//   }, [token]);

//   useEffect(() => {
//     if (!loading && !token) {
//       setStage('welcome');
//     }
//   }, [loading, token]);

//   if (loading || showSplash) {
//     return <SplashScreen />;
//   }

//   if (token) {
//     return <FoodShareUiDemo />;
//   }

//   if (stage === 'login') {
//     return (
//       <DukeLoginScreen
//         onBack={() => setStage('welcome')}
//         onLoggedIn={() => {}}
//       />
//     );
//   }

//   return <WelcomeScreen onGetStarted={() => setStage('login')} />;
// }

// export default function IndexPage() {
//   return (
//     <AuthProvider>
//       <NavigationIndependentTree>
//         <AppEntry />
//       </NavigationIndependentTree>
//     </AuthProvider>
//   );
// }

import { useEffect, useRef, useState } from 'react';
import { NavigationIndependentTree } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { FoodShareUiDemo } from '../features/foodshare-ui';
import { SplashScreen } from '../features/foodshare-ui/screens/SplashScreen';
import { WelcomeScreen } from '../features/foodshare-ui/screens/WelcomeScreen';
import { DukeLoginScreen } from '../features/foodshare-ui/screens/DukeLoginScreen';
import { setAuthToken } from '../services/apiClient';
import { usePostsStore } from '../features/foodshare-ui/store/usePostsStore';

type AuthStage = 'welcome' | 'login';

function AppEntry() {
  const { token, loading } = useAuth();
  const syncFromServer = usePostsStore((state) => state.syncFromServer);
  const [showSplash, setShowSplash] = useState(true);
  const [stage, setStage] = useState<AuthStage>('welcome');
  const hasShownInitialSplash = useRef(false);

  // Keep the axios Authorization header in sync with the JWT token.
  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  // Once logged in, sync posts from the server with the valid token in place.
  useEffect(() => {
    if (token) {
      syncFromServer();
    }
  }, [token]);

  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(() => {
      setShowSplash(false);
      hasShownInitialSplash.current = true;
    }, 900);

    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (loading) return;

    if (token) {
      return;
    }

    (async () => {
      const didLogout = await AsyncStorage.getItem('foodshare.didLogout');

      if (didLogout === 'true') {
        setStage('welcome');
        await AsyncStorage.removeItem('foodshare.didLogout');
      }
    })();
  }, [loading, token]);

  if (loading || showSplash) {
    return <SplashScreen />;
  }

  if (token) {
    return <FoodShareUiDemo />;
  }

  if (stage === 'login') {
    return (
      <DukeLoginScreen
        onBack={() => setStage('welcome')}
        onLoggedIn={() => {
        }}
      />
    );
  }

  return <WelcomeScreen onGetStarted={() => setStage('login')} />;
}

export default function IndexPage() {
  return (
    <AuthProvider>
      <NavigationIndependentTree>
        <AppEntry />
      </NavigationIndependentTree>
    </AuthProvider>
  );
}