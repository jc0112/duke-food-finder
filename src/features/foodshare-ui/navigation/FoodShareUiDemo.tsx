import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NotificationsScreen } from '../screens/NotificationsScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { PostDetailScreen } from '../screens/PostDetailScreen';
import { PostComposerScreen } from '../screens/PostComposerScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PostsListScreen } from '../screens/PostsListScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { MapScreen } from '../../map/screens/MapScreen';
import { NotificationBanner } from '../components/NotificationBanner';
import { useNearbyFoodPoller } from '../hooks/useNearbyFoodPoller';
import { useInteractionNotificationsPoller } from '../hooks/useInteractionNotificationsPoller';
import { useNotificationsStore } from '../store/useNotificationsStore';
import { getPostById } from '../store/usePostsStore';
import { fetchPostById } from '../../../services/postsService';
import { colors } from '../theme';
import {
  FeedStackParamList,
  MapStackParamList,
  PostComposerStackParamList,
  ProfileStackParamList,
} from '../types';

const FeedStack = createNativeStackNavigator<FeedStackParamList>();
const MapStack = createNativeStackNavigator<MapStackParamList>();
const PostStack = createNativeStackNavigator<PostComposerStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const Tab = createBottomTabNavigator();

function MapStackNavigator() {
  return (
    <MapStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <MapStack.Screen name="Map" component={MapScreen} />
      <MapStack.Screen name="PostDetail" component={PostDetailScreen as any} />
    </MapStack.Navigator>
  );
}

function FeedStackNavigator() {
  return (
    <FeedStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <FeedStack.Screen name="Feed" component={FeedScreen} />
      <FeedStack.Screen name="PostDetail" component={PostDetailScreen} />
    </FeedStack.Navigator>
  );
}

function PostStackNavigator() {
  return (
    <PostStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <PostStack.Screen name="PostComposer" component={PostComposerScreen} />
    </PostStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen name="PostsList" component={PostsListScreen} />
      <ProfileStack.Screen name="PostDetail" component={PostDetailScreen as any} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} />
    </ProfileStack.Navigator>
  );
}

function AlertsTab({ navigation }: any) {
  return (
    <NotificationsScreen
      onOpenPost={async (postId) => {
        if (!postId) return;
        const post = getPostById(postId) ?? await fetchPostById(postId);
        if (!post) return;
        navigation.navigate('FeedTab', {
          screen: 'PostDetail',
          params: { post },
        });
      }}
    />
  );
}

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primary,
    card: colors.white,
    border: colors.border,
    text: colors.text,
  },
};

// Inner component so hooks can run inside the providers (SafeAreaProvider, etc.)
function AppShell() {
  useNearbyFoodPoller();
  useInteractionNotificationsPoller();
  const unreadCount = useNotificationsStore((s) =>
    s.notifications.filter((n) => !n.read).length,
  );

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.mediumGray,
          tabBarStyle: {
            backgroundColor: colors.white,
            borderTopColor: colors.border,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            paddingBottom: 2,
          },
        }}
      >
        <Tab.Screen
          name="MapTab"
          component={MapStackNavigator}
          options={{
            title: 'Map',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="map-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="FeedTab"
          component={FeedStackNavigator}
          options={{
            title: 'Feed',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="food-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="PostTab"
          component={PostStackNavigator}
          options={{
            title: 'Post',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="plus-box-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="AlertsTab"
          component={AlertsTab}
          options={{
            title: 'Alerts',
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="bell-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="ProfileTab"
          component={ProfileStackNavigator}
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="account-circle-outline" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>

      {/* Floats above all screens — shows whenever a new notification arrives */}
      <NotificationBanner />
    </>
  );
}

export function FoodShareUiDemo() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer theme={navTheme}>
        <AppShell />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
