import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomTabNavigatorProps {
  children: React.ReactNode[];
  tabNames: string[];
  tabIcons: string[];
}

export const CustomTabNavigator: React.FC<CustomTabNavigatorProps> = ({ 
  children, 
  tabNames, 
  tabIcons 
}) => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabPress = (index: number) => {
    setActiveTab(index);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {children[activeTab]}
      </View>
      <View style={styles.tabBar}>
        {tabNames.map((name, index) => (
          <TouchableOpacity
            key={index}
            style={styles.tab}
            onPress={() => handleTabPress(index)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={activeTab === index ? tabIcons[index] as any : `${tabIcons[index]}-outline` as any}
              size={24}
              color={activeTab === index ? '#007AFF' : '#999'}
            />
            <Text style={[
              styles.tabText,
              activeTab === index && styles.activeTabText
            ]}>
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingBottom: Platform.OS === 'ios' ? 34 : 5,
    paddingTop: 5,
    height: Platform.OS === 'ios' ? 100 : 60,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '600',
  },
}); 