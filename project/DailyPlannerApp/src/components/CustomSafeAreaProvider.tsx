import React from 'react';
import { View } from 'react-native';

interface CustomSafeAreaProviderProps {
  children: React.ReactNode;
}

export const CustomSafeAreaProvider: React.FC<CustomSafeAreaProviderProps> = ({ children }) => {
  // Simple wrapper that doesn't use SafeAreaProvider to avoid "topInsetsChange" errors
  return (
    <View style={{ flex: 1 }}>
      {children}
    </View>
  );
}; 