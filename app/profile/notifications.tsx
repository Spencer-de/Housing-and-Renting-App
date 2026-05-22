import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { ArrowLeft, Bell, Mail, Smartphone, MessageCircle } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

export default function NotificationsScreen() {
    const [notifications, setNotifications] = useState({
        pushNotifications: true,
        emailNotifications: false,
        smsNotifications: true,
        newListings: true,
        priceUpdates: false,
        favorites: true,
        messages: true,
        reviews: true,
        promotions: false,
    });
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const updateNotification = (key: string, value: boolean) => {
        setNotifications(prev => ({
            ...prev,
            [key]: value,
        }));
    };

    const notificationCategories = [
        {
            title: 'Delivery Methods',
            items: [
                {
                    key: 'pushNotifications',
                    label: 'Push Notifications',
                    description: 'Receive notifications on your device',
                    icon: Smartphone,
                },
                {
                    key: 'emailNotifications',
                    label: 'Email Notifications',
                    description: 'Receive updates via email',
                    icon: Mail,
                },
                {
                    key: 'smsNotifications',
                    label: 'SMS Notifications',
                    description: 'Receive text message updates',
                    icon: MessageCircle,
                },
            ],
        },
        {
            title: 'What to notify me about',
            items: [
                {
                    key: 'newListings',
                    label: 'New Listings',
                    description: 'When new properties match your criteria',
                    icon: Bell,
                },
                {
                    key: 'priceUpdates',
                    label: 'Price Changes',
                    description: 'When prices change on saved properties',
                    icon: Bell,
                },
                {
                    key: 'favorites',
                    label: 'Favorites Updates',
                    description: 'Updates about your favorite properties',
                    icon: Bell,
                },
                {
                    key: 'messages',
                    label: 'New Messages',
                    description: 'When you receive new messages',
                    icon: Bell,
                },
                {
                    key: 'reviews',
                    label: 'Review Requests',
                    description: 'When someone asks for a review',
                    icon: Bell,
                },
                {
                    key: 'promotions',
                    label: 'Promotions & Offers',
                    description: 'Special deals and promotions',
                    icon: Bell,
                },
            ],
        },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp('6%')} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>
                {notificationCategories.map((category, categoryIndex) => (
                    <View key={categoryIndex} style={styles.categoryContainer}>
                        <Text style={styles.categoryTitle}>{category.title}</Text>

                        {category.items.map((item) => (
                            <View key={item.key} style={styles.notificationItem}>
                                <View style={styles.itemLeft}>
                                    <View style={styles.iconContainer}>
                                        <item.icon size={wp('5%')} color="#14B8A6" />
                                    </View>
                                    <View style={styles.itemInfo}>
                                        <Text style={styles.itemLabel}>{item.label}</Text>
                                        <Text style={styles.itemDescription}>{item.description}</Text>
                                    </View>
                                </View>
                                <Switch
                                    value={notifications[item.key as keyof typeof notifications]}
                                    onValueChange={(value) => updateNotification(item.key, value)}
                                    trackColor={{ false: colors.borderMid, true: '#14B8A6' }}
                                    thumbColor={'#fff'}
                                />
                            </View>
                        ))}
                    </View>
                ))}

                <View style={styles.quietHoursContainer}>
                    <Text style={styles.categoryTitle}>Quiet Hours</Text>
                    <View style={styles.quietHoursCard}>
                        <Text style={styles.quietHoursText}>Do not disturb from 10:00 PM to 8:00 AM</Text>
                        <TouchableOpacity style={styles.editButton}>
                            <Text style={styles.editButtonText}>Edit</Text>
                        </TouchableOpacity>
                    </View>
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
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: hp('7%'),
            paddingBottom: hp('2.5%'),
            paddingHorizontal: wp('5%'),
            backgroundColor: c.surface,
        },
        backButton: {
            width: wp('10%'),
            height: wp('10%'),
            justifyContent: 'center',
            alignItems: 'center',
        },
        headerTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
        },
        placeholder: {
            width: wp('10%'),
        },
        content: {
            padding: wp('5%'),
        },
        categoryContainer: {
            marginBottom: hp('4%'),
        },
        categoryTitle: {
            fontSize: wp('4.5%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('2%'),
        },
        notificationItem: {
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            padding: wp('4%'),
            marginBottom: hp('1%'),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        itemLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        iconContainer: {
            width: wp('10%'),
            height: wp('10%'),
            borderRadius: wp('5%'),
            backgroundColor: '#f0fdfa',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: wp('3%'),
        },
        itemInfo: {
            flex: 1,
        },
        itemLabel: {
            fontSize: wp('4%'),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp('0.5%'),
        },
        itemDescription: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
        },
        quietHoursContainer: {
            marginTop: hp('2%'),
        },
        quietHoursCard: {
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            padding: wp('4%'),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        quietHoursText: {
            fontSize: wp('4%'),
            color: c.textSub,
            flex: 1,
        },
        editButton: {
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('1%'),
            backgroundColor: '#f0fdfa',
            borderRadius: wp('2%'),
            borderWidth: 1,
            borderColor: '#14B8A6',
        },
        editButtonText: {
            fontSize: wp('3.5%'),
            fontWeight: '600',
            color: '#14B8A6',
        },
    });
}
