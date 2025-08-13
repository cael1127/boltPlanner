import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomCalendarProps {
  onDayPress: (date: string) => void;
  selectedDate?: string;
  markedDates?: { [key: string]: any };
}

const { width } = Dimensions.get('window');
const containerPadding = 32;
const cellWidth = (width - containerPadding - 32) / 7; // Account for container margins

export const CustomCalendar: React.FC<CustomCalendarProps> = ({
  onDayPress,
  selectedDate,
  markedDates = {},
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [displayYear, setDisplayYear] = useState(currentMonth.getFullYear());
  const slideAnim = useRef(new Animated.Value(0)).current;

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    // Get the first day of the month
    const firstDay = new Date(year, month, 1);
    // Get the last day of the month
    const lastDay = new Date(year, month + 1, 0);
    
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const today = new Date().toISOString().split('T')[0];
      
      days.push({
        day,
        dateString,
        isToday: dateString === today,
        isSelected: dateString === selectedDate,
        isMarked: markedDates[dateString]?.marked,
        eventCount: markedDates[dateString]?.eventCount || 0,
        hasMultipleEvents: (markedDates[dateString]?.eventCount || 0) > 1,
      });
    }
    
    // Fill the remaining cells to complete the grid (6 rows × 7 days = 42 cells)
    while (days.length < 42) {
      days.push(null);
    }
    
    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const selectMonth = (month: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), month, 1));
    setShowMonthPicker(false);
  };

  const animateYearChange = (direction: 'left' | 'right') => {
    const newYear = direction === 'left' ? displayYear - 1 : displayYear + 1;
    
    // Animate out
    Animated.timing(slideAnim, {
      toValue: direction === 'left' ? -width : width,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      // Update year
      setDisplayYear(newYear);
      setCurrentMonth(new Date(newYear, currentMonth.getMonth(), 1));
      
      // Reset position and animate in
      slideAnim.setValue(direction === 'left' ? width : -width);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = getDaysInMonth(currentMonth);

  // Create a 6x7 grid (6 rows, 7 columns)
  const grid = [];
  for (let i = 0; i < 6; i++) {
    grid.push(days.slice(i * 7, (i + 1) * 7));
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.arrowButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowMonthPicker(true)} style={styles.monthButton}>
          <Text style={styles.monthText}>
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goToNextMonth} style={styles.arrowButton}>
          <Ionicons name="chevron-forward" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Day names */}
      <View style={styles.dayNames}>
        {dayNames.map((day) => (
          <Text key={day} style={styles.dayName}>
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar grid - standard 6x7 layout */}
      <View style={styles.calendarGrid}>
        {grid.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => (
              <TouchableOpacity
                key={dayIndex}
                style={[
                  styles.dayCell,
                  day?.isSelected && styles.selectedDay,
                  day?.isToday && !day?.isSelected && styles.today,
                ]}
                onPress={() => day && onDayPress(day.dateString)}
                disabled={!day}
                activeOpacity={0.7}
              >
                {day && (
                  <>
                    <Text style={[
                      styles.dayText,
                      day.isSelected && styles.selectedDayText,
                      day.isToday && !day.isSelected && styles.todayText,
                    ]}>
                      {day.day}
                    </Text>
                    {day.isMarked && (
                      <View style={styles.eventIndicatorContainer}>
                        {day.hasMultipleEvents ? (
                          // Multiple events - show multiple dots
                          <View style={styles.multipleEventIndicator}>
                            <View style={[styles.eventDot, styles.eventDot1]} />
                            <View style={[styles.eventDot, styles.eventDot2]} />
                            <View style={[styles.eventDot, styles.eventDot3]} />
                          </View>
                        ) : (
                          // Single event - show one dot
                          <View style={styles.singleEventIndicator}>
                            <View style={styles.eventDot} />
                          </View>
                        )}
                      </View>
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      {/* Month/Year Picker Modal */}
      <Modal
        visible={showMonthPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMonthPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Select Month & Year</Text>
              <TouchableOpacity onPress={() => setShowMonthPicker(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.pickerContent}>
              {/* Year Navigation with Animation */}
              <View style={styles.yearNavigation}>
                <TouchableOpacity 
                  style={styles.yearArrow}
                  onPress={() => animateYearChange('left')}
                >
                  <Ionicons name="chevron-back" size={20} color="#007AFF" />
                </TouchableOpacity>
                <Animated.View 
                  style={[
                    styles.yearContainer,
                    {
                      transform: [{ translateX: slideAnim }]
                    }
                  ]}
                >
                  <Text style={styles.yearText}>{displayYear}</Text>
                </Animated.View>
                <TouchableOpacity 
                  style={styles.yearArrow}
                  onPress={() => animateYearChange('right')}
                >
                  <Ionicons name="chevron-forward" size={20} color="#007AFF" />
                </TouchableOpacity>
              </View>

              {/* Month Grid - 3x4 layout */}
              <View style={styles.monthGrid}>
                {monthNames.map((month, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.monthGridItem,
                      currentMonth.getMonth() === index && styles.selectedMonthGridItem
                    ]}
                    onPress={() => selectMonth(index)}
                  >
                    <Text style={[
                      styles.monthGridItemText,
                      currentMonth.getMonth() === index && styles.selectedMonthGridItemText
                    ]}>
                      {month}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 8,
    margin: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  arrowButton: {
    padding: 8,
  },
  monthButton: {
    padding: 8,
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dayNames: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayName: {
    width: cellWidth,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  calendarGrid: {
    // Standard grid layout
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  dayCell: {
    width: cellWidth,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 16,
    color: '#333',
  },
  selectedDay: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  selectedDayText: {
    color: 'white',
    fontWeight: 'bold',
  },
  today: {
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
  },
  todayText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#007AFF',
    position: 'absolute',
    bottom: 4,
  },
  eventIndicatorContainer: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  singleEventIndicator: {
    alignItems: 'center',
  },
  multipleEventIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#007AFF',
  },
  eventDot1: {
    backgroundColor: '#007AFF',
  },
  eventDot2: {
    backgroundColor: '#34C759',
  },
  eventDot3: {
    backgroundColor: '#FF9500',
  },
  // Month/Year Picker Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pickerContent: {
    gap: 20,
  },
  yearNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  yearArrow: {
    padding: 8,
  },
  yearContainer: {
    flex: 1,
    alignItems: 'center',
  },
  yearText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  monthGridItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedMonthGridItem: {
    backgroundColor: '#007AFF',
  },
  monthGridItemText: {
    fontSize: 14,
    color: '#333',
  },
  selectedMonthGridItemText: {
    color: 'white',
    fontWeight: 'bold',
  },
}); 