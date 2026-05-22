import React, { useState, useMemo, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
} from 'react-native';
import { Heart, MapPin, Star, Bed, Bath, Square, ArrowLeft, Trash2 } from 'lucide-react-native';
import { Grid3x2 as Grid3X3, LayoutList } from 'lucide-react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@meotech/favorites';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, ThemeColors } from './context/ThemeContext';

interface Property {
    id: number;
    title: string;
    location: string;
    price: number;
    rating: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    image: string;
    featured?: boolean;
}

const initialRecentProperties: Property[] = [
    {
        id: 1,
        title: 'Modern Villa with Garden View',
        location: 'East Legon, Accra',
        price: 2500,
        rating: 4.8,
        bedrooms: 4,
        bathrooms: 3,
        area: 2500,
        image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: true,
    },
    {
        id: 2,
        title: 'Luxury Apartment Downtown',
        location: 'Cantonment, Accra',
        price: 3200,
        rating: 4.9,
        bedrooms: 3,
        bathrooms: 2,
        area: 1800,
        image: 'https://images.pexels.com/photos/2581922/pexels-photo-2581922.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: false,
    },
    {
        id: 3,
        title: 'Cozy Family House',
        location: 'Tema, Greater Accra',
        price: 1800,
        rating: 4.6,
        bedrooms: 3,
        bathrooms: 2,
        area: 2000,
        image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: false,
    },
    {
        id: 4,
        title: 'Executive Mansion',
        location: 'Airport Residential, Accra',
        price: 4500,
        rating: 4.9,
        bedrooms: 5,
        bathrooms: 4,
        area: 3500,
        image: 'https://images.pexels.com/photos/2030037/pexels-photo-2030037.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: true,
    },
    {
        id: 5,
        title: 'Beachside Cottage',
        location: 'La, Accra',
        price: 2200,
        rating: 4.7,
        bedrooms: 2,
        bathrooms: 2,
        area: 1500,
        image: 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: false,
    },
    {
        id: 6,
        title: 'Penthouse Suite',
        location: 'Labone, Accra',
        price: 5000,
        rating: 4.9,
        bedrooms: 4,
        bathrooms: 3,
        area: 2800,
        image: 'https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=800',
        featured: true,
    }
];

