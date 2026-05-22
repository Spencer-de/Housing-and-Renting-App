// app/inquiries.tsx

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Linking,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    MessageCircle,
    Clock,
    CheckCheck,
    AlertCircle,
    Home,
    Phone,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from './context/ThemeContext';

type InquiryStatus = 'pending' | 'responded';

interface Inquiry {
    id: string;
    renterName: string;
    renterPhone: string;
    propertyTitle: string;
    propertyLocation: string;
    message: string;
    timeAgo: string;
    status: InquiryStatus;
    initials: string;
    avatarColor: string;
}

const mockInquiries: Inquiry[] = [
    {
        id: '1',
        renterName: 'Sarah Johnson',
        renterPhone: '+233550303575',
        propertyTitle: 'Modern Apartment in Downtown',
        propertyLocation: 'Downtown, City Center',
        message: 'Hi, I am interested in renting this apartment. Is it still available? I would like to schedule a viewing this weekend.',
        timeAgo: '2 hours ago',
        status: 'pending',
        initials: 'SJ',
        avatarColor: '#14B8A6',
    },
    {
        id: '2',
        renterName: 'Michael Ofori',
        renterPhone: '+233244123456',
        propertyTitle: 'Sunny 3-Bedroom in East Legon',
        propertyLocation: 'East Legon, Accra',
        message: 'Good day. I saw your listing and I am very interested. Can you tell me more about the lease terms and whether utilities are included?',
        timeAgo: '5 hours ago',
        status: 'pending',
        initials: 'MO',
        avatarColor: '#3B82F6',
    },
    {
        id: '3',
        renterName: 'Ama Asante',
        renterPhone: '+233270987654',
        propertyTitle: 'Cozy Studio near Airport',
        propertyLocation: 'Airport Residential, Accra',
        message: 'Hello! Is the studio still available for a 6-month lease? I can move in next month. Please let me know the deposit requirements.',
        timeAgo: '1 day ago',
        status: 'responded',
        initials: 'AA',
        avatarColor: '#8B5CF6',
    },
    {
        id: '4',
        renterName: 'Kwame Boateng',
        renterPhone: '+233208765432',
        propertyTitle: 'Modern Apartment in Downtown',
        propertyLocation: 'Downtown, City Center',
        message: 'I would love to see this place. What is the earliest available date for a tour? My budget fits perfectly.',
        timeAgo: '1 day ago',
        status: 'pending',
        initials: 'KB',
        avatarColor: '#F59E0B',
    },
    {
        id: '5',
        renterName: 'Abena Mensah',
        renterPhone: '+233501234567',
        propertyTitle: 'Executive Suite at Ridge',
        propertyLocation: 'Ridge, Accra',
        message: 'This property looks amazing! Can we discuss the terms for a 1-year lease? I am ready to sign within the week.',
        timeAgo: '2 days ago',
        status: 'responded',
        initials: 'AM',
        avatarColor: '#EF4444',
    },
    {
        id: '6',
        renterName: 'Kofi Darkwa',
        renterPhone: '+233277654321',
        propertyTitle: 'Sunny 3-Bedroom in East Legon',
        propertyLocation: 'East Legon, Accra',
        message: 'Is there parking available? Also, are pets allowed? I have a small dog. Please advise.',
        timeAgo: '3 days ago',
        status: 'pending',
        initials: 'KD',
        avatarColor: '#10B981',
    },
];

const openWhatsApp = (phone: string, renterName: string, propertyTitle: string) => {
    const message = encodeURIComponent(
        `Hello ${renterName}, thank you for your inquiry about "${propertyTitle}". I would be happy to discuss this with you. `
    );
    const url = `https://wa.me/${phone.replace(/\D/g, '')}?text=${message}`;

    Linking.canOpenURL(url)
        .then(supported => {
            if (supported) {
                Linking.openURL(url);
            } else {
                // Fall back to SMS if WhatsApp is not installed
                const smsUrl = `sms:${phone}`;
                Linking.openURL(smsUrl).catch(() =>
                    Alert.alert('Error', 'Could not open WhatsApp or SMS. Please check if WhatsApp is installed.')
                );
            }
        })
        .catch(() =>
            Alert.alert('Error', 'Could not open WhatsApp. Please try again.')
        );
};

