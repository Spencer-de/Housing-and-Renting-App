import React, { useState, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Heart,
    MapPin,
    Star,
    Bed,
    Bath,
    Square,
    Trash2,
} from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const FAVORITES_KEY = '@meotech/favorites';

interface FavoritedProperty {
    id: number;
    title: string;
    location: string;
    price: number;
    rating: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    image: string;
    savedAt: string;
    currency?: string; // 'USD' → '$', anything else defaults to 'GH₵'
}

function getCurrencySymbol(currency?: string): string {
    return currency === 'USD' ? '$' : 'GH₵';
}

function getRelativeTime(isoString: string): string {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    const weeks = Math.floor(days / 7);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
    return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
}

export default function FavoritesScreen() {
    const [favorites, setFavorites] = useState<FavoritedProperty[]>([]);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    useFocusEffect(
        useCallback(() => {
            AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
                if (!raw) { setFavorites([]); return; }
                const list: FavoritedProperty[] = JSON.parse(raw);
                // Deduplicate by id, keeping the most recently saved entry
                const seen = new Set<number>();
                const deduped = list
                    .slice()
                    .reverse()
                    .filter((p) => {
                        if (seen.has(p.id)) return false;
                        seen.add(p.id);
                        return true;
                    })
                    .reverse();
                setFavorites(deduped);
                // Persist the cleaned list back so duplicates don't re-appear
                if (deduped.length !== list.length) {
                    AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(deduped));
                }
            });
        }, [])
    );

    const removeFavorite = async (propertyId: number) => {
        const updated = favorites.filter(p => p.id !== propertyId);
        setFavorites(updated);
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    };

    // Avg rent respects each property's currency.
    // Single currency → one value; mixed → one average per currency joined with " / ".
    const avgRentDisplay = useMemo(() => {
        if (favorites.length === 0) return 'GH₵0';
        const groups: Record<string, number[]> = {};
        favorites.forEach((p) => {
            const key = p.currency ?? 'GHS';
            if (!groups[key]) groups[key] = [];
            groups[key].push(p.price);
        });
        return Object.entries(groups)
            .map(([cur, prices]) => {
                const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
                return `${getCurrencySymbol(cur === 'GHS' ? undefined : cur)}${avg}`;
            })
            .join(' / ');
    }, [favorites]);

    const PropertyCard = ({ property }: { property: FavoritedProperty }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => router.push('/property/productdetails')}
        >
            <Image source={{ uri: property.image }} style={styles.propertyImage} />

            <View style={styles.propertyInfo}>
                <View style={styles.propertyHeader}>
                    <View style={styles.propertyTitleContainer}>
                        <Text style={styles.propertyTitle}>{property.title}</Text>
                        <View style={styles.locationRow}>
                            <MapPin size={wp('3.5%')} color={colors.textMuted} />
                            <Text style={styles.locationText}>{property.location}</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => removeFavorite(property.id)}
                    >
                        <Trash2 size={wp('5%')} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                        <Bed size={wp('4%')} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Bath size={wp('4%')} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bathrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Square size={wp('4%')} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.area}sq</Text>
                    </View>
                </View>

                <View style={styles.priceRatingRow}>
                    <Text style={styles.price}>{getCurrencySymbol(property.currency)}{property.price}/mo</Text>
                    <View style={styles.ratingContainer}>
                        <Star size={wp('3.5%')} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.rating}>{property.rating}</Text>
                    </View>
                </View>

                <Text style={styles.savedDate}>Saved {getRelativeTime(property.savedAt)}</Text>
            </View>
        </TouchableOpacity>
    );

    const EmptyState = () => (
        <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
                <Heart size={wp('12%')} color={colors.borderMid} />
            </View>
            <Text style={styles.emptyTitle}>No Favorites Yet</Text>
            <Text style={styles.emptyDescription}>
                Start browsing properties and tap the heart icon to save your favorites here
            </Text>
            <TouchableOpacity
                style={styles.browseButton}
                onPress={() => router.push('/(renter-tabs)')}
            >
                <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.browseButtonGradient}>
                    <Text style={styles.browseButtonText}>Browse Properties</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.header}>
                <Text style={styles.headerTitle}>My Favorites</Text>
                <Text style={styles.headerSubtitle}>
                    {favorites.length} {favorites.length === 1 ? 'property' : 'properties'} saved
                </Text>
            </LinearGradient>

            {favorites.length === 0 ? (
                <EmptyState />
            ) : (
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={styles.propertiesContainer}>
                        {favorites.map((property) => (
                            <PropertyCard key={property.id} property={property} />
                        ))}
                    </View>

                    <View style={styles.statistics}>
                        <Text style={styles.statisticsTitle}>Your Favorites Summary</Text>
                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{favorites.length}</Text>
                                <Text style={styles.statLabel}>Saved Properties</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{avgRentDisplay}</Text>
                                <Text style={styles.statLabel}>Avg. Rent</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>
                                    {(favorites.reduce((sum, p) => sum + p.rating, 0) / favorites.length || 0).toFixed(1)}
                                </Text>
                                <Text style={styles.statLabel}>Avg. Rating</Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            )}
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
            paddingTop: hp('7.5%'),
            paddingBottom: hp('3.8%'),
            paddingHorizontal: wp('5%'),
        },
        headerTitle: {
            fontSize: wp('6%'),
            fontWeight: 'bold',
            color: '#fff',
            marginBottom: hp('1%'),
        },
        headerSubtitle: {
            fontSize: wp('4%'),
            color: 'rgba(255,255,255,0.8)',
        },
        content: {
            flex: 1,
            paddingHorizontal: wp('5%'),
        },
        propertiesContainer: {
            paddingTop: hp('2.5%'),
        },
        propertyCard: {
            backgroundColor: c.surface,
            borderRadius: wp('4%'),
            marginBottom: hp('2%'),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
            flexDirection: 'row',
        },
        propertyImage: {
            width: wp('30%'),
            height: hp('17.5%'),
            resizeMode: 'cover',
        },
        propertyInfo: {
            flex: 1,
            padding: wp('4%'),
        },
        propertyHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp('1.5%'),
        },
        propertyTitleContainer: {
            flex: 1,
        },
        propertyTitle: {
            fontSize: wp('4%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('0.5%'),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('1%'),
        },
        locationText: {
            fontSize: wp('3%'),
            color: c.textMuted,
        },
        removeButton: {
            padding: wp('1%'),
        },
        propertyDetails: {
            flexDirection: 'row',
            gap: wp('3%'),
            marginBottom: hp('1.5%'),
        },
        detailItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('1%'),
        },
        detailText: {
            fontSize: wp('3%'),
            color: c.textMuted,
        },
        priceRatingRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp('1%'),
        },
        price: {
            fontSize: wp('4%'),
            fontWeight: 'bold',
            color: '#14B8A6',
        },
        ratingContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('1%'),
        },
        rating: {
            fontSize: wp('3%'),
            color: c.textMuted,
            fontWeight: '600',
        },
        savedDate: {
            fontSize: wp('2.8%'),
            color: c.textFaint,
            fontStyle: 'italic',
        },
        emptyState: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: wp('10%'),
        },
        emptyIconContainer: {
            width: wp('25%'),
            height: wp('25%'),
            borderRadius: wp('12.5%'),
            backgroundColor: c.surfaceAlt,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp('3%'),
        },
        emptyTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('1.5%'),
        },
        emptyDescription: {
            fontSize: wp('4%'),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp('6%'),
            marginBottom: hp('4%'),
        },
        browseButton: {
            width: '100%',
        },
        browseButtonGradient: {
            paddingVertical: hp('2%'),
            borderRadius: wp('3%'),
            alignItems: 'center',
        },
        browseButtonText: {
            fontSize: wp('4%'),
            fontWeight: 'bold',
            color: '#fff',
        },
        statistics: {
            backgroundColor: c.surface,
            borderRadius: wp('4%'),
            padding: wp('5%'),
            marginVertical: hp('2.5%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        statisticsTitle: {
            fontSize: wp('4.5%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('2%'),
        },
        statsGrid: {
            flexDirection: 'row',
            justifyContent: 'space-around',
        },
        statItem: {
            alignItems: 'center',
        },
        statValue: {
            fontSize: wp('6%'),
            fontWeight: 'bold',
            color: '#14B8A6',
            marginBottom: hp('0.5%'),
        },
        statLabel: {
            fontSize: wp('3%'),
            color: c.textMuted,
        },
    });
}
