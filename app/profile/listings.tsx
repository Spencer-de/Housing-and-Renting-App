//listings.tsx

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { ArrowLeft, MapPin, Star, CreditCard as Edit, Eye, Plus } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

export default function MyListingsScreen() {
    const myListings = [
        {
            id: 1,
            title: 'Modern Downtown Apartment',
            location: 'Manhattan, NY',
            price: '$2,500/month',
            status: 'Active',
            views: 45,
            rating: 4.8,
            image: 'https://images.pexels.com/photos/1428348/pexels-photo-1428348.jpeg?auto=compress&cs=tinysrgb&w=400',
        },
        {
            id: 2,
            title: 'Cozy Studio with Garden',
            location: 'Brooklyn, NY',
            price: '$1,800/month',
            status: 'Rented',
            views: 32,
            rating: 4.6,
            image: 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=400',
        },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp('6%')} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Listings</Text>
                <TouchableOpacity style={styles.addButton}>
                    <Plus size={wp('5%')} color="#14B8A6" />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>2</Text>
                        <Text style={styles.statLabel}>Total Listings</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>1</Text>
                        <Text style={styles.statLabel}>Active</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>77</Text>
                        <Text style={styles.statLabel}>Total Views</Text>
                    </View>
                </View>

                {myListings.map((listing) => (
                    <View key={listing.id} style={styles.listingCard}>
                        <Image source={{ uri: listing.image }} style={styles.listingImage} />

                        <View style={styles.statusBadge}>
                            <Text style={[
                                styles.statusText,
                                { color: listing.status === 'Active' ? '#059669' : '#dc2626' }
                            ]}>
                                {listing.status}
                            </Text>
                        </View>

                        <View style={styles.listingInfo}>
                            <Text style={styles.listingTitle}>{listing.title}</Text>
                            <View style={styles.locationContainer}>
                                <MapPin size={wp('4%')} color="#64748b" />
                                <Text style={styles.listingLocation}>{listing.location}</Text>
                            </View>

                            <View style={styles.listingDetails}>
                                <Text style={styles.price}>{listing.price}</Text>
                                <View style={styles.metricsContainer}>
                                    <View style={styles.metric}>
                                        <Eye size={wp('4%')} color="#64748b" />
                                        <Text style={styles.metricText}>{listing.views}</Text>
                                    </View>
                                    <View style={styles.metric}>
                                        <Star size={wp('4%')} color="#fbbf24" fill="#fbbf24" />
                                        <Text style={styles.metricText}>{listing.rating}</Text>
                                    </View>
                                </View>
                            </View>

                            <TouchableOpacity style={styles.editButton}>
                                <Edit size={wp('4%')} color="#14B8A6" />
                                <Text style={styles.editButtonText}>Edit Listing</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}

                <TouchableOpacity style={styles.addListingButton}>
                    <Plus size={wp('5%')} color="#fff" />
                    <Text style={styles.addListingText}>Add New Listing</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: hp('7%'),
        paddingBottom: hp('2.5%'),
        paddingHorizontal: wp('5%'),
        backgroundColor: '#fff',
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
        color: '#1e293b',
    },
    addButton: {
        width: wp('10%'),
        height: wp('10%'),
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: wp('5%'),
    },
    statsRow: {
        flexDirection: 'row',
        gap: wp('3%'),
        marginBottom: hp('3%'),
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: wp('3%'),
        padding: wp('4%'),
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    statNumber: {
        fontSize: wp('6%'),
        fontWeight: 'bold',
        color: '#14B8A6',
    },
    statLabel: {
        fontSize: wp('3%'),
        color: '#64748b',
        marginTop: hp('0.5%'),
    },
    listingCard: {
        backgroundColor: '#fff',
        borderRadius: wp('3%'),
        marginBottom: hp('2%'),
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 2,
    },
    listingImage: {
        width: '100%',
        height: hp('25%'),
    },
    statusBadge: {
        position: 'absolute',
        top: wp('3%'),
        right: wp('3%'),
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: wp('2%'),
        paddingVertical: hp('0.5%'),
        borderRadius: wp('1.5%'),
    },
    statusText: {
        fontSize: wp('3%'),
        fontWeight: 'bold',
    },
    listingInfo: {
        padding: wp('4%'),
    },
    listingTitle: {
        fontSize: wp('4.5%'),
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: hp('1%'),
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp('1%'),
        marginBottom: hp('1.5%'),
    },
    listingLocation: {
        fontSize: wp('3.5%'),
        color: '#64748b',
    },
    listingDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: hp('2%'),
    },
    price: {
        fontSize: wp('4.5%'),
        fontWeight: 'bold',
        color: '#14B8A6',
    },
    metricsContainer: {
        flexDirection: 'row',
        gap: wp('4%'),
    },
    metric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp('1%'),
    },
    metricText: {
        fontSize: wp('3.5%'),
        color: '#64748b',
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: wp('2%'),
        backgroundColor: '#f0fdfa',
        borderRadius: wp('2%'),
        paddingVertical: hp('1.5%'),
        borderWidth: 1,
        borderColor: '#14B8A6',
    },
    editButtonText: {
        fontSize: wp('3.5%'),
        fontWeight: 'bold',
        color: '#14B8A6',
    },
    addListingButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#14B8A6',
        borderRadius: wp('3%'),
        paddingVertical: hp('2%'),
        gap: wp('2%'),
        marginTop: hp('2.5%'),
    },
    addListingText: {
        fontSize: wp('4%'),
        fontWeight: 'bold',
        color: '#fff',
    },
});