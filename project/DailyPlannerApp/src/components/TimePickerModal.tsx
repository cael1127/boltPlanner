import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TimePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onTimeSelect: (time: string) => void;
  initialTime?: string;
}

const { height } = Dimensions.get('window');

export const TimePickerModal: React.FC<TimePickerModalProps> = ({
  visible,
  onClose,
  onTimeSelect,
  initialTime = '12:00 PM',
}) => {
  // Generate hours (1-12)
  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  
  // Generate minutes (00-59)
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
  
  // AM/PM
  const periods = ['AM', 'PM'];

  // Parse initial time
  const parseInitialTime = (time: string) => {
    if (!time) return { hour: '12', minute: '00', period: 'PM' };
    
    const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (match) {
      return {
        hour: match[1].padStart(2, '0'),
        minute: match[2],
        period: match[3].toUpperCase(),
      };
    }
    return { hour: '12', minute: '00', period: 'PM' };
  };

  const initial = parseInitialTime(initialTime);
  const [selectedHour, setSelectedHour] = useState(initial.hour);
  const [selectedMinute, setSelectedMinute] = useState(initial.minute);
  const [selectedPeriod, setSelectedPeriod] = useState(initial.period);

  const minuteScrollRef = useRef<ScrollView>(null);

  // Scroll to selected minute when modal opens
  useEffect(() => {
    if (visible && minuteScrollRef.current) {
      const minuteIndex = minutes.indexOf(selectedMinute);
      if (minuteIndex >= 0) {
        // Scroll to show the selected minute, accounting for item height
        const itemHeight = 46; // padding + margin + text height
        const scrollToY = Math.max(0, (minuteIndex - 2) * itemHeight); // Show 2 items above selected
        setTimeout(() => {
          minuteScrollRef.current?.scrollTo({ y: scrollToY, animated: true });
        }, 100);
      }
    }
  }, [visible, selectedMinute]);

  const handleConfirm = () => {
    const formattedTime = `${selectedHour}:${selectedMinute} ${selectedPeriod}`;
    console.log('TimePicker: Selected values:', { selectedHour, selectedMinute, selectedPeriod });
    console.log('TimePicker: Formatted time:', formattedTime);
    onTimeSelect(formattedTime);
    onClose();
  };

  const renderPickerColumn = (
    data: string[],
    selectedValue: string,
    onValueChange: (value: string) => void,
    isMinuteColumn: boolean = false
  ) => {
    return (
      <ScrollView 
        ref={isMinuteColumn ? minuteScrollRef : null}
        style={styles.pickerColumn}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.pickerColumnContent}
      >
        {data.map((item, index) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.pickerItem,
              selectedValue === item && styles.selectedPickerItem,
            ]}
            onPress={() => {
              onValueChange(item);
              // Auto-scroll to selected minute for better UX
              if (isMinuteColumn && minuteScrollRef.current) {
                const index = data.indexOf(item);
                const itemHeight = 46;
                const scrollToY = Math.max(0, (index - 2) * itemHeight);
                setTimeout(() => {
                  minuteScrollRef.current?.scrollTo({ y: scrollToY, animated: true });
                }, 50);
              }
            }}
          >
            <Text
              style={[
                styles.pickerItemText,
                selectedValue === item && styles.selectedPickerItemText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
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
            <Text style={styles.title}>Select Time</Text>
            <TouchableOpacity onPress={handleConfirm}>
              <Text style={styles.confirmButton}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            <View style={styles.pickersRow}>
              {/* Hour Picker */}
              {renderPickerColumn(hours, selectedHour, setSelectedHour)}
              
              <View style={styles.separator}>
                <Text style={styles.separatorText}>:</Text>
              </View>
              
              {/* Minute Picker */}
              {renderPickerColumn(minutes, selectedMinute, setSelectedMinute, true)}
              
              <View style={styles.separator}>
                <Text style={styles.separatorText}> </Text>
              </View>
              
              {/* AM/PM Picker */}
              {renderPickerColumn(periods, selectedPeriod, setSelectedPeriod)}
            </View>
          </View>

          {/* Quick Time Options */}
          <View style={styles.quickOptions}>
            <Text style={styles.quickOptionsTitle}>Quick Select:</Text>
            <View style={styles.quickButtonsRow}>
              {[
                { label: '9:00 AM', value: '09:00 AM' },
                { label: '12:30 PM', value: '12:30 PM' },
                { label: '2:15 PM', value: '02:15 PM' },
                { label: '5:45 PM', value: '05:45 PM' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.quickButton}
                  onPress={() => {
                    onTimeSelect(option.value);
                    onClose();
                  }}
                >
                  <Text style={styles.quickButtonText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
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
  pickerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  pickersRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  pickerColumn: {
    flex: 1,
    maxHeight: 250,
  },
  pickerColumnContent: {
    paddingVertical: 10,
  },
  separator: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separatorText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginVertical: 2,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedPickerItem: {
    backgroundColor: '#007AFF',
  },
  pickerItemText: {
    fontSize: 18,
    color: '#333',
  },
  selectedPickerItemText: {
    color: 'white',
    fontWeight: '600',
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
  quickButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    minWidth: 70,
    alignItems: 'center',
  },
  quickButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});