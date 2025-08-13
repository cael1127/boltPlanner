import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomCalendar } from './CustomCalendar';

interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onDateSelect: (date: string) => void;
  initialDate?: string;
  title?: string;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  onClose,
  onDateSelect,
  initialDate,
  title = 'Select Due Date',
}) => {
  const [selectedDate, setSelectedDate] = useState(
    initialDate || new Date().toISOString().split('T')[0]
  );

  const handleDatePress = (date: string) => {
    setSelectedDate(date);
  };

  const handleConfirm = () => {
    onDateSelect(selectedDate);
    onClose();
  };

  const handleQuickSelect = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const dateString = date.toISOString().split('T')[0];
    onDateSelect(dateString);
    onClose();
  };

  const formatSelectedDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={handleConfirm}>
              <Text style={styles.confirmButton}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectedDateContainer}>
            <Text style={styles.selectedDateLabel}>Selected Date:</Text>
            <Text style={styles.selectedDateText}>
              {formatSelectedDate(selectedDate)}
            </Text>
          </View>

          <View style={styles.calendarContainer}>
            <CustomCalendar
              selectedDate={selectedDate}
              onDayPress={handleDatePress}
              markedDates={{}}
            />
          </View>

          {/* Quick Date Options */}
          <View style={styles.quickOptions}>
            <Text style={styles.quickOptionsTitle}>Quick Select:</Text>
            <View style={styles.quickButtonsGrid}>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickSelect(0)}
              >
                <Ionicons name="today-outline" size={16} color="#007AFF" />
                <Text style={styles.quickButtonText}>Today</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickSelect(1)}
              >
                <Ionicons name="arrow-forward-outline" size={16} color="#007AFF" />
                <Text style={styles.quickButtonText}>Tomorrow</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickSelect(7)}
              >
                <Ionicons name="calendar-outline" size={16} color="#007AFF" />
                <Text style={styles.quickButtonText}>Next Week</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => {
                  onDateSelect('');
                  onClose();
                }}
              >
                <Ionicons name="close-circle-outline" size={16} color="#FF3B30" />
                <Text style={[styles.quickButtonText, { color: '#FF3B30' }]}>No Due Date</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
    zIndex: 9999,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34, // Safe area padding
    elevation: 1000,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 8,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  confirmButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  selectedDateContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
  },
  selectedDateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  calendarContainer: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  quickOptions: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E7',
  },
  quickOptionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  quickButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    minWidth: '48%',
    justifyContent: 'center',
    gap: 6,
  },
  quickButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});