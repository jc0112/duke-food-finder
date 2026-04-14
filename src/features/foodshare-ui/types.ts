export type FoodType =
  | 'All'
  | 'Pizza'
  | 'Snacks'
  | 'Meals'
  | 'Desserts'
  | 'Drinks'
  | 'Other';

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'gluten-free'
  | 'halal'
  | 'kosher'
  | 'nut-free';

export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  created_at: string;
};

export type Comment = {
  id: string;
  post_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string | null;
  text: string;
  created_at: string;
};

export type Post = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  food_type: Exclude<FoodType, 'All'>;
  location: string;
  latitude: number;
  longitude: number;
  image_url: string;
  quantity: string;
  dietary_tags: DietaryTag[];
  expires_at: string;
  created_at: string;
  upvotes: number;
  comments: Comment[];
  upvotedByMe?: boolean;
  savedByMe?: boolean;
  distanceKm?: number;
  isActive?: boolean;
  author: User;
};

export type CreatePostInput = {
  title: string;
  description: string;
  food_type: Exclude<FoodType, 'All'>;
  location: string;
  latitude: number;
  longitude: number;
  image_url: string;
  quantity: string;
  dietary_tags?: DietaryTag[];
  expires_at?: string;
  user_id?: string;
  author?: User;
};

export type NotificationType =
  | 'nearby_food'
  | 'upvote'
  | 'comment'
  | 'saved_expiring';

export type NotificationSource = 'local' | 'server';

export type AppNotification = {
  id: string;
  user_id: string;
  type: NotificationType;
  message: string;
  read: boolean;
  created_at: string;
  post_id?: string;
  source?: NotificationSource;
};

export type FeedStackParamList = {
  Feed: undefined;
  PostDetail: { post: Post };
};

export type AlertsStackParamList = {
  Notifications: undefined;
};

export type MapStackParamList = {
  Map: undefined;
  PostDetail: { post: Post };
};

export type ProfilePostsMode = 'saved' | 'mine';

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  PostsList: { mode: ProfilePostsMode };
  PostDetail: { post: Post };
};

export type PostComposerStackParamList = {
  PostComposer: undefined;
};
