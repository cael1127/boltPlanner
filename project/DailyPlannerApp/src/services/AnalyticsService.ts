import { ENV, isDevelopment } from '../config/environment';

export enum AnalyticsEvent {
  // App Events
  APP_LAUNCH = 'app_launch',
  APP_BACKGROUND = 'app_background',
  APP_FOREGROUND = 'app_foreground',
  
  // Navigation Events
  SCREEN_VIEW = 'screen_view',
  TAB_SWITCH = 'tab_switch',
  
  // Calendar Events
  EVENT_CREATED = 'event_created',
  EVENT_EDITED = 'event_edited',
  EVENT_DELETED = 'event_deleted',
  EVENT_VIEWED = 'event_viewed',
  CALENDAR_VIEW_CHANGED = 'calendar_view_changed',
  
  // Task Events
  TASK_CREATED = 'task_created',
  TASK_COMPLETED = 'task_completed',
  TASK_EDITED = 'task_edited',
  TASK_DELETED = 'task_deleted',
  
  // AI Events
  AI_MESSAGE_SENT = 'ai_message_sent',
  AI_MESSAGE_RECEIVED = 'ai_message_received',
  VOICE_COMMAND_USED = 'voice_command_used',
  AI_FEATURE_USED = 'ai_feature_used',
  
  // Notification Events
  NOTIFICATION_RECEIVED = 'notification_received',
  NOTIFICATION_TAPPED = 'notification_tapped',
  REMINDER_SET = 'reminder_set',
  
  // Settings Events
  SETTING_CHANGED = 'setting_changed',
  THEME_CHANGED = 'theme_changed',
  NOTIFICATION_SETTING_CHANGED = 'notification_setting_changed',
  
  // Error Events
  ERROR_OCCURRED = 'error_occurred',
  CRASH_REPORTED = 'crash_reported',
  
  // Performance Events
  PERFORMANCE_METRIC = 'performance_metric',
  MEMORY_USAGE = 'memory_usage',
  BATTERY_USAGE = 'battery_usage'
}

export interface AnalyticsProperties {
  [key: string]: string | number | boolean | object;
}

class AnalyticsService {
  private isEnabled: boolean = true;
  private sessionId: string = '';
  private userId: string = '';
  private events: Array<{
    event: AnalyticsEvent;
    properties: AnalyticsProperties;
    timestamp: Date;
  }> = [];

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initialize();
  }

  private initialize(): void {
    if (isDevelopment) {
      console.log('Analytics initialized in development mode');
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  trackEvent(event: AnalyticsEvent, properties: AnalyticsProperties = {}): void {
    if (!this.isEnabled) return;

    const eventData = {
      event,
      properties: {
        ...properties,
        sessionId: this.sessionId,
        userId: this.userId,
        timestamp: new Date().toISOString(),
        appVersion: ENV.APP_VERSION,
        platform: 'react-native',
      },
      timestamp: new Date()
    };

    this.events.push(eventData);

    // Log in development
    if (isDevelopment) {
      console.log('Analytics Event:', eventData);
    }

    // Send to analytics service in production
    if (!isDevelopment) {
      this.sendToAnalyticsService(eventData);
    }
  }

  private async sendToAnalyticsService(eventData: any): Promise<void> {
    try {
      // In production, send to your analytics service
      // Example: Firebase Analytics, Mixpanel, Amplitude, etc.
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Example implementation:
      // await fetch('https://your-analytics-api.com/events', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${ENV.ANALYTICS_API_KEY}`
      //   },
      //   body: JSON.stringify(eventData)
      // });
      
    } catch (error) {
      console.error('Failed to send analytics event:', error);
    }
  }

  // Convenience methods for common events
  trackScreenView(screenName: string, properties: AnalyticsProperties = {}): void {
    this.trackEvent(AnalyticsEvent.SCREEN_VIEW, {
      screen_name: screenName,
      ...properties
    });
  }

  trackTabSwitch(tabName: string): void {
    this.trackEvent(AnalyticsEvent.TAB_SWITCH, {
      tab_name: tabName
    });
  }

  trackEventCreated(eventType: string, duration?: number): void {
    this.trackEvent(AnalyticsEvent.EVENT_CREATED, {
      event_type: eventType,
      duration: duration || ENV.DEFAULT_EVENT_DURATION
    });
  }

  trackTaskCompleted(taskPriority: string, completionTime?: number): void {
    this.trackEvent(AnalyticsEvent.TASK_COMPLETED, {
      task_priority: taskPriority,
      completion_time: completionTime || Date.now()
    });
  }

  trackAIMessage(messageType: 'text' | 'voice', messageLength: number): void {
    this.trackEvent(AnalyticsEvent.AI_MESSAGE_SENT, {
      message_type: messageType,
      message_length: messageLength
    });
  }

  trackError(errorType: string, errorMessage: string): void {
    this.trackEvent(AnalyticsEvent.ERROR_OCCURRED, {
      error_type: errorType,
      error_message: errorMessage
    });
  }

  trackPerformance(metric: string, value: number): void {
    this.trackEvent(AnalyticsEvent.PERFORMANCE_METRIC, {
      metric,
      value
    });
  }

  // User properties
  setUserProperty(key: string, value: string): void {
    // Set user properties for analytics
    if (isDevelopment) {
      console.log('User Property Set:', { key, value });
    }
  }

  // Get analytics data for debugging
  getEvents(): Array<{event: AnalyticsEvent; properties: AnalyticsProperties; timestamp: Date}> {
    return [...this.events];
  }

  clearEvents(): void {
    this.events = [];
  }

  // Export analytics data
  exportAnalyticsData(): string {
    return JSON.stringify({
      sessionId: this.sessionId,
      userId: this.userId,
      events: this.events,
      timestamp: new Date().toISOString()
    }, null, 2);
  }
}

export const analyticsService = new AnalyticsService(); 