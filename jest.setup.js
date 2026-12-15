jest.mock('react-native-worklets', () =>
  require('react-native-worklets/src/mock')
);

jest.mock('react-native-reanimated', () => {
  const { View, Text, Image, FlatList, ScrollView } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      Text,
      Image,
      FlatList,
      ScrollView,
      createAnimatedComponent: (Component) => Component,
    },
    View,
    Text,
    Image,
    FlatList,
    ScrollView,
    createAnimatedComponent: (Component) => Component,
    useSharedValue: (initial) => ({
      value: initial,
      get: () => initial,
      set: jest.fn(),
    }),
    useAnimatedStyle: (updater) => {
      try {
        return updater();
      } catch {
        return {};
      }
    },
    useAnimatedProps: (updater) => {
      try {
        return updater();
      } catch {
        return {};
      }
    },
    useAnimatedScrollHandler: () => jest.fn(),
    withTiming: (toValue) => toValue,
    withSpring: (toValue) => toValue,
    withRepeat: (anim) => anim,
    withSequence: (...anims) => anims[0],
    withDelay: (_delay, anim) => anim,
    interpolate: (_val, _input, output) => output[0],
    Extrapolation: { CLAMP: 'clamp' },
    Easing: {
      ease: jest.fn(),
      cubic: jest.fn(),
      out: (fn) => fn,
      inOut: (fn) => fn,
    },
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
  AndroidHaptics: {
    Virtual_Key: 'virtual-key',
    Context_Click: 'context-click',
    Confirm: 'confirm',
    Reject: 'reject',
    Long_Press: 'long-press',
  },
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('mock-notif-id')),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  AndroidImportance: { MAX: 5, HIGH: 4, DEFAULT: 3 },
  SchedulableTriggerInputTypes: {
    TIME_INTERVAL: 'timeInterval',
    DAILY: 'daily',
  },
}));
