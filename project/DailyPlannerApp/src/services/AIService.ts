import { AIMessage } from '../types';

class AIService {
  private apiKey: string = 'your-openai-api-key'; // In production, use secure storage
  private baseUrl: string = 'https://api.openai.com/v1';

  async processMessage(message: string, context?: any): Promise<AIMessage> {
    try {
      // Simulate AI processing for demo
      const response = await this.simulateAIResponse(message);
      
      return {
        id: Date.now().toString(),
        text: response.text,
        isUser: false,
        timestamp: new Date(),
        type: 'text',
        metadata: {
          confidence: response.confidence,
          action: response.action
        }
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        id: Date.now().toString(),
        text: "I'm sorry, I'm having trouble processing that request right now. Please try again.",
        isUser: false,
        timestamp: new Date(),
        type: 'text'
      };
    }
  }

  private async simulateAIResponse(message: string): Promise<{
    text: string;
    confidence: number;
    action?: string;
  }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const lowerMessage = message.toLowerCase();

    // Schedule-related queries
    if (lowerMessage.includes('schedule') || lowerMessage.includes('meeting')) {
      return {
        text: "I can help you schedule that! What time works best for you?",
        confidence: 0.9,
        action: 'schedule_event'
      };
    }

    // Task-related queries
    if (lowerMessage.includes('task') || lowerMessage.includes('todo') || lowerMessage.includes('remind')) {
      return {
        text: "I'll add that to your task list. Would you like to set a due date?",
        confidence: 0.85,
        action: 'create_task'
      };
    }

    // Weather queries
    if (lowerMessage.includes('weather')) {
      return {
        text: "The weather today is sunny with a high of 75°F. Perfect for any outdoor meetings you might have planned!",
        confidence: 0.95
      };
    }

    // Time queries
    if (lowerMessage.includes('time') || lowerMessage.includes('when')) {
      const now = new Date();
      return {
        text: `It's currently ${now.toLocaleTimeString()}. Is there something specific you'd like to schedule?`,
        confidence: 0.9
      };
    }

    // Default response
    return {
      text: "I understand you're asking about: " + message + ". How can I help you manage your schedule better?",
      confidence: 0.7
    };
  }

  async extractEventFromText(text: string): Promise<{
    title: string;
    date?: Date;
    time?: string;
    location?: string;
    confidence: number;
  } | null> {
    // Simple pattern matching for demo
    const eventPatterns = {
      meeting: /meeting|call|conference|appointment/i,
      date: /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}\/\d{1,2})\b/i,
      time: /\b\d{1,2}:\d{2}\s?(am|pm|AM|PM)?\b/i,
      location: /at\s+([^,\n]+)/i
    };

    if (!eventPatterns.meeting.test(text)) {
      return null;
    }

    const dateMatch = text.match(eventPatterns.date);
    const timeMatch = text.match(eventPatterns.time);
    const locationMatch = text.match(eventPatterns.location);

    return {
      title: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
      date: dateMatch ? this.parseDate(dateMatch[0]) : undefined,
      time: timeMatch ? timeMatch[0] : undefined,
      location: locationMatch ? locationMatch[1] : undefined,
      confidence: 0.8
    };
  }

  private parseDate(dateStr: string): Date {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (dateStr.toLowerCase()) {
      case 'today':
        return today;
      case 'tomorrow':
        return tomorrow;
      default:
        // Try to parse as date
        const parsed = new Date(dateStr);
        return isNaN(parsed.getTime()) ? today : parsed;
    }
  }
}

export const aiService = new AIService();