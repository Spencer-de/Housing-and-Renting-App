import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Modal,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Building, MapPin, Star, Eye, MessageSquare,
    CreditCard as Edit, MoveVertical as MoreVertical,
    TrendingUp, Calendar, DollarSign,
    Trash2, CheckCircle, Copy, X,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

type Listing = {
    id: number;
    title: string;
    location: string;
    price: number;
    rating: number;
    views: number;
    inquiries: number;
    status: string;
    image: string;
    listedDate: string;
};

const initialListings: Listing[] = [
    {
        id: 1,
        title: 'Modern Apartment Downtown',
        location: 'Downtown, City Center',
        price: 1200,
        rating: 4.8,
        views: 234,
        inquiries: 8,
        status: 'available',
        image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        listedDate: '2024-01-01',
    },
    {
        id: 2,
        title: 'Luxury Penthouse with View',
        location: 'Skyline District',
        price: 2500,
        rating: 4.9,
        views: 456,
        inquiries: 15,
        status: 'rented',
        image: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
        listedDate: '2023-12-15',
    },
    {
        id: 3,
        title: 'Cozy Studio Near University',
        location: 'University District',
        price: 800,
        rating: 4.6,
        views: 189,
        inquiries: 5,
        status: 'available',
        image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        listedDate: '2024-01-10',
    },
];

