import React, { useState, useMemo } from 'react';
import {
    StyleSheet,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, TrendingUp, Users, DollarSign, Eye } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import Header from '../components/Greetings';
import RecentProperties from '../components/RecentProperties';
import { featuredProperties } from '../data/Properties';
import { useTheme, ThemeColors } from '../context/ThemeContext';

export default function OwnerHomeScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [favorites, setFavorites] = useState<number[]>([]);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const toggleFavorite = (propertyId: number) => {
        setFavorites(prev =>
            prev.includes(propertyId)
                ? prev.filter(id => id !== propertyId)
                : [...prev, propertyId]
        );
    };

    const recentInquiries = [
        { id: '1', name: 'Sarah Johnson',  phone: '+233550303575', property: 'Modern Apartment Downtown',      timeAgo: '2 hours ago' },
        { id: '2', name: 'Michael Ofori',  phone: '+233244123456', property: 'Sunny 3-Bedroom in East Legon', timeAgo: '5 hours ago' },
        { id: '3', name: 'Ama Asante',     phone: '+233270987654', property: 'Cozy Studio near Airport',      timeAgo: '1 day ago'   },
    ];

    const stats = [
        { label: 'Active Listings', value: '5', icon: TrendingUp, color: '#10B981' },
        { label: 'Total Views', value: '1.2k', icon: Eye, color: '#3B82F6' },
        { label: 'Inquiries', value: '24', icon: Users, color: '#F59E0B' },
        { label: 'Monthly Revenue', value: '$6.8k', icon: DollarSign, color: '#EF4444' },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Header
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                userType="owner"
            />

            <View style={styles.statsContainer}>
                <View style={styles.statsHeader}>
                    <Text style={styles.statsTitle}>Dashboard Overview</Text>
                    <TouchableOpacity
                        style={styles.addPropertyButton}
                        onPress={() => router.push('/(owner-tabs)/upload')}
                    >
                        <LinearGradient
                            colors={['#3B82F6', '#2563EB']}
                            style={styles.addPropertyGradient}
                        >
                            <Plus size={wp(4)} color="#fff" />
                            <Text style={styles.addPropertyText}>Add Property</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsGrid}>
                    {stats.map((stat, index) => (
                        <View key={index} style={styles.statCard}>
                            <View style={[styles.statIconContainer, { backgroundColor: stat.color + '20' }]}>
                                <stat.icon size={wp(6)} color={stat.color} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Inquiries</Text>
                    <TouchableOpacity onPress={() => router.push('/inquiries')}>
                        <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.inquiriesContainer}>
                    {recentInquiries.map((inquiry, index) => (
                        <View key={inquiry.id} style={[styles.inquiryCard, index === recentInquiries.length - 1 && styles.inquiryCardLast]}>
                            <View style={styles.inquiryInfo}>
                                <Text style={styles.inquiryName}>{inquiry.name}</Text>
                                <Text style={styles.inquiryProperty}>{inquiry.property}</Text>
                                <Text style={styles.inquiryTime}>{inquiry.timeAgo}</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.respondButton}
                                onPress={() => {
                                    const msg = encodeURIComponent(
                                        `Hello ${inquiry.name}, thank you for your inquiry about "${inquiry.property}". I would be happy to discuss this with you. `
                                    );
                                    Linking.openURL(`https://wa.me/${inquiry.phone.replace(/\D/g, '')}?text=${msg}`);
                                }}
                            >
                                <Text style={styles.respondButtonText}>Respond</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            </View>

            <RecentProperties
                properties={featuredProperties}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                title="My Properties"
                showOwnerActions={true}
            />
        </ScrollView>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: c.bg,
        },
        statsContainer: {
            paddingHorizontal: wp(5),
            marginBottom: hp(3),
        },
        statsHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2.5),
        },
        statsTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        addPropertyButton: {
            borderRadius: wp(3),
            overflow: 'hidden',
        },
        addPropertyGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            gap: wp(1.5),
        },
        addPropertyText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#fff',
        },
        statsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(3),
        },
        statCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            alignItems: 'center',
            flex: 1,
            minWidth: wp(40),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        statIconContainer: {
            width: wp(12),
            height: wp(12),
            borderRadius: wp(6),
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        statValue: {
            fontSize: wp(6),
            fontWeight: 'bold',
            color: c.text,
            marginBottom: hp(0.5),
        },
        statLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            textAlign: 'center',
        },
        section: {
            paddingHorizontal: wp(5),
            marginBottom: hp(3),
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        sectionTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        seeAllText: {
            fontSize: wp(3.5),
            color: '#3B82F6',
            fontWeight: '600',
        },
        inquiriesContainer: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        inquiryCard: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: wp(4),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        inquiryCardLast: {
            borderBottomWidth: 0,
        },
        inquiryInfo: {
            flex: 1,
        },
        inquiryName: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        inquiryProperty: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginBottom: hp(0.5),
        },
        inquiryTime: {
            fontSize: wp(3),
            color: c.textFaint,
        },
        respondButton: {
            backgroundColor: '#3B82F6',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1),
            borderRadius: wp(2),
        },
        respondButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#fff',
        },
    });
}
