// import React, { createContext, useContext, useEffect, useState } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// type AuthContextValue = {
//   token: string | null;
//   loading: boolean;
//   login: (token: string) => Promise<void>;
//   logout: () => Promise<void>;
// };

// const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [token, setToken] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     let mounted = true;

//     (async () => {
//       try {
//         const storedToken = await AsyncStorage.getItem('foodshare.authToken');
//         if (mounted && storedToken) {
//           setToken(storedToken);
//         }
//       } catch (error) {
//         console.warn('Failed to read auth token', error);
//       }

//       if (mounted) {
//         setLoading(false);
//       }
//     })();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   const login = async (nextToken: string) => {
//     setToken(nextToken);
//     await AsyncStorage.setItem('foodshare.authToken', nextToken);
//   };

//   const logout = async () => {
//     setToken(null);
//     await AsyncStorage.removeItem('foodshare.authToken');
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         token,
//         loading,
//         login,
//         logout,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const value = useContext(AuthContext);

//   if (!value) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }

//   return value;
// }
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
};

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  login: (token: string, user: AuthUser | null) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('foodshare.authToken');
        const storedUser = await AsyncStorage.getItem('foodshare.authUser');

        if (mounted && storedToken) {
          setToken(storedToken);
        }

        if (mounted && storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.warn('Failed to read auth state', error);
      }

      if (mounted) {
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (nextToken: string, nextUser: AuthUser | null) => {
    setToken(nextToken);
    setUser(nextUser);

    await AsyncStorage.setItem('foodshare.authToken', nextToken);

    if (nextUser) {
      await AsyncStorage.setItem('foodshare.authUser', JSON.stringify(nextUser));
    } else {
      await AsyncStorage.removeItem('foodshare.authUser');
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.setItem('foodshare.didLogout', 'true');
    await AsyncStorage.removeItem('foodshare.authToken');
    await AsyncStorage.removeItem('foodshare.authUser');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return value;
}