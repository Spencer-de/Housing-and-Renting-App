// app/components/RecentProperties.tsx

import React, { useMemo, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { Heart, MapPin, Star, Bed, Bath, Square, CreditCard as Edit, Eye } from 'lucide-react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const FAVORITES_KEY = '@meotech/favorites';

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
}

interface RecentPropertiesProps {
    properties: Property[];
    favorites: number[];
    onToggleFavorite: (propertyId: number) => void;
    title?: string;
    showOwnerActions?: boolean;
}

export default function RecentProperties({
    properties,
    onToggleFavorite,
    title = "Recently Viewed Properties",
    showOwnerActions = false
}: RecentPropertiesProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);
    const [savedIds, setSavedIds] = useState<number[]>([]);

    useEffect(() => {
        AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
            if (!raw) return;
            const list: { id: number }[] = JSON.parse(raw);
            setSavedIds(list.map((p) => p.id));
        });
    }, []);

    const handleToggleFavorite = async (property: Property) => {
        const raw = await AsyncStorage.getItem(FAVORITES_KEY);
        const list: object[] = raw ? JSON.parse(raw) : [];
        const adding = !savedIds.includes(property.id);
        let updated: object[];
        if (adding) {
            updated = [...list.filter((p: any) => p.id !== property.id), { ...property, savedAt: new Date().toISOString() }];
            setSavedIds((prev) => [...prev, property.id]);
        } else {
            updated = list.filter((p: any) => p.id !== property.id);
            setSavedIds((prev) => prev.filter((id) => id !== property.id));
        }
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        onToggleFavorite(property.id);
        if (adding) {
            router.push('/(renter-tabs)/favorites');
        }
    };

    const PropertyCard = ({ property }: { property: Property }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => router.push(`/property/productdetails`)}
        >
            <Image source={{ uri: property.image }} style={styles.propertyImage} />

            {!showOwnerActions && (
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => handleToggleFavorite(property)}
                >
                    <Heart
                        size={wp(5)}
                        color={savedIds.includes(property.id) ? '#ef4444' : '#fff'}
                        fill={savedIds.includes(property.id) ? '#ef4444' : 'transparent'}
                    />
                </TouchableOpacity>
            )}

            {showOwnerActions && (
                <View style={styles.ownerActions}>
                    <TouchableOpacity style={styles.ownerActionButton}>
                        <Eye size={wp(4)} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.ownerActionButton}>
                        <Edit size={wp(4)} color="#fff" />
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>
                    {property.title}
                </Text>

                <View style={styles.locationRow}>
                    <MapPin size={wp(3.5)} color={colors.textMuted} />
                    <Text style={styles.locationText} numberOfLines={1}>
                        {property.location}
                    </Text>
                </View>

                <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                        <Bed size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Bath size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.bathrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Square size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.detailText}>{property.area}sq</Text>
                    </View>
                </View>

                <View style={styles.priceRatingRow}>
                    <Text style={styles.price}>GH₵{property.price}/mo</Text>
                    <View style={styles.ratingContainer}>
                        <Star size={wp(3)} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.rating}>{property.rating}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <TouchableOpacity onPress={() => router.push('/recent-properties')}>
                    <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.scrollContainer}
                contentContainerStyle={styles.scrollContent}
            >
                {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                ))}
            </ScrollView>
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: {
            paddingVertical: hp(2.5),
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            marginBottom: hp(2),
        },
        sectionTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        seeAllText: {
            fontSize: wp(3.5),
            color: '#14B8A6',
            fontWeight: '600',
        },
        scrollContainer: {
            paddingLeft: wp(5),
        },
        scrollContent: {
            paddingRight: wp(5),
        },
        propertyCard: {
            width: wp(65),
            backgroundColor: c.surface,
            borderRadius: wp(4),
            marginRight: wp(3),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
        },
        propertyImage: {
            width: '100%',
            height: hp(20),
            resizeMode: 'cover',
        },
        favoriteButton: {
            position: 'absolute',
            top: wp(3),
            right: wp(3),
            width: wp(8),
            height: wp(8),
            borderRadius: wp(4),
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        ownerActions: {
            position: 'absolute',
            top: wp(3),
            right: wp(3),
            flexDirection: 'row',
            gap: wp(1.5),
        },
        ownerActionButton: {
            width: wp(8),
            height: wp(8),
            borderRadius: wp(4),
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        propertyInfo: {
            padding: wp(4),
        },
        propertyTitle: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
            lineHeight: wp(5),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
            gap: wp(1.5),
        },
        locationText: {
            fontSize: wp(3),
            color: c.textMuted,
            flex: 1,
        },
        propertyDetails: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp(1.5),
            paddingHorizontal: wp(1),
        },
        detailItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        detailText: {
            fontSize: wp(3),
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
    });
}
