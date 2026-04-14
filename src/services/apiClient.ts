import axios from 'axios';
import { Platform } from 'react-native';

// On Android emulator, 10.0.2.2 routes to the host machine's localhost.
// On iOS simulator, 127.0.0.1 reaches the Mac directly.
const BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://127.0.0.1:4000';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export function setAuthToken(token: string | null) {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
}
