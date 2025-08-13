import React from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity } from 'react-native';
import { Calendar, CalendarList, Agenda } from 'react-native-calendars';
import { useStore } from '../store/useStore';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { Event } from '../types';

interface CalendarViewProps {
  onEventPress?: (event: Event) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onEventPress }) => {
  const { 
    events, 
    selectedDate, 
    setSelectedDate, 
    calendarView,
    preferences 
  } = useStore();

  const markedDates = React.useMemo(() => {
    const marked: any = {};
    
    events.forEach(event => {
      const dateKey = format(event.startDate, 'yyyy-MM-dd');
      if (!marked[dateKey]) {
        marked[dateKey] = { dots: [] };
      }
      marked[dateKey].dots.push({
        color: event.color,
        selectedDotColor: event.color,
      });
    });

    // Mark selected date
    const selectedKey = format(selectedDate, 'yyyy-MM-dd');
    marked[selectedKey] = {
      ...marked[selectedKey],
      selected: true,
      selectedColor: '#007AFF',
    };

    return marked;
  }, [events, selectedDate]);

  const getEventsForDate = (date: Date) => {
    return events.filter(event => 
      isSameDay(event.startDate, date)
    ).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  };

  const renderMonthView = () => (
    <Calendar
      current={format(selectedDate, 'yyyy-MM-dd')}
      onDayPress={(day) => setSelectedDate(new Date(day.timestamp))}
      markedDates={markedDates}
      markingType="multi-dot"
      theme={{
        backgroundColor: '#ffffff',
        calendarBackground: '#ffffff',
        textSectionTitleColor: '#b6c1cd',
        selectedDayBackgroundColor: '#007AFF',
        selectedDayTextColor: '#ffffff',
        todayTextColor: '#007AFF',
        dayTextColor: '#2d4150',
        textDisabledColor: '#d9e1e8',
        dotColor: '#00adf5',
        selectedDotColor: '#ffffff',
        arrowColor: '#007AFF',
        disabledArrowColor: '#d9e1e8',
        monthTextColor: '#2d4150',
        indicatorColor: '#007AFF',
        textDayFontFamily: 'System',
        textMonthFontFamily: 'System',
        textDayHeaderFontFamily: 'System',
        textDayFontWeight: '300',
        textMonthFontWeight: 'bold',
        textDayHeaderFontWeight: '300',
        textDayFontSize: 16,
        textMonthFontSize: 16,
        textDayHeaderFontSize: 13
      }}
    />
  );

  const renderWeekView = () => {
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: preferences.weekStartsOn });
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
      <View style={styles.weekView}>
        <View style={styles.weekHeader}>
          {weekDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.weekDay,
                isSameDay(day, selectedDate) && styles.selectedWeekDay
              ]}
              onPress={() => setSelectedDate(day)}
            >
              <Text style={[
                styles.weekDayText,
                isSameDay(day, selectedDate) && styles.selectedWeekDayText
              ]}>
                {format(day, 'EEE')}
              </Text>
              <Text style={[
                styles.weekDayNumber,
                isSameDay(day, selectedDate) && styles.selectedWeekDayNumber
              ]}>
                {format(day, 'd')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView style={styles.weekEvents}>
          {weekDays.map((day, index) => {
            const dayEvents = getEventsForDate(day);
            return (
              <View key={index} style={styles.dayEventsContainer}>
                <Text style={styles.dayLabel}>{format(day, 'EEEE, MMM d')}</Text>
                {dayEvents.length === 0 ? (
                  <Text style={styles.noEventsText}>No events</Text>
                ) : (
                  dayEvents.map(event => (
                    <TouchableOpacity
                      key={event.id}
                      style={[styles.eventItem, { borderLeftColor: event.color }]}
                      onPress={() => onEventPress?.(event)}
                    >
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventTime}>
                        {format(event.startDate, 'h:mm a')} - {format(event.endDate, 'h:mm a')}
                      </Text>
                      {event.location && (
                        <Text style={styles.eventLocation}>{event.location}</Text>
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(selectedDate);
    
    return (
      <View style={styles.dayView}>
        <Text style={styles.dayTitle}>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</Text>
        <ScrollView style={styles.dayEvents}>
          {dayEvents.length === 0 ? (
            <Text style={styles.noEventsText}>No events for this day</Text>
          ) : (
            dayEvents.map(event => (
              <TouchableOpacity
                key={event.id}
                style={[styles.eventItem, { borderLeftColor: event.color }]}
                onPress={() => onEventPress?.(event)}
              >
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventTime}>
                  {format(event.startDate, 'h:mm a')} - {format(event.endDate, 'h:mm a')}
                </Text>
                {event.location && (
                  <Text style={styles.eventLocation}>{event.location}</Text>
                )}
                {event.description && (
                  <Text style={styles.eventDescription}>{event.description}</Text>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    );
  };

  const renderAgendaView = () => (
    <Agenda
      items={{}}
      loadItemsForMonth={() => {}}
      selected={format(selectedDate, 'yyyy-MM-dd')}
      renderItem={(item) => (
        <TouchableOpacity style={styles.agendaItem}>
          <Text>{item.name}</Text>
        </TouchableOpacity>
      )}
      renderEmptyDate={() => (
        <View style={styles.emptyDate}>
          <Text>No events</Text>
        </View>
      )}
      rowHasChanged={(r1, r2) => r1.name !== r2.name}
    />
  );

  const renderView = () => {
    switch (calendarView) {
      case 'month':
        return renderMonthView();
      case 'week':
        return renderWeekView();
      case 'day':
        return renderDayView();
      case 'agenda':
        return renderAgendaView();
      default:
        return renderWeekView();
    }
  };

  return (
    <View style={styles.container}>
      {renderView()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  weekView: {
    flex: 1,
  },
  weekHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  selectedWeekDay: {
    backgroundColor: '#007AFF',
  },
  weekDayText: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },
  selectedWeekDayText: {
    color: '#ffffff',
  },
  weekDayNumber: {
    fontSize: 16,
    color: '#212529',
    fontWeight: 'bold',
    marginTop: 2,
  },
  selectedWeekDayNumber: {
    color: '#ffffff',
  },
  weekEvents: {
    flex: 1,
    padding: 16,
  },
  dayEventsContainer: {
    marginBottom: 24,
  },
  dayLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  dayView: {
    flex: 1,
    padding: 16,
  },
  dayTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 16,
    textAlign: 'center',
  },
  dayEvents: {
    flex: 1,
  },
  eventItem: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 14,
    color: '#6c757d',
    fontStyle: 'italic',
  },
  eventDescription: {
    fontSize: 14,
    color: '#495057',
    marginTop: 8,
  },
  noEventsText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 32,
  },
  agendaItem: {
    backgroundColor: 'white',
    flex: 1,
    borderRadius: 5,
    padding: 10,
    marginRight: 10,
    marginTop: 17,
  },
  emptyDate: {
    height: 15,
    flex: 1,
    paddingTop: 30,
  },
});