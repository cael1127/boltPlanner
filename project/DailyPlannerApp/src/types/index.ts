export interface Event {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  attendees?: string[];
  isAllDay: boolean;
  reminder?: number; // minutes before event
  color: string;
  source: 'manual' | 'email' | 'ai' | 'imported';
  confidence?: number; // for AI-extracted events
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  category: string;
  createdAt: Date;
}

export interface AIMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type: 'text' | 'voice' | 'action';
  metadata?: {
    action?: string;
    confidence?: number;
    webResults?: any[];
  };
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  voiceEnabled: boolean;
  defaultEventDuration: number;
  workingHours: {
    start: string;
    end: string;
  };
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
}

export interface CalendarViewType {
  type: 'day' | 'week' | 'month' | 'agenda';
}