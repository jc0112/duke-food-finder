import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { currentUser } from '../mockData';
import { Comment, CreatePostInput, Post } from '../types';
import {
  addComment as apiAddComment,
  createPost as apiCreatePost,
  fetchActivePosts,
  markPostGone as apiMarkGone,
  upvotePost as apiUpvote,
} from '../../../services/postsService';

type PostsState = {
  posts: Post[];
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  syncFromServer: () => Promise<void>;
  addPost: (input: CreatePostInput) => Promise<Post>;
  addComment: (postId: string, text: string) => Promise<void>;
  toggleSave: (postId: string) => void;
  toggleUpvote: (postId: string) => Promise<void>;
  markGone: (postId: string) => Promise<void>;
};

export const usePostsStore = create<PostsState>()(
  persist(
    (set, get) => ({
      posts: [],
      hydrated: false,

      setHydrated: (hydrated) => set({ hydrated }),

      // Pull latest posts from the backend and replace local state.
      // Preserves local-only savedByMe flags since the server doesn't track saves yet.
      syncFromServer: async () => {
        try {
          const serverPosts = await fetchActivePosts();
          const savedIds = new Set(
            get().posts.filter((p) => p.savedByMe).map((p) => p.id),
          );
          const merged = serverPosts.map((p) => ({
            ...p,
            savedByMe: savedIds.has(p.id),
          }));
          set({ posts: merged, hydrated: true });
        } catch (error) {
          console.warn('syncFromServer failed, keeping local posts:', error);
          set({ hydrated: true });
        }
      },

      addPost: async (input) => {
        // Show the post immediately in the UI (optimistic), then confirm with server.
        const optimisticId = `optimistic-${Date.now()}`;
        const now = new Date().toISOString();
        const author = input.author ?? currentUser;

        const optimistic: Post = {
          id: optimisticId,
          user_id: input.user_id ?? author.id,
          author,
          title: input.title.trim(),
          description: input.description.trim(),
          food_type: input.food_type,
          location: input.location.trim(),
          latitude: input.latitude,
          longitude: input.longitude,
          image_url: input.image_url,
          quantity: input.quantity || '1-10 servings',
          dietary_tags: input.dietary_tags ?? [],
          expires_at:
            input.expires_at ??
            new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          created_at: now,
          upvotes: 0,
          comments: [],
          upvotedByMe: false,
          savedByMe: false,
          distanceKm: 0,
          isActive: true,
        };

        set((state) => ({ posts: [optimistic, ...state.posts] }));

        try {
          const saved = await apiCreatePost(input);
          // Replace the optimistic entry with the real server document (has a real Firestore id).
          set((state) => ({
            posts: state.posts.map((p) => (p.id === optimisticId ? { ...saved, savedByMe: false } : p)),
          }));
          return saved;
        } catch (error) {
          // Roll back if the server call failed.
          set((state) => ({ posts: state.posts.filter((p) => p.id !== optimisticId) }));
          throw error;
        }
      },

      addComment: async (postId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        // Optimistic comment shown immediately.
        const optimistic: Comment = {
          id: `comment-optimistic-${Date.now()}`,
          post_id: postId,
          user_id: currentUser.id,
          user_name: currentUser.name,
          user_avatar: currentUser.avatar,
          text: trimmed,
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          posts: state.posts.map((p) =>
            p.id === postId ? { ...p, comments: [optimistic, ...p.comments] } : p,
          ),
        }));

        try {
          const saved = await apiAddComment(postId, trimmed);
          // Replace optimistic comment with the server version (has a stable id).
          set((state) => ({
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, comments: p.comments.map((c) => (c.id === optimistic.id ? saved : c)) }
                : p,
            ),
          }));
        } catch (error) {
          // Roll back the optimistic comment.
          set((state) => ({
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, comments: p.comments.filter((c) => c.id !== optimistic.id) }
                : p,
            ),
          }));
          throw error;
        }
      },

      // Saves are local-only — no backend endpoint needed for the demo.
      toggleSave: (postId) => {
        set((state) => ({
          posts: state.posts.map((p) =>
            p.id === postId ? { ...p, savedByMe: !p.savedByMe } : p,
          ),
        }));
      },

      toggleUpvote: async (postId) => {
        // Optimistic toggle.
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            const next = !p.upvotedByMe;
            return { ...p, upvotedByMe: next, upvotes: Math.max(0, p.upvotes + (next ? 1 : -1)) };
          }),
        }));

        try {
          await apiUpvote(postId);
        } catch {
          // Roll back on failure.
          set((state) => ({
            posts: state.posts.map((p) => {
              if (p.id !== postId) return p;
              const rolled = !p.upvotedByMe;
              return { ...p, upvotedByMe: rolled, upvotes: Math.max(0, p.upvotes + (rolled ? 1 : -1)) };
            }),
          }));
        }
      },

      markGone: async (postId) => {
        // Optimistic hide.
        set((state) => ({
          posts: state.posts.map((p) =>
            p.id === postId ? { ...p, isActive: false } : p,
          ),
        }));

        try {
          await apiMarkGone(postId);
        } catch (error) {
          // Roll back — post is still active.
          set((state) => ({
            posts: state.posts.map((p) =>
              p.id === postId ? { ...p, isActive: true } : p,
            ),
          }));
          throw error;
        }
      },
    }),
    {
      name: 'foodshare.posts.store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // After the local cache loads, immediately refresh from the server.
        state?.syncFromServer();
      },
      partialize: (state) => ({ posts: state.posts }),
    },
  ),
);

export const getActivePosts = () =>
  usePostsStore.getState().posts.filter((p) => p.isActive !== false);

export const getPostById = (id: string) =>
  usePostsStore.getState().posts.find((p) => p.id === id);
