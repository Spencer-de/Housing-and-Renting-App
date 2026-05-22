// app/components/Greetings.tsx

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, Bell } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTimeBasedGreeting } from '../Time/time';

interface HeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    userType?: 'renter' | 'owner';
}

export default function Header({ searchQuery, setSearchQuery, userType = 'renter' }: HeaderProps) {
    const timeBasedGreeting = useTimeBasedGreeting();

    const greeting = userType === 'owner' ? 'Manage Your Properties' : 'Find Your Perfect Home';
    const subtext = userType === 'owner'
        ? 'Track performance and manage your listings'
        : 'Discover amazing places to live';

    const gradientColors: readonly [string, string] = userType === 'owner'
        ? ['#3B82F6', '#2563EB']
        : ['#14B8A6', '#10B981'];

    return (
        <LinearGradient
            colors={gradientColors}
            style={styles.container}
        >
            <View style={styles.header}>
                <View style={styles.greetingSection}>
                    <Text style={styles.greeting}>{timeBasedGreeting}!</Text>
                    <Text style={styles.subGreeting}>{greeting}</Text>
                    <Text style={styles.subtext}>{subtext}</Text>
                </View>

                <TouchableOpacity style={styles.notificationButton}>
                    <Bell size={wp(6)} color="#fff" />
                    <View style={styles.notificationBadge} />
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <Search size={wp(5)} color="#64748b" />
                <TextInput
                    style={styles.searchInput}
                    placeholder={userType === 'owner' ? "Search your properties..." : "Search location, property type..."}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="#64748b"
                />
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingTop: hp(7.5),
        paddingBottom: hp(3),
        paddingHorizontal: wp(5),
        borderBottomLeftRadius: wp(8),
        borderBottomRightRadius: wp(8),
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: hp(3),
    },
    greetingSection: {
        flex: 1,
    },
    greeting: {
        fontSize: wp(4.5),
        color: 'rgba(255,255,255,0.9)',
        marginBottom: hp(0.5),
    },
    subGreeting: {
        fontSize: wp(6.5),
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: hp(1),
        lineHeight: wp(7.5),
    },
    subtext: {
        fontSize: wp(3.8),
        color: 'rgba(255,255,255,0.8)',
        lineHeight: wp(5.5),
    },
    notificationButton: {
        position: 'relative',
        width: wp(12),
        height: wp(12),
        borderRadius: wp(6),
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    notificationBadge: {
        position: 'absolute',
        top: wp(2),
        right: wp(2),
        width: wp(2.5),
        height: wp(2.5),
        borderRadius: wp(1.25),
        backgroundColor: '#ef4444',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: wp(4),
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.8),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        gap: wp(3),
    },
    searchInput: {
        flex: 1,
        fontSize: wp(4),
        color: '#1e293b',
    },
});