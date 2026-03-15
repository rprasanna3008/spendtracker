import 'react-native-get-random-values';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';

import { AppProvider, useApp } from './src/context/AppContext';
import DashboardScreen from './src/screens/DashboardScreen';
import RecordSpendingScreen from './src/screens/RecordSpendingScreen';
import CategoryMasterScreen from './src/screens/CategoryMasterScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Dashboard: focused ? 'grid' : 'grid-outline',
            Record: focused ? 'add-circle' : 'add-circle-outline',
            Categories: focused ? 'pricetags' : 'pricetags-outline',
            Settings: focused ? 'settings' : 'settings-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6C63FF',
        tabBarInactiveTintColor: '#AAA',
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: '#FFF',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: {
          backgroundColor: '#FFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#F0F0F0',
        },
        headerTitleStyle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard', headerTitle: 'Spend Tracker' }}
      />
      <Tab.Screen
        name="Record"
        component={RecordSpendingScreen}
        options={{ title: 'Record', headerTitle: 'Record Expense' }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoryMasterScreen}
        options={{ title: 'Categories', headerTitle: 'Category Master' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings', headerTitle: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

function AuthGate({ children }) {
  const { settings, loading } = useApp();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (settings.faceIdEnabled) {
        authenticate();
      } else {
        setAuthenticated(true);
        setChecking(false);
      }
    }
  }, [loading, settings.faceIdEnabled]);

  const authenticate = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to open Spend Tracker',
        fallbackLabel: 'Use Passcode',
      });
      if (result.success) {
        setAuthenticated(true);
      }
    } catch {
      setAuthenticated(true);
    } finally {
      setChecking(false);
    }
  };

  if (loading || checking) {
    return (
      <View style={authStyles.center}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={authStyles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!authenticated) {
    return (
      <View style={authStyles.center}>
        <View style={authStyles.lockIcon}>
          <Ionicons name="lock-closed" size={40} color="#6C63FF" />
        </View>
        <Text style={authStyles.lockTitle}>Spend Tracker</Text>
        <Text style={authStyles.lockSubtitle}>Authenticate to continue</Text>
        <TouchableOpacity style={authStyles.authBtn} onPress={authenticate}>
          <Ionicons name="scan-outline" size={20} color="#FFF" />
          <Text style={authStyles.authBtnText}>Authenticate</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return children;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <AuthGate>
            <AppTabs />
          </AuthGate>
          <StatusBar style="dark" />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const authStyles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC' },
  loadingText: { color: '#AAA', marginTop: 12, fontSize: 14 },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  lockTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A2E' },
  lockSubtitle: { fontSize: 14, color: '#AAA', marginTop: 6, marginBottom: 30 },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C63FF',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  authBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
