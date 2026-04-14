import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export function usePersistentState<T>(
  key: string,
  initialValue: T,
): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(key);
        if (mounted && raw != null) {
          setValue(JSON.parse(raw) as T);
        }
      } catch (error) {
        console.warn(`Failed to read ${key} from AsyncStorage`, error);
      } finally {
        if (mounted) setHydrated(true);
      }
    };

    hydrate();

    return () => {
      mounted = false;
    };
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;

    AsyncStorage.setItem(key, JSON.stringify(value)).catch((error) => {
      console.warn(`Failed to write ${key} to AsyncStorage`, error);
    });
  }, [hydrated, key, value]);

  return [value, setValue, hydrated];
}

export const usePersistentStringArray = (key: string) =>
  usePersistentState<string[]>(key, []);

export const usePersistentBooleanMap = (key: string) =>
  usePersistentState<Record<string, boolean>>(key, {});