export default function InquiriesScreen() {
    const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'responded'>('all');
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const filtered = useMemo(() => {
        if (activeTab === 'all') return mockInquiries;
        return mockInquiries.filter(i => i.status === activeTab);
    }, [activeTab]);

    const pendingCount   = mockInquiries.filter(i => i.status === 'pending').length;
    const respondedCount = mockInquiries.filter(i => i.status === 'responded').length;

    const InquiryCard = ({ item }: { item: Inquiry }) => (
        <View style={styles.card}>
            {/* Top row: avatar + name + status + time */}
            <View style={styles.cardHeader}>
                <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
                    <Text style={styles.avatarText}>{item.initials}</Text>
                </View>

                <View style={styles.renterInfo}>
                    <Text style={styles.renterName}>{item.renterName}</Text>
                    <View style={styles.timeRow}>
                        <Clock size={wp(3)} color={colors.textFaint} />
                        <Text style={styles.timeText}>{item.timeAgo}</Text>
                    </View>
                </View>

                <View style={[
                    styles.statusBadge,
                    item.status === 'pending' ? styles.statusPending : styles.statusResponded,
                ]}>
                    {item.status === 'pending'
                        ? <AlertCircle size={wp(3)} color="#f59e0b" />
                        : <CheckCheck size={wp(3)} color="#10b981" />
                    }
                    <Text style={[
                        styles.statusText,
                        { color: item.status === 'pending' ? '#f59e0b' : '#10b981' },
                    ]}>
                        {item.status === 'pending' ? 'Pending' : 'Responded'}
                    </Text>
                </View>
            </View>

            {/* Property info */}
            <View style={styles.propertyRow}>
                <Home size={wp(3.5)} color="#3B82F6" />
                <Text style={styles.propertyTitle} numberOfLines={1}>{item.propertyTitle}</Text>
            </View>

            {/* Message */}
            <View style={styles.messageBox}>
                <Text style={styles.messageText} numberOfLines={3}>{item.message}</Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.whatsappBtn}
                    onPress={() => openWhatsApp(item.renterPhone, item.renterName, item.propertyTitle)}
                >
                    <LinearGradient
                        colors={['#25D366', '#128C7E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.whatsappGradient}
                    >
                        {/* WhatsApp icon via SVG path approximation using MessageCircle */}
                        <MessageCircle size={wp(4.5)} color="#fff" />
                        <Text style={styles.whatsappBtnText}>Respond on WhatsApp</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => Linking.openURL(`tel:${item.renterPhone}`)}
                >
                    <Phone size={wp(4)} color="#3B82F6" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Hero header */}
            <LinearGradient colors={['#1d4ed8', '#3B82F6', '#60a5fa']} style={styles.hero}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ArrowLeft size={wp(5.5)} color="#fff" />
                </TouchableOpacity>
                <View style={styles.heroText}>
                    <Text style={styles.heroTitle}>Inquiries</Text>
                    <Text style={styles.heroSubtitle}>Respond to potential renters</Text>
                </View>

                {/* Summary pills */}
                <View style={styles.heroPills}>
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{mockInquiries.length}</Text>
                        <Text style={styles.pillLabel}>Total</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{pendingCount}</Text>
                        <Text style={styles.pillLabel}>Pending</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{respondedCount}</Text>
                        <Text style={styles.pillLabel}>Responded</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Tab bar */}
            <View style={styles.tabBar}>
                {(['all', 'pending', 'responded'] as const).map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.tabActive]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            {tab === 'pending' && pendingCount > 0
                                ? ` (${pendingCount})`
                                : ''}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {filtered.length === 0 ? (
                <View style={styles.empty}>
                    <MessageCircle size={wp(16)} color={colors.borderMid} />
                    <Text style={styles.emptyTitle}>No inquiries here</Text>
                    <Text style={styles.emptyText}>
                        {activeTab === 'responded'
                            ? 'You haven\'t responded to any inquiries yet.'
                            : 'No pending inquiries at the moment.'}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => <InquiryCard item={item} />}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: { flex: 1, backgroundColor: c.bg },

        // Hero
        hero: {
            paddingTop: hp(7),
            paddingBottom: hp(3),
            paddingHorizontal: wp(5),
        },
        backBtn: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: 'rgba(255,255,255,0.2)',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        heroText: {
            marginBottom: hp(2),
        },
        heroTitle: {
            fontSize: wp(6),
            fontWeight: '700',
            color: '#fff',
            marginBottom: hp(0.4),
        },
        heroSubtitle: {
            fontSize: wp(3.5),
            color: 'rgba(255,255,255,0.85)',
        },
        heroPills: {
            flexDirection: 'row',
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: wp(4),
            paddingVertical: hp(1.5),
            paddingHorizontal: wp(5),
            alignItems: 'center',
            gap: wp(4),
            alignSelf: 'flex-start',
        },
        pill: { alignItems: 'center' },
        pillValue: { fontSize: wp(4.5), fontWeight: '700', color: '#fff' },
        pillLabel: { fontSize: wp(3), color: 'rgba(255,255,255,0.8)', marginTop: 2 },
        pillDivider: { width: 1, height: hp(4), backgroundColor: 'rgba(255,255,255,0.35)' },

        // Tabs
        tabBar: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            marginHorizontal: wp(5),
            marginTop: hp(2),
            marginBottom: hp(1.5),
            borderRadius: wp(3),
            padding: wp(1),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        tab: {
            flex: 1,
            paddingVertical: hp(1.2),
            alignItems: 'center',
            borderRadius: wp(2.5),
        },
        tabActive: { backgroundColor: '#3B82F6' },
        tabText: { fontSize: wp(3.5), fontWeight: '600', color: c.textMuted },
        tabTextActive: { color: '#fff' },

        // List
        list: {
            paddingHorizontal: wp(5),
            paddingBottom: hp(4),
            gap: hp(2),
        },

        // Card
        card: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
        },
        cardHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.2),
            gap: wp(3),
        },
        avatar: {
            width: wp(11),
            height: wp(11),
            borderRadius: wp(5.5),
            justifyContent: 'center',
            alignItems: 'center',
        },
        avatarText: {
            fontSize: wp(4),
            fontWeight: '700',
            color: '#fff',
        },
        renterInfo: { flex: 1 },
        renterName: {
            fontSize: wp(4),
            fontWeight: '700',
            color: c.textSub,
            marginBottom: hp(0.3),
        },
        timeRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        timeText: {
            fontSize: wp(3),
            color: c.textFaint,
        },
        statusBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            paddingHorizontal: wp(2),
            paddingVertical: hp(0.5),
            borderRadius: wp(3),
        },
        statusPending:   { backgroundColor: '#fef3c7' },
        statusResponded: { backgroundColor: '#d1fae5' },
        statusText: {
            fontSize: wp(2.8),
            fontWeight: '700',
        },
        propertyRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1.5),
            backgroundColor: '#eff6ff',
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.8),
            borderRadius: wp(2.5),
            marginBottom: hp(1.2),
            borderWidth: 1,
            borderColor: '#bfdbfe',
        },
        propertyTitle: {
            fontSize: wp(3.3),
            fontWeight: '600',
            color: '#3B82F6',
            flex: 1,
        },
        messageBox: {
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(3),
            marginBottom: hp(1.5),
            borderLeftWidth: 3,
            borderLeftColor: '#3B82F6',
        },
        messageText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            lineHeight: wp(5.5),
        },
        actions: {
            flexDirection: 'row',
            gap: wp(2.5),
            alignItems: 'center',
        },
        whatsappBtn: {
            flex: 1,
            borderRadius: wp(3),
            overflow: 'hidden',
        },
        whatsappGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(1.5),
            gap: wp(2),
        },
        whatsappBtnText: {
            fontSize: wp(3.8),
            fontWeight: '700',
            color: '#fff',
        },
        callBtn: {
            width: wp(12),
            height: wp(12),
            borderRadius: wp(3),
            backgroundColor: '#eff6ff',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#bfdbfe',
        },

        // Empty state
        empty: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: hp(10),
            paddingHorizontal: wp(10),
        },
        emptyTitle: {
            fontSize: wp(4.5),
            fontWeight: '700',
            color: c.textSub,
            marginTop: hp(2),
            marginBottom: hp(1),
        },
        emptyText: {
            fontSize: wp(3.8),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp(6),
        },
    });
}
