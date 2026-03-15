import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  SPENDINGS: 'spendings',
  CATEGORIES: 'categories',
  PROFILE: 'profile',
  SETTINGS: 'settings',
};

// Default categories
const DEFAULT_CATEGORIES = [
  { id: '1', name: 'Food & Dining', icon: 'restaurant', color: '#FF6B6B' },
  { id: '2', name: 'Transportation', icon: 'car', color: '#4ECDC4' },
  { id: '3', name: 'Shopping', icon: 'cart', color: '#45B7D1' },
  { id: '4', name: 'Entertainment', icon: 'film', color: '#96CEB4' },
  { id: '5', name: 'Health & Fitness', icon: 'fitness', color: '#FFEAA7' },
  { id: '6', name: 'Bills & Utilities', icon: 'flash', color: '#DDA0DD' },
  { id: '7', name: 'Education', icon: 'book', color: '#98D8C8' },
  { id: '8', name: 'Others', icon: 'ellipsis-horizontal', color: '#B0B0B0' },
];

export const getSpendings = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SPENDINGS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveSpending = async (spending) => {
  try {
    const existing = await getSpendings();
    const updated = [spending, ...existing];
    await AsyncStorage.setItem(KEYS.SPENDINGS, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
};

export const deleteSpending = async (id) => {
  try {
    const existing = await getSpendings();
    const updated = existing.filter((s) => s.id !== id);
    await AsyncStorage.setItem(KEYS.SPENDINGS, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
};

export const updateSpending = async (updated) => {
  try {
    const existing = await getSpendings();
    const list = existing.map((s) => (s.id === updated.id ? updated : s));
    await AsyncStorage.setItem(KEYS.SPENDINGS, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
};

export const getCategories = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CATEGORIES);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
};

export const saveCategories = async (categories) => {
  try {
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
    return true;
  } catch {
    return false;
  }
};

export const getProfile = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : { name: '', email: '', currency: 'USD', monthlyBudget: '' };
  } catch {
    return { name: '', email: '', currency: 'USD', monthlyBudget: '' };
  }
};

export const saveProfile = async (profile) => {
  try {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
};

export const getSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : { faceIdEnabled: false };
  } catch {
    return { faceIdEnabled: false };
  }
};

export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
};
