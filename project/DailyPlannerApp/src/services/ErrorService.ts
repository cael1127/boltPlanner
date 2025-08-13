import { Alert } from 'react-native';
import { ENV, isDevelopment } from '../config/environment';

export enum ErrorType {
  NETWORK = 'NETWORK',
  PERMISSION = 'PERMISSION',
  VALIDATION = 'VALIDATION',
  STORAGE = 'STORAGE',
  AI_SERVICE = 'AI_SERVICE',
  NOTIFICATION = 'NOTIFICATION',
  UNKNOWN = 'UNKNOWN'
}

export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  timestamp: Date;
}

class ErrorService {
  private errors: AppError[] = [];
  private maxErrors = 100;

  logError(error: AppError): void {
    // Add timestamp if not provided
    if (!error.timestamp) {
      error.timestamp = new Date();
    }

    // Add to errors array
    this.errors.push(error);
    
    // Keep only the last maxErrors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }

    // Log to console in development
    if (isDevelopment) {
      console.error('App Error:', {
        type: error.type,
        message: error.message,
        code: error.code,
        details: error.details,
        timestamp: error.timestamp
      });
    }

    // Send to analytics in production
    if (!isDevelopment) {
      this.sendToAnalytics(error);
    }
  }

  createError(
    type: ErrorType,
    message: string,
    code?: string,
    details?: any
  ): AppError {
    return {
      type,
      message,
      code,
      details,
      timestamp: new Date()
    };
  }

  handleError(error: AppError, showAlert: boolean = false): void {
    this.logError(error);

    if (showAlert) {
      this.showErrorAlert(error);
    }
  }

  private showErrorAlert(error: AppError): void {
    let title = 'Error';
    let message = error.message;

    switch (error.type) {
      case ErrorType.NETWORK:
        title = 'Connection Error';
        message = 'Please check your internet connection and try again.';
        break;
      case ErrorType.PERMISSION:
        title = 'Permission Required';
        message = 'This feature requires permission. Please enable it in settings.';
        break;
      case ErrorType.VALIDATION:
        title = 'Invalid Input';
        break;
      case ErrorType.STORAGE:
        title = 'Storage Error';
        message = 'Unable to save data. Please try again.';
        break;
      case ErrorType.AI_SERVICE:
        title = 'AI Service Error';
        message = 'The AI assistant is temporarily unavailable. Please try again later.';
        break;
      case ErrorType.NOTIFICATION:
        title = 'Notification Error';
        message = 'Unable to set notification. Please check your notification settings.';
        break;
    }

    Alert.alert(title, message, [
      { text: 'OK', style: 'default' }
    ]);
  }

  private sendToAnalytics(error: AppError): void {
    // In production, send errors to your analytics service
    // Example: Firebase Crashlytics, Sentry, etc.
    try {
      // Analytics.sendError(error);
    } catch (analyticsError) {
      console.error('Failed to send error to analytics:', analyticsError);
    }
  }

  getErrors(): AppError[] {
    return [...this.errors];
  }

  clearErrors(): void {
    this.errors = [];
  }

  getErrorCount(): number {
    return this.errors.length;
  }

  // Specific error handlers
  handleNetworkError(message: string = 'Network request failed'): void {
    const error = this.createError(ErrorType.NETWORK, message);
    this.handleError(error, true);
  }

  handlePermissionError(permission: string): void {
    const error = this.createError(
      ErrorType.PERMISSION,
      `Permission denied: ${permission}`,
      'PERMISSION_DENIED'
    );
    this.handleError(error, true);
  }

  handleValidationError(field: string, message: string): void {
    const error = this.createError(
      ErrorType.VALIDATION,
      `${field}: ${message}`,
      'VALIDATION_ERROR'
    );
    this.handleError(error, false);
  }

  handleStorageError(operation: string): void {
    const error = this.createError(
      ErrorType.STORAGE,
      `Storage operation failed: ${operation}`,
      'STORAGE_ERROR'
    );
    this.handleError(error, true);
  }

  handleAIServiceError(message: string): void {
    const error = this.createError(
      ErrorType.AI_SERVICE,
      message,
      'AI_SERVICE_ERROR'
    );
    this.handleError(error, true);
  }

  handleNotificationError(message: string): void {
    const error = this.createError(
      ErrorType.NOTIFICATION,
      message,
      'NOTIFICATION_ERROR'
    );
    this.handleError(error, false);
  }
}

export const errorService = new ErrorService(); 