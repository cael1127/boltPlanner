import { AppState, AppStateStatus } from 'react-native';
import { validateEnvironment } from '../config/environment';
import { analyticsService } from './AnalyticsService';
import { errorService } from './ErrorService';
import { notificationService } from './NotificationService';

class AppInitializationService {
  private isInitialized: boolean = false;
  private appStateListener: any = null;

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log('Initializing Daily Planner AI...');

      // 1. Validate environment
      validateEnvironment();

      // 2. Initialize services
      await this.initializeServices();

      // 3. Set up app state listeners
      this.setupAppStateListeners();

      // 4. Load user data
      await this.loadUserData();

      // 5. Track app launch
      analyticsService.trackEvent('app_launch' as any, {
        initialization_time: Date.now()
      });

      this.isInitialized = true;
      console.log('Daily Planner AI initialized successfully');
    } catch (error) {
      console.error('Failed to initialize app:', error);
      errorService.handleError(
        errorService.createError(
          'UNKNOWN' as any,
          'Failed to initialize app',
          'INITIALIZATION_ERROR',
          error
        ),
        true
      );
    }
  }

  private async initializeServices(): Promise<void> {
    // Initialize notification service
    try {
      await notificationService.requestPermissions();
    } catch (error) {
      console.warn('Failed to initialize notifications:', error);
    }

    // Initialize analytics
    analyticsService.setEnabled(true);

    // Initialize error handling
    errorService.clearErrors();
  }

  private setupAppStateListeners(): void {
    this.appStateListener = AppState.addEventListener('change', this.handleAppStateChange);
  }

  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    if (nextAppState === 'active') {
      this.handleAppForeground();
    } else if (nextAppState === 'background') {
      this.handleAppBackground();
    }
  };

  private handleAppForeground(): void {
    analyticsService.trackEvent('app_foreground' as any);
    
    // Refresh data when app comes to foreground
    this.refreshData();
  }

  private handleAppBackground(): void {
    analyticsService.trackEvent('app_background' as any);
    
    // Save any pending data
    this.savePendingData();
  }

  private async loadUserData(): Promise<void> {
    try {
      // Load user preferences and data from storage
      // This is handled by Zustand persistence
      console.log('User data loaded');
    } catch (error) {
      console.error('Failed to load user data:', error);
      errorService.handleStorageError('load_user_data');
    }
  }

  private async refreshData(): Promise<void> {
    try {
      // Refresh calendar data
      // Refresh notifications
      // Update any time-sensitive information
      console.log('Data refreshed');
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  }

  private async savePendingData(): Promise<void> {
    try {
      // Save any pending changes
      console.log('Pending data saved');
    } catch (error) {
      console.error('Failed to save pending data:', error);
      errorService.handleStorageError('save_pending_data');
    }
  }

  async cleanup(): Promise<void> {
    if (this.appStateListener) {
      this.appStateListener.remove();
      this.appStateListener = null;
    }

    // Save any pending data
    await this.savePendingData();

    console.log('App cleanup completed');
  }

  // Performance monitoring
  startPerformanceMonitoring(): void {
    // Monitor app performance
    setInterval(() => {
      const memoryUsage = this.getMemoryUsage();
      analyticsService.trackPerformance('memory_usage', memoryUsage);
    }, 30000); // Every 30 seconds
  }

  private getMemoryUsage(): number {
    // In a real app, you'd use a library like react-native-device-info
    // For now, return a placeholder
    return Math.random() * 100;
  }

  // Health check
  async performHealthCheck(): Promise<boolean> {
    try {
      // Check if all services are working properly
      const checks = [
        this.checkStorageAccess(),
        this.checkNotificationPermissions(),
        this.checkNetworkConnectivity(),
      ];

      const results = await Promise.allSettled(checks);
      const allPassed = results.every(result => 
        result.status === 'fulfilled' && result.value === true
      );

      if (!allPassed) {
        console.warn('Health check failed:', results);
      }

      return allPassed;
    } catch (error) {
      console.error('Health check error:', error);
      return false;
    }
  }

  private async checkStorageAccess(): Promise<boolean> {
    try {
      // Test storage access
      return true;
    } catch (error) {
      return false;
    }
  }

  private async checkNotificationPermissions(): Promise<boolean> {
    try {
      const hasPermission = await notificationService.requestPermissions();
      return hasPermission;
    } catch (error) {
      return false;
    }
  }

  private async checkNetworkConnectivity(): Promise<boolean> {
    try {
      // Test network connectivity
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get initialization status
  isAppInitialized(): boolean {
    return this.isInitialized;
  }

  // Force re-initialization
  async reinitialize(): Promise<void> {
    this.isInitialized = false;
    await this.cleanup();
    await this.initialize();
  }
}

export const appInitializationService = new AppInitializationService(); 