export const ENV = {
  // API Keys (replace with your actual keys)
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || 'your-openai-api-key',
  WEATHER_API_KEY: process.env.EXPO_PUBLIC_WEATHER_API_KEY || 'your-weather-api-key',
  GOOGLE_CLOUD_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY || 'your-google-cloud-key',
  
  // App Configuration
  APP_NAME: 'Daily Planner AI',
  APP_VERSION: '1.0.0',
  
  // Feature Flags
  ENABLE_AI_FEATURES: true,
  ENABLE_VOICE_COMMANDS: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_LOCATION_SERVICES: true,
  
  // API Endpoints
  OPENAI_API_URL: 'https://api.openai.com/v1',
  WEATHER_API_URL: 'https://api.openweathermap.org/data/2.5',
  
  // Default Settings
  DEFAULT_EVENT_DURATION: 60, // minutes
  DEFAULT_REMINDER_TIME: 15, // minutes before event
  MAX_TASKS_PER_DAY: 10,
  MAX_EVENTS_PER_DAY: 20,
  
  // UI Configuration
  PRIMARY_COLOR: '#007AFF',
  SUCCESS_COLOR: '#34C759',
  WARNING_COLOR: '#FF9500',
  ERROR_COLOR: '#FF3B30',
  INFO_COLOR: '#5856D6',
  
  // Animation Durations
  ANIMATION_DURATION: 300,
  TRANSITION_DURATION: 200,
  
  // Storage Keys
  STORAGE_KEYS: {
    USER_PREFERENCES: 'user_preferences',
    EVENTS: 'events',
    TASKS: 'tasks',
    AI_MESSAGES: 'ai_messages',
    NOTIFICATION_SETTINGS: 'notification_settings',
  }
};

export const isDevelopment = __DEV__;
export const isProduction = !isDevelopment;

// Validate required environment variables
export const validateEnvironment = () => {
  const requiredKeys = [
    'OPENAI_API_KEY',
    'WEATHER_API_KEY'
  ];
  
  const missingKeys = requiredKeys.filter(key => !ENV[key as keyof typeof ENV]);
  
  if (missingKeys.length > 0 && isProduction) {
    console.warn(`Missing environment variables: ${missingKeys.join(', ')}`);
  }
}; 