export default function RecentPropertiesPage() {
    const [recentProperties, setRecentProperties] = useState<Property[]>(initialRecentProperties);
    const [favorites, setFavorites] = useState<number[]>([]);
    const [isGridView, setIsGridView] = useState(true);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    useEffect(() => {
        AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
            if (!raw) return;
            const list: { id: number }[] = JSON.parse(raw);
            setFavorites(list.map((p) => p.id));
        });
    }, []);

    const toggleFavorite = async (property: Property) => {
        const raw = await AsyncStorage.getItem(FAVORITES_KEY);
        const list: object[] = raw ? JSON.parse(raw) : [];
        const adding = !favorites.includes(property.id);
        let updated: object[];
        if (adding) {
            updated = [...list.filter((p: any) => p.id !== property.id), { ...property, savedAt: new Date().toISOString() }];
            setFavorites((prev) => [...prev, property.id]);
        } else {
            updated = list.filter((p: any) => p.id !== property.id);
            setFavorites((prev) => prev.filter((id) => id !== property.id));
        }
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        if (adding) {
            router.push('/(renter-tabs)/favorites');
        }
    };

    const clearAllProperties = () => {
        setRecentProperties([]);
    };

    const PropertyCard = ({ property, isGrid }: { property: Property; isGrid: boolean }) => (
        <TouchableOpacity
            style={isGrid ? styles.gridPropertyCard : styles.singlePropertyCard}
            onPress={() => router.push('/property/productdetails')}
        >
            <View style={styles.imageContainer}>
                <Image source={{ uri: property.image }} style={isGrid ? styles.gridPropertyImage : styles.singlePropertyImage} />
                {property.featured && (
                    <View style={styles.featuredBadge}>
                        <Text style={styles.featuredText}>Featured</Text>
                    </View>
                )}
            </View>

            <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => toggleFavorite(property)}
            >
                <Heart
                    size={wp(4)}
                    color={favorites.includes(property.id) ? '#ef4444' : '#fff'}
                    fill={favorites.includes(property.id) ? '#ef4444' : 'transparent'}
                />
            </TouchableOpacity>

            <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>
                    {property.title}
                </Text>

                <View style={styles.locationRow}>
                    <MapPin size={wp(3)} color={colors.textMuted} />
                    <Text style={styles.locationText} numberOfLines={1}>
                        {property.location}
                    </Text>
                </View>

                <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                        <Bed size={wp(3)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Bath size={wp(3)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bathrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Square size={wp(3)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.area}sq</Text>
                    </View>
                </View>

                <View style={styles.priceRatingRow}>
                    <Text style={styles.price}>GH₵{property.price}/mo</Text>
                    <View style={styles.ratingContainer}>
                        <Star size={wp(2.5)} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.rating}>{property.rating}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp(6)} color={colors.textSub} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Recently Viewed</Text>

                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.gridToggleButton}
                        onPress={() => setIsGridView(!isGridView)}
                    >
                        {isGridView ? (
                            <LayoutList size={wp(5)} color="#14B8A6" />
                        ) : (
                            <Grid3X3 size={wp(5)} color="#14B8A6" />
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.clearAllButton}
                        onPress={clearAllProperties}
                    >
                        <Trash2 size={wp(4.5)} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.subHeaderContainer}>
                    <Text style={styles.subHeader}>
                        {recentProperties.length} properties recently viewed
                    </Text>
                    {recentProperties.length > 0 && (
                        <TouchableOpacity onPress={clearAllProperties} style={styles.clearAllTextButton}>
                            <Text style={styles.clearAllText}>Clear All</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {recentProperties.length > 0 ? (
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.propertiesGrid}>
                            <View style={isGridView ? styles.gridContainer : styles.listContainer}>
                                {recentProperties.map((property) => (
                                    <View key={property.id} style={isGridView ? styles.gridItem : styles.listItem}>
                                        <PropertyCard property={property} isGrid={isGridView} />
                                    </View>
                                ))}
                            </View>
                        </View>
                    </ScrollView>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyTitle}>No recent properties</Text>
                        <Text style={styles.emptyText}>
                            Properties you view will appear here for easy access
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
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
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
        },
        backButton: {
            padding: wp(2),
        },
        headerTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            flex: 1,
            textAlign: 'center',
        },
        headerActions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
        },
        clearAllButton: {
            padding: wp(2),
        },
        gridToggleButton: {
            padding: wp(2),
        },
        content: {
            flex: 1,
            paddingHorizontal: wp(5),
            paddingTop: hp(2),
        },
        subHeaderContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        subHeader: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        clearAllTextButton: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.5),
        },
        clearAllText: {
            color: '#ef4444',
            fontSize: wp(3.5),
            fontWeight: '600',
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            paddingBottom: hp(2),
        },
        propertiesGrid: {
            flex: 1,
        },
        gridContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: wp(3),
        },
        listContainer: {
            flexDirection: 'column',
            gap: hp(2),
        },
        gridItem: {
            width: wp(42.5),
        },
        listItem: {
            width: '100%',
        },
        gridPropertyCard: {
            width: '100%',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            marginBottom: hp(2),
        },
        singlePropertyCard: {
            width: '100%',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            marginBottom: hp(2),
        },
        imageContainer: {
            position: 'relative',
        },
        gridPropertyImage: {
            width: '100%',
            height: hp(15),
            resizeMode: 'cover',
        },
        singlePropertyImage: {
            width: '100%',
            height: hp(25),
            resizeMode: 'cover',
        },
        featuredBadge: {
            position: 'absolute',
            top: hp(1.5),
            right: wp(3),
            backgroundColor: '#3b82f6',
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.5),
            borderRadius: wp(2),
        },
        featuredText: {
            color: '#fff',
            fontSize: wp(3),
            fontWeight: '600',
        },
        favoriteButton: {
            position: 'absolute',
            top: wp(2),
            right: wp(2),
            width: wp(7),
            height: wp(7),
            borderRadius: wp(3.5),
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        propertyInfo: {
            padding: wp(3),
        },
        propertyTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
            gap: wp(1),
        },
        locationText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            flex: 1,
        },
        propertyDetails: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        detailItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            marginRight: wp(5),
        },
        detailText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        priceRatingRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        price: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#14B8A6',
        },
        ratingContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        rating: {
            fontSize: wp(3),
            color: c.textMuted,
            fontWeight: '600',
        },
        emptyContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(10),
        },
        emptyTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        emptyText: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            paddingHorizontal: wp(10),
        },
    });
}