export default function MyListingsScreen() {
    const [listings, setListings] = useState<Listing[]>(initialListings);
    const [activeTab, setActiveTab] = useState<'all' | 'available' | 'rented'>('all');
    const [menuListing, setMenuListing] = useState<Listing | null>(null);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const filteredListings = listings.filter(listing => {
        if (activeTab === 'all') return true;
        return listing.status === activeTab;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'available': return '#10B981';
            case 'rented':    return '#3B82F6';
            case 'pending':   return '#F59E0B';
            default:          return '#64748b';
        }
    };

    const handleToggleStatus = (listing: Listing) => {
        setListings(prev => prev.map(l =>
            l.id === listing.id
                ? { ...l, status: l.status === 'available' ? 'rented' : 'available' }
                : l
        ));
        setMenuListing(null);
    };

    const handleDuplicate = (listing: Listing) => {
        const duplicate: Listing = {
            ...listing,
            id: Date.now(),
            title: `${listing.title} (Copy)`,
            status: 'available',
            listedDate: new Date().toISOString().split('T')[0],
        };
        setListings(prev => [...prev, duplicate]);
        setMenuListing(null);
    };

    const handleDelete = (listing: Listing) => {
        setMenuListing(null);
        Alert.alert(
            'Delete Listing',
            `Are you sure you want to delete "${listing.title}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => setListings(prev => prev.filter(l => l.id !== listing.id)),
                },
            ]
        );
    };

    const PropertyCard = ({ listing }: { listing: Listing }) => (
        <View style={styles.propertyCard}>
            <Image source={{ uri: listing.image }} style={styles.propertyImage} />

            <View style={styles.propertyContent}>
                <View style={styles.propertyHeader}>
                    <View style={styles.propertyTitleContainer}>
                        <Text style={styles.propertyTitle}>{listing.title}</Text>
                        <View style={styles.locationRow}>
                            <MapPin size={wp(3.5)} color={colors.textMuted} />
                            <Text style={styles.locationText}>{listing.location}</Text>
                        </View>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(listing.status) + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(listing.status) }]}>
                            {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                        </Text>
                    </View>
                </View>

                <View style={styles.propertyStats}>
                    <View style={styles.statItem}>
                        <DollarSign size={wp(4)} color="#3B82F6" />
                        <Text style={styles.statValue}>GH₵{listing.price}/mo</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Eye size={wp(4)} color={colors.textMuted} />
                        <Text style={styles.statValue}>{listing.views}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <MessageSquare size={wp(4)} color={colors.textMuted} />
                        <Text style={styles.statValue}>{listing.inquiries}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Star size={wp(4)} color="#fbbf24" />
                        <Text style={styles.statValue}>{listing.rating}</Text>
                    </View>
                </View>

                <View style={styles.propertyActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => router.push('/property/productdetails')}
                    >
                        <Eye size={wp(4)} color="#3B82F6" />
                        <Text style={styles.actionButtonText}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => router.push({
                            pathname: '/(owner-tabs)/upload',
                            params: {
                                editId: String(listing.id),
                                editTitle: listing.title,
                                editLocation: listing.location,
                                editPrice: String(listing.price),
                                editImage: listing.image,
                            },
                        })}
                    >
                        <Edit size={wp(4)} color="#3B82F6" />
                        <Text style={styles.actionButtonText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.moreButton]}
                        onPress={() => setMenuListing(listing)}
                    >
                        <MoreVertical size={wp(4)} color={colors.textMuted} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    const EmptyState = () => (
        <View style={styles.emptyState}>
            <Building size={wp(15)} color={colors.borderMid} />
            <Text style={styles.emptyTitle}>No Properties Listed</Text>
            <Text style={styles.emptyDescription}>
                Start by adding your first property to attract potential tenants
            </Text>
            <TouchableOpacity
                style={styles.addPropertyButton}
                onPress={() => router.push('/(owner-tabs)/upload')}
            >
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.addPropertyGradient}>
                    <Text style={styles.addPropertyText}>Add Your First Property</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.header}>
                <Text style={styles.headerTitle}>My Properties</Text>
                <Text style={styles.headerSubtitle}>
                    {listings.length} {listings.length === 1 ? 'property' : 'properties'} listed
                </Text>

                <View style={styles.quickStats}>
                    <View style={styles.quickStatItem}>
                        <Text style={styles.quickStatValue}>{listings.filter(l => l.status === 'available').length}</Text>
                        <Text style={styles.quickStatLabel}>Available</Text>
                    </View>
                    <View style={styles.quickStatItem}>
                        <Text style={styles.quickStatValue}>{listings.filter(l => l.status === 'rented').length}</Text>
                        <Text style={styles.quickStatLabel}>Rented</Text>
                    </View>
                    <View style={styles.quickStatItem}>
                        <Text style={styles.quickStatValue}>{listings.reduce((sum, l) => sum + l.views, 0)}</Text>
                        <Text style={styles.quickStatLabel}>Total Views</Text>
                    </View>
                </View>
            </LinearGradient>

            <View style={styles.tabContainer}>
                {(['all', 'available', 'rented'] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {filteredListings.length === 0 ? (
                    <EmptyState />
                ) : (
                    <View style={styles.listingsContainer}>
                        {filteredListings.map((listing) => (
                            <PropertyCard key={listing.id} listing={listing} />
                        ))}
                    </View>
                )}

                {listings.length > 0 && (
                    <View style={styles.insightsContainer}>
                        <Text style={styles.insightsTitle}>Performance Insights</Text>
                        <View style={styles.insightsGrid}>
                            <View style={styles.insightCard}>
                                <TrendingUp size={wp(6)} color="#10B981" />
                                <Text style={styles.insightValue}>+12%</Text>
                                <Text style={styles.insightLabel}>Views this month</Text>
                            </View>
                            <View style={styles.insightCard}>
                                <Calendar size={wp(6)} color="#3B82F6" />
                                <Text style={styles.insightValue}>18 days</Text>
                                <Text style={styles.insightLabel}>Avg. days to rent</Text>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* More Options Bottom Sheet */}
            <Modal
                visible={menuListing !== null}
                transparent
                animationType="slide"
                onRequestClose={() => setMenuListing(null)}
            >
                <TouchableOpacity
                    style={styles.menuOverlay}
                    activeOpacity={1}
                    onPress={() => setMenuListing(null)}
                >
                    <View style={styles.menuSheet}>
                        {/* Handle bar */}
                        <View style={styles.menuHandle} />

                        {/* Listing preview */}
                        {menuListing && (
                            <>
                                <Text style={styles.menuTitle} numberOfLines={1}>
                                    {menuListing.title}
                                </Text>
                                <View style={styles.menuDivider} />

                                {/* Toggle status */}
                                <TouchableOpacity
                                    style={styles.menuItem}
                                    onPress={() => handleToggleStatus(menuListing)}
                                >
                                    <View style={[styles.menuItemIcon, { backgroundColor: '#EFF6FF' }]}>
                                        <CheckCircle size={wp(5)} color="#3B82F6" />
                                    </View>
                                    <View style={styles.menuItemText}>
                                        <Text style={styles.menuItemLabel}>
                                            Mark as {menuListing.status === 'available' ? 'Rented' : 'Available'}
                                        </Text>
                                        <Text style={styles.menuItemDesc}>
                                            Change status to {menuListing.status === 'available' ? 'rented' : 'available'}
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                {/* Duplicate */}
                                <TouchableOpacity
                                    style={styles.menuItem}
                                    onPress={() => handleDuplicate(menuListing)}
                                >
                                    <View style={[styles.menuItemIcon, { backgroundColor: '#F0FDF4' }]}>
                                        <Copy size={wp(5)} color="#10B981" />
                                    </View>
                                    <View style={styles.menuItemText}>
                                        <Text style={styles.menuItemLabel}>Duplicate Listing</Text>
                                        <Text style={styles.menuItemDesc}>Create a copy of this property</Text>
                                    </View>
                                </TouchableOpacity>

                                {/* Delete */}
                                <TouchableOpacity
                                    style={styles.menuItem}
                                    onPress={() => handleDelete(menuListing)}
                                >
                                    <View style={[styles.menuItemIcon, { backgroundColor: '#FEF2F2' }]}>
                                        <Trash2 size={wp(5)} color="#ef4444" />
                                    </View>
                                    <View style={styles.menuItemText}>
                                        <Text style={[styles.menuItemLabel, { color: '#ef4444' }]}>Delete Listing</Text>
                                        <Text style={styles.menuItemDesc}>Permanently remove this property</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={styles.menuDivider} />

                                {/* Cancel */}
                                <TouchableOpacity
                                    style={styles.menuCancelButton}
                                    onPress={() => setMenuListing(null)}
                                >
                                    <X size={wp(4.5)} color={colors.textMuted} />
                                    <Text style={styles.menuCancelText}>Cancel</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>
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
            marginBottom: hp(2.5),
        },
        quickStats: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: wp(3),
            paddingVertical: hp(2),
        },
        quickStatItem: {
            alignItems: 'center',
        },
        quickStatValue: {
            fontSize: wp(6),
            fontWeight: 'bold',
            color: '#fff',
            marginBottom: hp(0.5),
        },
        quickStatLabel: {
            fontSize: wp(3),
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
            backgroundColor: '#3B82F6',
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
        listingsContainer: {
            paddingBottom: hp(2),
        },
        propertyCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            marginBottom: hp(3),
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
        propertyContent: {
            padding: wp(4),
        },
        propertyHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: hp(2),
        },
        propertyTitleContainer: {
            flex: 1,
            marginRight: wp(2),
        },
        propertyTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        locationText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        statusBadge: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.5),
            borderRadius: wp(3),
        },
        statusText: {
            fontSize: wp(3),
            fontWeight: '600',
        },
        propertyStats: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp(2),
        },
        statItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        statValue: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: c.textSub,
        },
        propertyActions: {
            flexDirection: 'row',
            gap: wp(3),
        },
        actionButton: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center',
            paddingVertical: hp(1.5),
            borderRadius: wp(2),
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: c.borderMid,
            gap: wp(1.5),
        },
        moreButton: {
            flex: 0,
            paddingHorizontal: wp(4),
        },
        actionButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#3B82F6',
        },
        emptyState: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(10),
            paddingHorizontal: wp(5),
        },
        emptyTitle: {
            fontSize: wp(5.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(3),
            marginBottom: hp(2),
        },
        emptyDescription: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp(6),
            marginBottom: hp(4),
        },
        addPropertyButton: {
            width: '100%',
        },
        addPropertyGradient: {
            paddingVertical: hp(2),
            borderRadius: wp(3),
            alignItems: 'center',
        },
        addPropertyText: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: '#fff',
        },
        insightsContainer: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            marginTop: hp(2),
            marginBottom: hp(3),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        insightsTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2.5),
        },
        insightsGrid: {
            flexDirection: 'row',
            gap: wp(3),
        },
        insightCard: {
            flex: 1,
            alignItems: 'center',
            padding: wp(4),
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
        },
        insightValue: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(1.5),
            marginBottom: hp(0.5),
        },
        insightLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            textAlign: 'center',
        },
        // Bottom sheet menu
        menuOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            justifyContent: 'flex-end',
        },
        menuSheet: {
            backgroundColor: c.surface,
            borderTopLeftRadius: wp(6),
            borderTopRightRadius: wp(6),
            paddingHorizontal: wp(5),
            paddingBottom: hp(5),
            paddingTop: hp(1.5),
        },
        menuHandle: {
            width: wp(10),
            height: hp(0.6),
            backgroundColor: c.borderMid,
            borderRadius: wp(1),
            alignSelf: 'center',
            marginBottom: hp(2),
        },
        menuTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        menuDivider: {
            height: 1,
            backgroundColor: c.borderMid,
            marginVertical: hp(1.5),
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: hp(1.5),
            gap: wp(4),
        },
        menuItemIcon: {
            width: wp(11),
            height: wp(11),
            borderRadius: wp(3),
            justifyContent: 'center',
            alignItems: 'center',
        },
        menuItemText: {
            flex: 1,
        },
        menuItemLabel: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(0.4),
        },
        menuItemDesc: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        menuCancelButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(1.5),
            gap: wp(2),
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            borderWidth: 1,
            borderColor: c.borderMid,
            marginTop: hp(0.5),
        },
        menuCancelText: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textMuted,
        },
    });
}
