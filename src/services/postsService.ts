import { Platform } from 'react-native';
import { apiClient } from './apiClient';
import { CreatePostInput, Post } from '../features/foodshare-ui/types';

// Uploads a local file:// URI to Firebase Storage via the backend.
// Returns the permanent public https:// URL.
export async function uploadImage(localUri: string): Promise<string> {
  const filename = localUri.split('/').pop() ?? 'photo.jpg';
  const extension = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
  const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';

  const formData = new FormData();
  formData.append('image', {
    uri: Platform.OS === 'android' ? localUri : localUri.replace('file://', ''),
    name: filename,
    type: mimeType,
  } as unknown as Blob);

  const { data } = await apiClient.post<{ url: string }>('/storage/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data.url;
}

export async function fetchActivePosts(userLat?: number, userLng?: number): Promise<Post[]> {
  const params: Record<string, string> = {};
  if (userLat !== undefined && userLng !== undefined) {
    params.lat = String(userLat);
    params.lng = String(userLng);
  }
  const { data } = await apiClient.get<Post[]>('/posts', { params });
  return data;
}

export async function fetchNearbyPostsSince(
  since: string,
  userLat: number,
  userLng: number,
  radiusKm = 0.5,
): Promise<Post[]> {
  const { data } = await apiClient.get<Post[]>('/posts/nearby', {
    params: { since, lat: String(userLat), lng: String(userLng), radiusKm: String(radiusKm) },
  });
  return data;
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const { data } = await apiClient.post<Post>('/posts', input);
  return data;
}

export async function upvotePost(postId: string): Promise<{ upvoted: boolean }> {
  const { data } = await apiClient.post<{ upvoted: boolean }>(`/posts/${postId}/upvote`);
  return data;
}

export async function addComment(postId: string, text: string): Promise<Post['comments'][number]> {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function fetchPostById(postId: string): Promise<Post | null> {
  try {
    const { data } = await apiClient.get<Post>(`/posts/${postId}`);
    return data;
  } catch {
    return null;
  }
}

export async function markPostGone(postId: string): Promise<void> {
  await apiClient.post(`/posts/${postId}/gone`);
}
