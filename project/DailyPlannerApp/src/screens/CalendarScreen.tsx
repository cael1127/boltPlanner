import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  SafeAreaView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { Event } from '../types';
import { CustomCalendar } from '../components/CustomCalendar';
import { TimePickerModal } from '../components/TimePickerModal';

export default function CalendarScreen() {
  const { events, addEvent, deleteEvent } = useStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    time: '12:00 PM',
  });

  const handleDayPress = (date: string) => {
    setSelectedDate(date);
  };

  const handleAddEvent = () => {
    if (!newEvent.title.trim()) {
      Alert.alert('Error', 'Please enter an event title');
      return;
    }

    try {
      // Parse the selected date
      const [year, month, day] = selectedDate.split('-').map(Number);
      const eventDate = new Date(year, month - 1, day);
      
      // Parse time if provided
      let hours = 12;
      let minutes = 0;
      let isAllDay = true;
      
      if (newEvent.time && newEvent.time.trim()) {
        const timeStr = newEvent.time.trim();
        console.log('Parsing time:', timeStr);
        
        if (timeStr.includes(':') && timeStr.includes(' ')) {
          // Parse formatted time (e.g., "02:30 PM")
          const [timePart, period] = timeStr.split(' ');
          const [h, m] = timePart.split(':').map(Number);
          
          console.log('Parsed parts:', { h, m, period });
          
          if (period === 'PM' && h !== 12) {
            hours = h + 12;
          } else if (period === 'AM' && h === 12) {
            hours = 0;
          } else {
            hours = h;
          }
          minutes = m || 0;
          isAllDay = false;
          
          console.log('Final time values:', { hours, minutes, isAllDay });
        }
      }

      const startDate = new Date(eventDate);
      if (!isAllDay) {
        startDate.setHours(hours, minutes, 0, 0);
      }

      const endDate = new Date(startDate);
      if (!isAllDay) {
        endDate.setHours(startDate.getHours() + 1);
      }

      const event: Event = {
        id: Date.now().toString(),
        title: newEvent.title.trim(),
        description: newEvent.description.trim() || undefined,
        startDate,
        endDate,
        isAllDay,
        color: '#007AFF',
        source: 'manual',
      };

      console.log('Creating event:', event);
      addEvent(event);
      setNewEvent({ title: '', description: '', time: '12:00 PM' });
      setModalVisible(false);
      Alert.alert('Success', 'Event added successfully!');
    } catch (error) {
      Alert.alert('Error', 'Invalid date or time format. Please check your input.');
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteEvent(eventId) },
      ]
    );
  };

  // Get events for selected date
  const selectedDateEvents = events.filter(event => {
    const eventDate = new Date(event.startDate).toISOString().split('T')[0];
    return eventDate === selectedDate;
  });

  // Create marked dates object for calendar indicators
  const getMarkedDates = () => {
    const markedDates: { [key: string]: any } = {};
    
    events.forEach(event => {
      const eventDate = new Date(event.startDate).toISOString().split('T')[0];
      
      if (!markedDates[eventDate]) {
        markedDates[eventDate] = {
          marked: true,
          eventCount: 1,
          events: [event]
        };
      } else {
        markedDates[eventDate].eventCount += 1;
        markedDates[eventDate].events.push(event);
      }
    });
    
    return markedDates;
  };

  const markedDates = getMarkedDates();

  return (
    <>
      <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Calendar</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Calendar */}
        <View style={styles.calendarContainer}>
          <CustomCalendar
            selectedDate={selectedDate}
            onDayPress={handleDayPress}
            markedDates={markedDates}
          />
        </View>

        {/* Events for Selected Date */}
        <View style={styles.eventsSection}>
          <Text style={styles.sectionTitle}>
            Events for {new Date(selectedDate).toLocaleDateString()}
          </Text>
          
          {selectedDateEvents.length > 0 ? (
            selectedDateEvents.map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.eventCard}
                onPress={() => Alert.alert('Event Details', `${event.title}\n${event.description || 'No description'}`)}
              >
                <View style={[styles.eventColor, { backgroundColor: event.color }]} />
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventTime}>
                    {event.isAllDay ? 'All Day' : new Date(event.startDate).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                  {event.description && (
                    <Text style={styles.eventDescription}>{event.description}</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteEvent(event.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No events on this date</Text>
              <Text style={styles.emptyStateSubtext}>Tap the + button to add an event</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Event Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible && !timePickerVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalContainer}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Event</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Event Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="What's happening?"
                value={newEvent.title}
                onChangeText={(text) => setNewEvent({ ...newEvent, title: text })}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => {
                  // Focus moves to next field (description)
                  Keyboard.dismiss();
                }}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Event Time</Text>
              <TouchableOpacity
                style={styles.timePickerButton}
                onPress={() => setTimePickerVisible(true)}
              >
                <Text style={styles.timePickerButtonText}>
                  {newEvent.time || 'Select Time'}
                </Text>
                <Ionicons name="time-outline" size={20} color="#007AFF" />
              </TouchableOpacity>
              <Text style={styles.inputHint}>Tap to select a time for your event</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add details about your event..."
                value={newEvent.description}
                onChangeText={(text) => setNewEvent({ ...newEvent, description: text })}
                multiline
                numberOfLines={3}
                blurOnSubmit={true}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <TouchableOpacity 
              style={styles.saveButton} 
              onPress={() => {
                Keyboard.dismiss();
                handleAddEvent();
              }}
            >
              <Text style={styles.saveButtonText}>Add Event</Text>
            </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </SafeAreaView>

    {/* Time Picker Modal - Outside SafeAreaView */}
    <TimePickerModal
      visible={timePickerVisible}
      onClose={() => setTimePickerVisible(false)}
      onTimeSelect={(time) => setNewEvent({ ...newEvent, time })}
      initialTime={newEvent.time}
    />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  eventsSection: {
    paddingHorizontal: 16,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  eventCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventColor: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 15,
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  eventDescription: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  deleteButton: {
    padding: 5,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 5,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  timePickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  timePickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});