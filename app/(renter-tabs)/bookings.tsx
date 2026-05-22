// app/(renter-tabs)/bookings.tsx

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Linking,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, MapPin, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Phone, MessageCircle } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const bookings = [
    {
        id: 1,
        property: 'Modern Apartment Downtown',
        location: 'Downtown, City Center',
        image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        date: '2024-01-15',
        time: '2:00 PM',
        status: 'confirmed',
        owner: 'John Smith',
        phone: '+233550303575',
    },
    {
        id: 2,
        property: 'Cozy Studio Near University',
        location: 'University District',
        image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        date: '2024-01-18',
        time: '10:00 AM',
        status: 'pending',
        owner: 'Sarah Johnson',
        phone: '+233561791715',
    },
];

export default function BookingsScreen() {
    const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return '#10B981';
            case 'pending':   return '#F59E0B';
            case 'cancelled': return '#EF4444';
            default:          return '#64748b';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed': return CheckCircle;
            case 'cancelled': return AlertCircle;
            default:          return Clock;
        }
    };

    const openWhatsApp = (phone: string) => {
        const sanitised = phone.replace(/[^\d]/g, '');
        const url = `https://wa.me/${sanitised}`;
        Linking.canOpenURL(url)
            .then((supported) => {
                if (supported) {
                    Linking.openURL(url);
                } else {
                    Alert.alert('WhatsApp not found', 'Please install WhatsApp to message the owner.');
                }
            })
            .catch(() => Alert.alert('Error', 'Could not open WhatsApp.'));
    };

    const BookingCard = ({ booking }: { booking: typeof bookings[0] }) => {
        const StatusIcon = getStatusIcon(booking.status);
        const statusColor = getStatusColor(booking.status);

        return (
            <View style={styles.bookingCard}>
                <Image source={{ uri: booking.image }} style={styles.propertyImage} />
                <View style={styles.bookingInfo}>
                    <View style={styles.bookingHeader}>
                        <Text style={styles.propertyTitle}>{booking.property}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                            <StatusIcon size={wp(3.5)} color={statusColor} />
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.locationRow}>
                        <MapPin size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.locationText}>{booking.location}</Text>
                    </View>

                    <View style={styles.dateTimeRow}>
                        <Calendar size={wp(4)} color="#14B8A6" />
                        <Text style={styles.dateText}>{booking.date}</Text>
                        <Clock size={wp(4)} color="#14B8A6" />
                        <Text style={styles.timeText}>{booking.time}</Text>
                    </View>

                    <View style={styles.ownerInfo}>
                        <Text style={styles.ownerLabel}>Property Owner:</Text>
                        <Text style={styles.ownerName}>{booking.owner}</Text>
                    </View>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.contactButton}>
                            <Phone size={wp(4)} color="#14B8A6" />
                            <Text style={styles.contactButtonText}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.messageButton}
                            onPress={() => openWhatsApp(booking.phone)}
                        >
                            <LinearGradient
                                colors={['#14B8A6', '#10B981']}
                                style={styles.messageButtonGradient}
                            >
                                <MessageCircle size={wp(4)} color="#fff" />
                                <Text style={styles.messageButtonText}>WhatsApp</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.header}>
                <Text style={styles.headerTitle}>My Bookings</Text>
                <Text style={styles.headerSubtitle}>Manage your property viewings</Text>
            </LinearGradient>

            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
                    onPress={() => setActiveTab('upcoming')}
                >
                    <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
                        Upcoming
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'past' && styles.activeTab]}
                    onPress={() => setActiveTab('past')}
                >
                    <Text style={[styles.tabText, activeTab === 'past' && styles.activeTabText]}>
                        Past Visits
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {activeTab === 'upcoming' ? (
                    <View style={styles.bookingsContainer}>
                        {bookings.length > 0 ? (
                            bookings.map((booking) => (
                                <BookingCard key={booking.id} booking={booking} />
                            ))
                        ) : (
                            <View style={styles.emptyState}>
                                <Calendar size={wp(12)} color={colors.borderMid} />
                                <Text style={styles.emptyTitle}>No Upcoming Bookings</Text>
                                <Text style={styles.emptyDescription}>
                                    When you schedule property viewings, they'll appear here
                                </Text>
                            </View>
                        )}
                    </View>
                ) : (
                    <View style={styles.emptyState}>
                        <Calendar size={wp(12)} color={colors.borderMid} />
                        <Text style={styles.emptyTitle}>No Past Visits</Text>
                        <Text style={styles.emptyDescription}>
                            Your completed property viewings will be shown here
                        </Text>
                    </View>
                )}

                <View style={styles.tipsContainer}>
                    <Text style={styles.tipsTitle}>Booking Tips</Text>
                    <View style={styles.tipsList}>
                        {[
                            'Arrive 5 minutes early for your viewing',
                            'Bring a list of questions to ask',
                            'Take photos if permitted',
                        ].map((tip, i) => (
                            <View key={i} style={styles.tipItem}>
                                <CheckCircle size={wp(4)} color="#10B981" />
                                <Text style={styles.tipText}>{tip}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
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
            paddingTop: hp(8),
            paddingBottom: hp(3),
            paddingHorizontal: wp(5),
        },
        headerTitle: {
            fontSize: wp(6),
            fontWeight: 'bold',
            color: '#fff',
            marginBottom: hp(1),
        },
        headerSubtitle: {
            fontSize: wp(4),
            color: 'rgba(255,255,255,0.8)',
        },
        tabContainer: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            marginHorizontal: wp(5),
            marginTop: hp(2),
            borderRadius: wp(3),
            padding: wp(1),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        tab: {
            flex: 1,
            paddingVertical: hp(1.5),
            alignItems: 'center',
            borderRadius: wp(2),
        },
        activeTab: {
            backgroundColor: '#14B8A6',
        },
        tabText: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textMuted,
        },
        activeTabText: {
            color: '#fff',
        },
        content: {
            flex: 1,
            paddingHorizontal: wp(5),
            marginTop: hp(2),
        },
        bookingsContainer: {
            paddingBottom: hp(2),
        },
        bookingCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            marginBottom: hp(2),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
        },
        propertyImage: {
            width: '100%',
            height: hp(20),
            resizeMode: 'cover',
        },
        bookingInfo: {
            padding: wp(4),
        },
        bookingHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: hp(1.5),
        },
        propertyTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            flex: 1,
            marginRight: wp(2),
        },
        statusBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.5),
            borderRadius: wp(3),
            gap: wp(1),
        },
        statusText: {
            fontSize: wp(3),
            fontWeight: '600',
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
            gap: wp(1.5),
        },
        locationText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        dateTimeRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
            gap: wp(2),
        },
        dateText: {
            fontSize: wp(3.5),
            color: c.textSub,
            fontWeight: '500',
            marginRight: wp(2),
        },
        timeText: {
            fontSize: wp(3.5),
            color: c.textSub,
            fontWeight: '500',
        },
        ownerInfo: {
            flexDirection: 'row',
            marginBottom: hp(2),
        },
        ownerLabel: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginRight: wp(1.5),
        },
        ownerName: {
            fontSize: wp(3.5),
            color: c.textSub,
            fontWeight: '600',
        },
        actionButtons: {
            flexDirection: 'row',
            gap: wp(3),
        },
        contactButton: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(1.5),
            borderRadius: wp(2.5),
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: '#14B8A6',
            gap: wp(1.5),
        },
        contactButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#14B8A6',
        },
        messageButton: {
            flex: 1,
            borderRadius: wp(2.5),
            overflow: 'hidden',
        },
        messageButtonGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(1.5),
            gap: wp(1.5),
        },
        messageButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#fff',
        },
        emptyState: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(8),
        },
        emptyTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(2),
            marginBottom: hp(1),
        },
        emptyDescription: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            paddingHorizontal: wp(5),
            lineHeight: wp(6),
        },
        tipsContainer: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            marginVertical: hp(2),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        tipsTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        tipsList: {
            gap: hp(1.5),
        },
        tipItem: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: wp(3),
        },
        tipText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            lineHeight: wp(5.5),
            flex: 1,
        },
    });
}
