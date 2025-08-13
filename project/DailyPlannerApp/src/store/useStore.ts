import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Event, Task, AIMessage, UserPreferences, CalendarViewType } from '../types';

interface AppState {
  // Events
  events: Event[];
  addEvent: (event: Event) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  
  // Tasks
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  
  // AI Chat
  messages: AIMessage[];
  addMessage: (message: AIMessage) => void;
  clearMessages: () => void;
  
  // UI State
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  calendarView: CalendarViewType['type'];
  setCalendarView: (view: CalendarViewType['type']) => void;
  
  // User Preferences
  preferences: UserPreferences;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  
  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Events
      events: [],
      addEvent: (event) => {
        console.log('Store: Adding event:', event);
        set((state) => {
          const newEvents = [...state.events, event];
          console.log('Store: New events array:', newEvents);
          return { events: newEvents };
        });
      },
      updateEvent: (id, eventUpdate) => set((state) => ({
        events: state.events.map(event => 
          event.id === id ? { ...event, ...eventUpdate } : event
        )
      })),
      deleteEvent: (id) => set((state) => ({
        events: state.events.filter(event => event.id !== id)
      })),
      
      // Tasks
      tasks: [],
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, taskUpdate) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === id ? { ...task, ...taskUpdate } : task
        )
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(task => task.id !== id)
      })),
      toggleTask: (id) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === id ? { ...task, completed: !task.completed } : task
        )
      })),
      
      // AI Chat
      messages: [],
      addMessage: (message) => set((state) => ({ 
        messages: [...state.messages, message] 
      })),
      clearMessages: () => set({ messages: [] }),
      
      // UI State
      selectedDate: new Date(),
      setSelectedDate: (date) => set({ selectedDate: date }),
      calendarView: 'week',
      setCalendarView: (view) => set({ calendarView: view }),
      
      // User Preferences
      preferences: {
        theme: 'auto',
        notifications: true,
        voiceEnabled: true,
        defaultEventDuration: 60,
        workingHours: { start: '09:00', end: '17:00' },
        weekStartsOn: 1
      },
      updatePreferences: (prefs) => set((state) => ({
        preferences: { ...state.preferences, ...prefs }
      })),
      
      // Loading states
      isLoading: false,
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-planner-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: (state) => {
        console.log('Store: Rehydration started');
        return (state, error) => {
          if (error) {
            console.log('Store: Rehydration error:', error);
          } else {
            console.log('Store: Rehydration finished. Events loaded:', state?.events?.length || 0);
          }
        };
      },
    }
  )
);