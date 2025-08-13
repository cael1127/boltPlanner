import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomTabNavigator } from './src/components/CustomTabNavigator';

// Import services
import { appInitializationService } from './src/services/AppInitializationService';
import { analyticsService } from './src/services/AnalyticsService';
import { errorService } from './src/services/ErrorService';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import TasksScreen from './src/screens/TasksScreen';
import AIScreen from './src/screens/AIScreen';
import SettingsScreen from './src/screens/SettingsScreen';

export default function App() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setIsInitializing(true);
      setInitializationError(null);

      // Initialize the app
      await appInitializationService.initialize();

      // Start performance monitoring
      appInitializationService.startPerformanceMonitoring();

      // Track app launch
      analyticsService.trackEvent('app_launch' as any, {
        initialization_success: true
      });

    } catch (error) {
      console.error('App initialization failed:', error);
      setInitializationError('Failed to initialize app. Please restart.');
      
      errorService.handleError(
        errorService.createError(
          'UNKNOWN' as any,
          'App initialization failed',
          'INIT_ERROR',
          error
        ),
        true
      );
    } finally {
      setIsInitializing(false);
    }
  };

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#007AFF', '#5856D6']}
          style={styles.loadingGradient}
        >
          <View style={styles.loadingContent}>
            <Ionicons name="calendar" size={80} color="white" />
            <Text style={styles.loadingTitle}>Daily Planner AI</Text>
            <Text style={styles.loadingSubtitle}>Initializing...</Text>
            <ActivityIndicator size={40} color="white" style={styles.spinner} />
          </View>
        </LinearGradient>
      </View>
    );
  }

  if (initializationError) {
    return (
      <View style={styles.errorContainer}>
        <LinearGradient
          colors={['#FF3B30', '#FF6B6B']}
          style={styles.errorGradient}
        >
          <View style={styles.errorContent}>
            <Ionicons name="warning" size={80} color="white" />
            <Text style={styles.errorTitle}>Initialization Error</Text>
            <Text style={styles.errorMessage}>{initializationError}</Text>
            <Text style={styles.errorSubtitle}>Please restart the app</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

      return (
    <>
      <StatusBar style="auto" />
      <CustomTabNavigator
        tabNames={['Home', 'Calendar', 'Tasks', 'AI', 'Settings']}
        tabIcons={['home', 'calendar', 'checkbox', 'chatbubble', 'settings']}
      >
        <HomeScreen />
        <CalendarScreen />
        <TasksScreen />
        <AIScreen />
        <SettingsScreen />
      </CustomTabNavigator>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
    marginBottom: 10,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 30,
  },
  spinner: {
    marginTop: 20,
  },
  errorContainer: {
    flex: 1,
  },
  errorGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});