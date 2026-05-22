import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    TextInput,
    FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Send,
    Check,
    History,
} from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, ThemeColors } from './context/ThemeContext';

export default function ScheduleVisitScreen() {
    const { propertyId, propertyTitle, propertyLocation } = useLocalSearchParams();
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const saveVisitToHistory = async (visitData: any) => {
        try {
            const existingHistory = await AsyncStorage.getItem('visitHistory');
            const history = existingHistory ? JSON.parse(existingHistory) : [];

            const newVisit = {
                id: Date.now().toString(),
                propertyId: visitData.propertyId,
                propertyTitle: visitData.propertyTitle,
                propertyLocation: visitData.propertyLocation,
                selectedDate: visitData.selectedDate,
                selectedTimeSlot: visitData.selectedTimeSlot,
                notes: visitData.notes,
                scheduledAt: new Date().toISOString(),
                status: 'scheduled',
            };

            history.unshift(newVisit);
            await AsyncStorage.setItem('visitHistory', JSON.stringify(history));
            console.log('Visit saved to history:', newVisit);
        } catch (error) {
            console.error('Error saving visit to history:', error);
        }
    };

    const handleViewHistory = () => {
        router.push('/visit-history');
    };

    const generateCalendarDates = () => {
        const dates = [];
        const today = new Date();

        for (let i = 1; i <= 30; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            dates.push(date);
        }
        return dates;
    };

    const timeSlots = [
        '9:00 AM',
        '10:00 AM',
        '11:00 AM',
        '12:00 PM',
        '1:00 PM',
        '2:00 PM',
        '3:00 PM',
        '4:00 PM',
        '5:00 PM',
        '6:00 PM',
    ];

    const calendarDates = generateCalendarDates();

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatFullDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleSubmitVisit = async () => {
        if (!selectedDate || !selectedTimeSlot) {
            Alert.alert('Missing Information', 'Please select both a date and time for your visit.');
            return;
        }

        setIsSubmitting(true);

        const visitData = {
            propertyId,
            propertyTitle,
            propertyLocation,
            selectedDate: selectedDate.toISOString(),
            selectedTimeSlot,
            notes,
        };

        await saveVisitToHistory(visitData);

        setTimeout(() => {
            setIsSubmitting(false);
            Alert.alert(
                'Visit Scheduled!',
                `Your visit has been scheduled for ${formatFullDate(selectedDate)} at ${selectedTimeSlot}. The property owner will be notified and will contact you to confirm. You can view your visit history anytime.`,
                [
                    {
                        text: 'View History',
                        onPress: () => router.push('/visit-history'),
                    },
                    {
                        text: 'OK',
                        onPress: () => router.back(),
                    },
                ]
            );
        }, 2000);
    };

    const isDateSelected = (date: Date) => {
        return selectedDate?.toDateString() === date.toDateString();
    };

    const CalendarItem = ({ date }: { date: Date }) => (
        <TouchableOpacity
            style={[
                styles.calendarItem,
                isDateSelected(date) && styles.calendarItemSelected,
            ]}
            onPress={() => setSelectedDate(date)}
        >
            <Text style={[
                styles.calendarDay,
                isDateSelected(date) && styles.calendarDaySelected,
            ]}>
                {date.getDate()}
            </Text>
            <Text style={[
                styles.calendarWeekday,
                isDateSelected(date) && styles.calendarWeekdaySelected,
            ]}>
                {formatDate(date).split(' ')[0]}
            </Text>
        </TouchableOpacity>
    );

    const TimeSlotItem = ({ timeSlot }: { timeSlot: string }) => (
        <TouchableOpacity
            style={[
                styles.timeSlot,
                selectedTimeSlot === timeSlot && styles.timeSlotSelected,
            ]}
            onPress={() => setSelectedTimeSlot(timeSlot)}
        >
            <Clock
                size={wp(4)}
                color={selectedTimeSlot === timeSlot ? '#fff' : '#14B8A6'}
            />
            <Text style={[
                styles.timeSlotText,
                selectedTimeSlot === timeSlot && styles.timeSlotTextSelected,
            ]}>
                {timeSlot}
            </Text>
            {selectedTimeSlot === timeSlot && (
                <Check size={wp(4)} color="#fff" />
            )}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp(6)} color={colors.textSub} />
                </TouchableOpacity>

                <View style={styles.headerTitle}>
                    <Text style={styles.headerText}>Schedule Visit</Text>
                    <View style={styles.propertyInfo}>
                        <MapPin size={wp(4)} color={colors.textMuted} />
                        <Text style={styles.propertyLocation} numberOfLines={1}>
                            {propertyLocation || 'Property Location'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.historyButton}
                    onPress={handleViewHistory}
                >
                    <History size={wp(5)} color="#14B8A6" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.propertySection}>
                    <Text style={styles.propertyTitle}>
                        {propertyTitle || 'Property Name'}
                    </Text>
                    <Text style={styles.sectionSubtitle}>
                        Select your preferred date and time to visit this property
                    </Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Calendar size={wp(5)} color="#14B8A6" />
                        <Text style={styles.sectionTitle}>Select Date</Text>
                    </View>

                    <FlatList
                        data={calendarDates}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.calendarContainer}
                        renderItem={({ item }) => <CalendarItem date={item} />}
                        keyExtractor={(item) => item.toISOString()}
                        style={styles.calendarList}
                    />
                </View>

                {selectedDate && (
                    <View style={styles.selectedDateSection}>
                        <Text style={styles.selectedDateTitle}>Selected Date:</Text>
                        <Text style={styles.selectedDateText}>
                            {formatFullDate(selectedDate)}
                        </Text>
                    </View>
                )}

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Clock size={wp(5)} color="#14B8A6" />
                        <Text style={styles.sectionTitle}>Select Time</Text>
                    </View>

                    <View style={styles.timeSlotsGrid}>
                        {timeSlots.map((timeSlot) => (
                            <TimeSlotItem key={timeSlot} timeSlot={timeSlot} />
                        ))}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Additional Notes (Optional)</Text>
                    <Text style={styles.sectionSubtitle}>
                        Any specific requirements or questions for the property owner
                    </Text>

                    <TextInput
                        style={styles.notesInput}
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="e.g., I'm interested in the parking situation, pet policy, etc."
                        placeholderTextColor={colors.textFaint}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </View>
            </ScrollView>

            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={styles.historyButtonBottom}
                    onPress={handleViewHistory}
                >
                    <History size={wp(4)} color={colors.textMuted} />
                    <Text style={styles.historyButtonText}>View History</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.submitButton, (!selectedDate || !selectedTimeSlot) && styles.submitButtonDisabled]}
                    onPress={handleSubmitVisit}
                    disabled={!selectedDate || !selectedTimeSlot || isSubmitting}
                >
                    <LinearGradient
                        colors={(!selectedDate || !selectedTimeSlot) ? ['#94a3b8', '#94a3b8'] : ['#14B8A6', '#10B981']}
                        style={styles.submitButtonGradient}
                    >
                        <Send size={wp(5)} color="#fff" />
                        <Text style={styles.submitButtonText}>
                            {isSubmitting ? 'Scheduling...' : 'Schedule Visit'}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: c.bg,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingTop: hp(8),
            paddingBottom: hp(2),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        backButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: c.surfaceAlt,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: wp(4),
        },
        headerTitle: {
            flex: 1,
        },
        historyButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: '#f0fdfa',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#14B8A6',
        },
        headerText: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        propertyInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        propertyLocation: {
            fontSize: wp(3.5),
            color: c.textMuted,
            flex: 1,
        },
        content: {
            flex: 1,
        },
        propertySection: {
            backgroundColor: c.surface,
            padding: wp(5),
            marginBottom: hp(1.5),
        },
        propertyTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        sectionSubtitle: {
            fontSize: wp(4),
            color: c.textMuted,
            lineHeight: wp(5.5),
        },
        section: {
            backgroundColor: c.surface,
            marginHorizontal: wp(5),
            marginBottom: hp(1.5),
            borderRadius: wp(4),
            padding: wp(5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 2,
        },
        sectionHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
            marginBottom: hp(2),
        },
        sectionTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        calendarList: {
            flexGrow: 0,
        },
        calendarContainer: {
            paddingHorizontal: wp(2),
            gap: wp(3),
        },
        calendarItem: {
            width: wp(16),
            height: hp(9),
            borderRadius: wp(4),
            borderWidth: 2,
            borderColor: c.borderMid,
            backgroundColor: c.surfaceAlt,
            justifyContent: 'center',
            alignItems: 'center',
            marginHorizontal: wp(1),
        },
        calendarItemSelected: {
            borderColor: '#14B8A6',
            backgroundColor: '#14B8A6',
        },
        calendarDay: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.2),
        },
        calendarDaySelected: {
            color: '#fff',
        },
        calendarWeekday: {
            fontSize: wp(3),
            color: c.textMuted,
            fontWeight: '500',
        },
        calendarWeekdaySelected: {
            color: '#fff',
        },
        selectedDateSection: {
            backgroundColor: '#f0fdfa',
            marginHorizontal: wp(5),
            marginBottom: hp(1.5),
            borderRadius: wp(4),
            padding: wp(4),
            borderLeftWidth: 4,
            borderLeftColor: '#14B8A6',
        },
        selectedDateTitle: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#14B8A6',
            marginBottom: hp(0.5),
        },
        selectedDateText: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
        },
        timeSlotsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(3),
        },
        timeSlot: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#f0fdfa',
            borderWidth: 2,
            borderColor: '#14B8A6',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.2),
            borderRadius: wp(6),
            gap: wp(2),
            minWidth: wp(28),
        },
        timeSlotSelected: {
            backgroundColor: '#14B8A6',
            borderColor: '#14B8A6',
        },
        timeSlotText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#14B8A6',
        },
        timeSlotTextSelected: {
            color: '#fff',
        },
        notesInput: {
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(3),
            padding: wp(4),
            fontSize: wp(4),
            color: c.textSub,
            backgroundColor: c.surfaceAlt,
            minHeight: hp(12),
            marginTop: hp(1),
        },
        bottomContainer: {
            backgroundColor: c.surface,
            paddingHorizontal: wp(5),
            paddingVertical: hp(2.5),
            paddingBottom: hp(5),
            borderTopWidth: 1,
            borderTopColor: c.border,
            gap: hp(1.5),
        },
        historyButtonBottom: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            paddingVertical: hp(1.5),
            gap: wp(2),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        historyButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: c.textMuted,
        },
        submitButton: {
            borderRadius: wp(4),
            overflow: 'hidden',
        },
        submitButtonDisabled: {
            opacity: 0.6,
        },
        submitButtonGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(2.2),
            gap: wp(2),
        },
        submitButtonText: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#fff',
        },
    });
}
