// app/(renter-tabs)/profile.tsx

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Settings, Heart, Calendar, CreditCard, Bell, Circle as HelpCircle, LogOut, ChevronRight, CreditCard as Edit, MapPin, Home, Clock, ShoppingBag } from 'lucide-react-native';
import { router } from 'expo-router';
import { useUserType } from '../context/UserTypeContext';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

export default function RenterProfileScreen() {
    const [emailNotifications, setEmailNotifications] = useState(false);
    const { setUserType } = useUserType();
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const stats = [
        { label: 'Bookings', value: '12', icon: Calendar },
        { label: 'Favorites', value: '8', icon: Heart },
        { label: 'Visits', value: '5', icon: Home },
    ];

    const accountMenuItems = [
        {
            icon: User,
            label: 'Edit Profile',
            iconBg: '#e0f7f4',
            iconColor: '#14B8A6',
            onPress: () => router.push('/profile/user'),
        },
        {
            icon: CreditCard,
            label: 'Payment Methods',
            iconBg: '#e0f2fe',
            iconColor: '#0ea5e9',
            onPress: () => router.push('/profile/payments'),
        },
        {
            icon: Bell,
            label: 'Notifications',
            iconBg: '#fef9c3',
            iconColor: '#eab308',
            onPress: () => router.push('/profile/notifications'),
        },
    ];

    const activityMenuItems = [
        {
            icon: Calendar,
            label: 'My Bookings',
            iconBg: '#f0fdf4',
            iconColor: '#10B981',
            onPress: () => router.push('/(renter-tabs)/bookings'),
        },
        {
            icon: Heart,
            label: 'Favorites',
            iconBg: '#fdf2f8',
            iconColor: '#ec4899',
            onPress: () => router.push('/(renter-tabs)/favorites'),
        },
        {
            icon: Clock,
            label: 'Visit History',
            iconBg: '#f5f3ff',
            iconColor: '#8b5cf6',
            onPress: () => router.push('/visit-history'),
        },
        {
            icon: ShoppingBag,
            label: 'Purchased Properties',
            iconBg: '#e0f7f4',
            iconColor: '#14B8A6',
            onPress: () => router.push('/profile/purchased-properties'),
        },
    ];

    const supportMenuItems = [
        {
            icon: HelpCircle,
            label: 'Help & Support',
            iconBg: '#fff7ed',
            iconColor: '#f97316',
            onPress: () => router.push('/profile/support'),
        },
        {
            icon: Settings,
            label: 'Settings',
            iconBg: '#f1f5f9',
            iconColor: '#64748b',
            onPress: () => router.push('/profile/settings'),
        },
    ];

    const handleSignOut = () => {
        setUserType(null);
        router.replace('/user-type-selection');
    };

    const renderMenuGroup = (title: string, items: typeof accountMenuItems) => (
        <View style={styles.menuGroup}>
            <Text style={styles.groupTitle}>{title}</Text>
            <View style={styles.menuCard}>
                {items.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.menuItem,
                            index < items.length - 1 && styles.menuItemBorder,
                        ]}
                        onPress={item.onPress}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.menuIconContainer, { backgroundColor: item.iconBg }]}>
                            <item.icon size={wp(5)} color={item.iconColor} />
                        </View>
                        <Text style={styles.menuItemLabel}>{item.label}</Text>
                        <ChevronRight size={wp(4.5)} color="#cbd5e1" />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Gradient Banner */}
            <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.banner}>
                <TouchableOpacity style={styles.editImageButton}>
                    <Edit size={wp(4)} color="#fff" />
                </TouchableOpacity>
            </LinearGradient>

            {/* Avatar — overlaps banner */}
            <View style={styles.avatarWrapper}>
                <View style={styles.avatarRing}>
                    <Image
                        source={{ uri: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200' }}
                        style={styles.avatar}
                    />
                </View>
            </View>

            {/* Name & Location */}
            <View style={styles.nameBlock}>
                <Text style={styles.profileName}>Sarah Johnson</Text>
                <View style={styles.locationRow}>
                    <MapPin size={wp(3.5)} color="#14B8A6" />
                    <Text style={styles.locationText}>New York, NY</Text>
                </View>
                <Text style={styles.memberSince}>Renter · Member since Jan 2023</Text>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
                {stats.map((stat, i) => (
                    <View key={i} style={[styles.statItem, i < stats.length - 1 && styles.statDivider]}>
                        <Text style={styles.statValue}>{stat.value}</Text>
                        <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                ))}
            </View>

            {/* Upgrade Banner */}
            <TouchableOpacity activeOpacity={0.85} style={styles.upgradeBanner}>
                <LinearGradient
                    colors={['#14B8A6', '#10B981']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.upgradeBannerGradient}
                >
                    <View>
                        <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
                        <Text style={styles.upgradeSubtitle}>Unlock exclusive listings & early access</Text>
                    </View>
                    <ChevronRight size={wp(5)} color="#fff" />
                </LinearGradient>
            </TouchableOpacity>

            {/* Menu Sections */}
            {renderMenuGroup('Account', accountMenuItems)}
            {renderMenuGroup('Activity', activityMenuItems)}
            {renderMenuGroup('More', supportMenuItems)}

            {/* Preferences */}
            <View style={styles.menuGroup}>
                <Text style={styles.groupTitle}>Preferences</Text>
                <View style={styles.menuCard}>
                    <View style={styles.preferenceRow}>
                        <View style={[styles.menuIconContainer, { backgroundColor: '#e0f7f4' }]}>
                            <Bell size={wp(5)} color="#14B8A6" />
                        </View>
                        <View style={styles.preferenceText}>
                            <Text style={styles.menuItemLabel}>Email Notifications</Text>
                            <Text style={styles.preferenceSubtext}>Receive updates via email</Text>
                        </View>
                        <Switch
                            value={emailNotifications}
                            onValueChange={setEmailNotifications}
                            trackColor={{ false: colors.borderMid, true: '#14B8A6' }}
                            thumbColor="#fff"
                        />
                    </View>
                </View>
            </View>

            {/* Sign Out */}
            <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.8}>
                <LogOut size={wp(4.5)} color="#ef4444" />
                <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>

            {/* App Info */}
            <View style={styles.appInfo}>
                <Text style={styles.appVersion}>MeoTechRent v1.0.0</Text>
                <View style={styles.appLinks}>
                    <TouchableOpacity onPress={() => router.push('/profile/privacy-policy')}>
                        <Text style={styles.appLink}>Privacy Policy</Text>
                    </TouchableOpacity>
                    <Text style={styles.dot}>·</Text>
                    <TouchableOpacity onPress={() => router.push('/profile/terms-of-service')}>
                        <Text style={styles.appLink}>Terms of Service</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: c.bg,
        },
        banner: {
            height: hp(18),
            paddingTop: hp(6),
            paddingHorizontal: wp(5),
            alignItems: 'flex-end',
        },
        editImageButton: {
            width: wp(9),
            height: wp(9),
            borderRadius: wp(4.5),
            backgroundColor: 'rgba(255,255,255,0.25)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        avatarWrapper: {
            alignItems: 'center',
            marginTop: -wp(14),
            marginBottom: hp(1),
        },
        avatarRing: {
            padding: 3,
            borderRadius: wp(16),
            backgroundColor: c.surface,
            shadowColor: '#14B8A6',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
        },
        avatar: {
            width: wp(28),
            height: wp(28),
            borderRadius: wp(14),
        },
        nameBlock: {
            alignItems: 'center',
            paddingHorizontal: wp(5),
            marginBottom: hp(2),
        },
        profileName: {
            fontSize: wp(5.5),
            fontWeight: '700',
            color: c.text,
            marginBottom: hp(0.5),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            marginBottom: hp(0.5),
        },
        locationText: {
            fontSize: wp(3.5),
            color: '#14B8A6',
            fontWeight: '500',
        },
        memberSince: {
            fontSize: wp(3.2),
            color: c.textFaint,
        },
        statsRow: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            marginHorizontal: wp(5),
            borderRadius: wp(4),
            paddingVertical: hp(2),
            marginBottom: hp(2.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
        },
        statItem: {
            flex: 1,
            alignItems: 'center',
        },
        statDivider: {
            borderRightWidth: 1,
            borderRightColor: c.border,
        },
        statValue: {
            fontSize: wp(5.5),
            fontWeight: '700',
            color: c.text,
        },
        statLabel: {
            fontSize: wp(3.2),
            color: c.textFaint,
            marginTop: hp(0.3),
        },
        upgradeBanner: {
            marginHorizontal: wp(5),
            borderRadius: wp(4),
            overflow: 'hidden',
            marginBottom: hp(2.5),
            shadowColor: '#14B8A6',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10,
            elevation: 4,
        },
        upgradeBannerGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
        },
        upgradeTitle: {
            fontSize: wp(4),
            fontWeight: '700',
            color: '#fff',
        },
        upgradeSubtitle: {
            fontSize: wp(3.2),
            color: 'rgba(255,255,255,0.8)',
            marginTop: hp(0.3),
        },
        menuGroup: {
            marginHorizontal: wp(5),
            marginBottom: hp(2.5),
        },
        groupTitle: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: c.textFaint,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: hp(1),
            marginLeft: wp(1),
        },
        menuCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.8),
            gap: wp(3.5),
        },
        menuItemBorder: {
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        menuIconContainer: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(3),
            justifyContent: 'center',
            alignItems: 'center',
        },
        menuItemLabel: {
            flex: 1,
            fontSize: wp(4),
            fontWeight: '500',
            color: c.textSub,
        },
        preferenceRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.8),
            gap: wp(3.5),
        },
        preferenceText: {
            flex: 1,
        },
        preferenceSubtext: {
            fontSize: wp(3.2),
            color: c.textFaint,
            marginTop: hp(0.3),
        },
        signOutButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginHorizontal: wp(5),
            marginBottom: hp(2.5),
            paddingVertical: hp(2),
            borderRadius: wp(4),
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: '#fee2e2',
            gap: wp(2),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        signOutText: {
            fontSize: wp(4),
            fontWeight: '600',
            color: '#ef4444',
        },
        appInfo: {
            alignItems: 'center',
            paddingBottom: hp(5),
        },
        appVersion: {
            fontSize: wp(3.2),
            color: c.textFaint,
            marginBottom: hp(0.8),
        },
        appLinks: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
        },
        appLink: {
            fontSize: wp(3.2),
            color: '#14B8A6',
            fontWeight: '500',
        },
        dot: {
            fontSize: wp(3.5),
            color: c.textFaint,
        },
    });
}
