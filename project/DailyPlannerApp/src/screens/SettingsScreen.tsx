import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [voiceCommands, setVoiceCommands] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [emailIntegration, setEmailIntegration] = useState(false);

  const settingSections = [
    {
      title: 'General',
      items: [
        {
          icon: 'notifications',
          title: 'Push Notifications',
          subtitle: 'Receive alerts for events and reminders',
          type: 'switch',
          value: notifications,
          onToggle: setNotifications,
        },
        {
          icon: 'moon',
          title: 'Dark Mode',
          subtitle: 'Use dark theme throughout the app',
          type: 'switch',
          value: darkMode,
          onToggle: setDarkMode,
        },
        {
          icon: 'sync',
          title: 'Auto Sync',
          subtitle: 'Automatically sync data across devices',
          type: 'switch',
          value: autoSync,
          onToggle: setAutoSync,
        },
      ],
    },
    {
      title: 'AI Assistant',
      items: [
        {
          icon: 'mic',
          title: 'Voice Commands',
          subtitle: 'Enable voice interaction with AI',
          type: 'switch',
          value: voiceCommands,
          onToggle: setVoiceCommands,
        },
        {
          icon: 'chatbubble',
          title: 'AI Personality',
          subtitle: 'Customize AI response style',
          type: 'navigation',
          onPress: () => Alert.alert('Coming Soon', 'AI personality customization will be available in a future update.'),
        },
        {
          icon: 'language',
          title: 'Language',
          subtitle: 'English (US)',
          type: 'navigation',
          onPress: () => Alert.alert('Language', 'Multiple languages coming soon!'),
        },
      ],
    },
    {
      title: 'Integrations',
      items: [
        {
          icon: 'mail',
          title: 'Email Integration',
          subtitle: 'Connect Gmail, Outlook, and other email services',
          type: 'switch',
          value: emailIntegration,
          onToggle: setEmailIntegration,
        },
        {
          icon: 'calendar',
          title: 'Calendar Sync',
          subtitle: 'Sync with Google Calendar, iCal, and others',
          type: 'navigation',
          onPress: () => Alert.alert('Calendar Sync', 'Connect your external calendars to sync events automatically.'),
        },
        {
          icon: 'chatbubbles',
          title: 'Messaging Apps',
          subtitle: 'Extract events from WhatsApp, Slack, etc.',
          type: 'navigation',
          onPress: () => Alert.alert('Messaging Integration', 'Connect messaging apps to automatically detect events and meetings.'),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: 'shield-checkmark',
          title: 'Privacy Settings',
          subtitle: 'Manage data collection and usage',
          type: 'navigation',
          onPress: () => Alert.alert('Privacy', 'Your privacy is important to us. All data is stored locally and encrypted.'),
        },
        {
          icon: 'lock-closed',
          title: 'App Lock',
          subtitle: 'Require authentication to open app',
          type: 'navigation',
          onPress: () => Alert.alert('App Lock', 'Biometric authentication coming soon!'),
        },
        {
          icon: 'download',
          title: 'Export Data',
          subtitle: 'Download your data in various formats',
          type: 'navigation',
          onPress: () => Alert.alert('Export Data', 'Export your calendar events, tasks, and AI conversations.'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle',
          title: 'Help & FAQ',
          subtitle: 'Get answers to common questions',
          type: 'navigation',
          onPress: () => Alert.alert('Help', 'Visit our help center for tutorials and FAQs.'),
        },
        {
          icon: 'chatbubble-ellipses',
          title: 'Contact Support',
          subtitle: 'Get help from our support team',
          type: 'navigation',
          onPress: () => Alert.alert('Contact Support', 'Email: support@dailyplannerai.com\nWe typically respond within 24 hours.'),
        },
        {
          icon: 'star',
          title: 'Rate the App',
          subtitle: 'Share your feedback on the App Store',
          type: 'navigation',
          onPress: () => Alert.alert('Rate App', 'Thank you for using Daily Planner AI! Please rate us on the App Store.'),
        },
      ],
    },
  ];

  const renderSettingItem = (item: any) => (
    <TouchableOpacity
      key={item.title}
      style={styles.settingItem}
      onPress={item.onPress}
      disabled={item.type === 'switch'}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={item.icon} size={24} color="#007AFF" />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{item.title}</Text>
        <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
      </View>
      <View style={styles.settingAction}>
        {item.type === 'switch' ? (
          <Switch
            value={item.value}
            onValueChange={item.onToggle}
            trackColor={{ false: '#767577', true: '#007AFF' }}
            thumbColor={item.value ? '#ffffff' : '#f4f3f4'}
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color="#999" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Customize your Daily Planner experience</Text>
      </View>

      {settingSections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionContent}>
            {section.items.map(renderSettingItem)}
          </View>
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.version}>Daily Planner AI v1.0.0</Text>
        <Text style={styles.copyright}>© 2024 Daily Planner AI. All rights reserved.</Text>
        
        <View style={styles.footerLinks}>
          <TouchableOpacity onPress={() => Alert.alert('Privacy Policy', 'Privacy policy details would be shown here.')}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={styles.footerSeparator}>•</Text>
          <TouchableOpacity onPress={() => Alert.alert('Terms of Service', 'Terms of service would be shown here.')}>
            <Text style={styles.footerLink}>Terms of Service</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    marginLeft: 20,
  },
  sectionContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  settingAction: {
    marginLeft: 10,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  version: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  copyright: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerLink: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  footerSeparator: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 10,
  },
});