import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useStore } from '../store/useStore';
import { aiService } from '../services/AIService';
import { AIMessage } from '../types';
import { format } from 'date-fns';

export const AIChat: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  
  const { messages, addMessage, preferences } = useStore();

  useEffect(() => {
    // Scroll to bottom when new messages are added
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: AIMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
      type: 'text',
    };
    addMessage(userMessage);

    setIsProcessing(true);
    setInputText('');

    try {
      // Process with AI service
      const aiResponse = await aiService.processMessage(text.trim());
      addMessage(aiResponse);

      // Speak response if voice is enabled
      if (preferences.voiceEnabled) {
        Speech.speak(aiResponse.text, {
          language: 'en-US',
          pitch: 1.0,
          rate: 0.9,
        });
      }

      // Handle actions
      if (aiResponse.metadata?.action) {
        await handleAIAction(aiResponse.metadata.action, text);
      }
    } catch (error) {
      console.error('Error processing message:', error);
      const errorMessage: AIMessage = {
        id: Date.now().toString(),
        text: "I'm sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
      addMessage(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAIAction = async (action: string, originalText: string) => {
    const { addEvent, addTask } = useStore.getState();

    switch (action) {
      case 'schedule_event':
        const eventInfo = await aiService.extractEventFromText(originalText);
        if (eventInfo && eventInfo.confidence > 0.7) {
          const newEvent = {
            id: Date.now().toString(),
            title: eventInfo.title,
            description: originalText,
            startDate: eventInfo.date || new Date(),
            endDate: new Date((eventInfo.date || new Date()).getTime() + 60 * 60 * 1000),
            location: eventInfo.location,
            isAllDay: false,
            color: '#007AFF',
            source: 'ai' as const,
            confidence: eventInfo.confidence,
            reminder: 15,
          };
          addEvent(newEvent);
          
          const confirmMessage: AIMessage = {
            id: Date.now().toString(),
            text: `I've created an event: "${eventInfo.title}" for ${format(eventInfo.date || new Date(), 'MMM d, yyyy')}. You can edit the details in your calendar.`,
            isUser: false,
            timestamp: new Date(),
            type: 'action',
          };
          addMessage(confirmMessage);
        }
        break;

      case 'create_task':
        const newTask = {
          id: Date.now().toString(),
          title: originalText.replace(/task|todo|remind/gi, '').trim(),
          description: originalText,
          completed: false,
          priority: 'medium' as const,
          category: 'General',
          createdAt: new Date(),
        };
        addTask(newTask);
        
        const taskConfirmMessage: AIMessage = {
          id: Date.now().toString(),
          text: `I've added "${newTask.title}" to your task list.`,
          isUser: false,
          timestamp: new Date(),
          type: 'action',
        };
        addMessage(taskConfirmMessage);
        break;
    }
  };

  const startVoiceRecording = async () => {
    try {
      setIsRecording(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // In a real app, you would implement speech-to-text here
      // For demo purposes, we'll simulate it
      setTimeout(() => {
        setIsRecording(false);
        Alert.alert(
          'Voice Input',
          'Voice recording would be processed here. For now, please use text input.',
          [{ text: 'OK' }]
        );
      }, 2000);
    } catch (error) {
      console.error('Voice recording error:', error);
      setIsRecording(false);
    }
  };

  const renderMessage = (message: AIMessage) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isUser ? styles.userMessage : styles.aiMessage,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          message.isUser ? styles.userBubble : styles.aiBubble,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            message.isUser ? styles.userText : styles.aiText,
          ]}
        >
          {message.text}
        </Text>
        <Text
          style={[
            styles.messageTime,
            message.isUser ? styles.userTime : styles.aiTime,
          ]}
        >
          {format(message.timestamp, 'h:mm a')}
        </Text>
      </View>
      {!message.isUser && message.metadata?.confidence && (
        <Text style={styles.confidenceText}>
          Confidence: {Math.round(message.metadata.confidence * 100)}%
        </Text>
      )}
    </View>
  );

  const quickActions = [
    { text: "What's on my schedule today?", icon: 'calendar-outline' },
    { text: "Add a meeting tomorrow at 2pm", icon: 'add-circle-outline' },
    { text: "What's the weather like?", icon: 'partly-sunny-outline' },
    { text: "Show my tasks", icon: 'list-outline' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Ionicons name="chatbubble-ellipses" size={24} color="#007AFF" />
        <Text style={styles.headerTitle}>AI Assistant</Text>
        <TouchableOpacity
          onPress={() => useStore.getState().clearMessages()}
          style={styles.clearButton}
        >
          <Ionicons name="trash-outline" size={20} color="#6c757d" />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 && (
          <View style={styles.welcomeContainer}>
            <Ionicons name="chatbubble-ellipses" size={48} color="#007AFF" />
            <Text style={styles.welcomeTitle}>Hi! I'm your AI assistant</Text>
            <Text style={styles.welcomeText}>
              I can help you manage your schedule, create tasks, answer questions, and more.
              Try asking me something!
            </Text>
            
            <View style={styles.quickActionsContainer}>
              <Text style={styles.quickActionsTitle}>Quick actions:</Text>
              {quickActions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.quickActionButton}
                  onPress={() => sendMessage(action.text)}
                >
                  <Ionicons name={action.icon as any} size={16} color="#007AFF" />
                  <Text style={styles.quickActionText}>{action.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {messages.map(renderMessage)}

        {isProcessing && (
          <View style={styles.processingContainer}>
            <View style={styles.processingBubble}>
              <Text style={styles.processingText}>AI is thinking...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask me anything..."
          multiline
          maxLength={500}
          editable={!isProcessing}
        />
        <TouchableOpacity
          style={[styles.voiceButton, isRecording && styles.recordingButton]}
          onPress={startVoiceRecording}
          disabled={isProcessing}
        >
          <Ionicons
            name={isRecording ? 'mic' : 'mic-outline'}
            size={24}
            color={isRecording ? '#ffffff' : '#007AFF'}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.disabledButton]}
          onPress={() => sendMessage(inputText)}
          disabled={!inputText.trim() || isProcessing}
        >
          <Ionicons name="send" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
    flex: 1,
  },
  clearButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    padding: 16,
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginTop: 16,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  quickActionsContainer: {
    width: '100%',
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 12,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 14,
    color: '#495057',
    marginLeft: 8,
  },
  messageContainer: {
    marginBottom: 16,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  aiMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },
  aiText: {
    color: '#212529',
  },
  messageTime: {
    fontSize: 12,
    marginTop: 4,
  },
  userTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  aiTime: {
    color: '#6c757d',
  },
  confidenceText: {
    fontSize: 10,
    color: '#6c757d',
    marginTop: 4,
    marginLeft: 8,
  },
  processingContainer: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  processingBubble: {
    backgroundColor: '#e9ecef',
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
  },
  processingText: {
    fontSize: 16,
    color: '#6c757d',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 8,
  },
  voiceButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  recordingButton: {
    backgroundColor: '#dc3545',
    borderColor: '#dc3545',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
  },
});