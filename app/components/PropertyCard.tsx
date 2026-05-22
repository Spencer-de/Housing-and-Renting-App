// app/components/PropertyCard.tsx

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { MapPin, Star, Heart, Bed, Bath, Square } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

const { width } = Dimensions.get('window');

export interface Property {
    id: number;
    title: string;
    location: string;
    price: number;
    rating: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    image: string;
    featured: boolean;
}

interface PropertyCardProps {
    property: Property;
    favorites: number[];
    onToggleFavorite: (propertyId: number) => void;
    isHorizontal?: boolean;
}

export default function PropertyCard({
    property,
    favorites,
    onToggleFavorite,
    isHorizontal = true
}: PropertyCardProps) {
    return (
        <TouchableOpacity
            style={[
                styles.propertyCard,
                isHorizontal ? styles.horizontalCard : styles.verticalCard
            ]}
            onPress={() => router.push('/property/productdetails')}
        >
            <View style={styles.imageContainer}>
                <Image source={{ uri: property.image }} style={styles.propertyImage} />
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => onToggleFavorite(property.id)}
                >
                    <Heart
                        size={wp('5%')}
                        color={favorites.includes(property.id) ? '#ef4444' : '#fff'}
                        fill={favorites.includes(property.id) ? '#ef4444' : 'transparent'}
                    />
                </TouchableOpacity>
                {property.featured && (
                    <View style={styles.featuredBadge}>
                        <Text style={styles.featuredText}>Featured</Text>
                    </View>
                )}
            </View>

            <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle}>{property.title}</Text>
                <View style={styles.locationRow}>
                    <MapPin size={wp('3.5%')} color="#64748b" />
                    <Text style={styles.locationText}>{property.location}</Text>
                </View>

                <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                        <Bed size={wp('4%')} color="#64748b" />
                        <Text style={styles.detailText}>{property.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Bath size={wp('4%')} color="#64748b" />
                        <Text style={styles.detailText}>{property.bathrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Square size={wp('4%')} color="#64748b" />
                        <Text style={styles.detailText}>{property.area}sq</Text>
                    </View>
                </View>

                <View style={styles.priceRatingRow}>
                    <Text style={styles.price}>${property.price}/mo</Text>
                    <View style={styles.ratingContainer}>
                        <Star size={wp('3.5%')} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.rating}>{property.rating}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    propertyCard: {
        backgroundColor: '#fff',
        borderRadius: wp('4%'),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        marginBottom: hp('2%'),
    },
    horizontalCard: {
        marginRight: wp('4%'),
        width: width * 0.75,
    },
    verticalCard: {
        marginRight: 0,
        width: '100%',
    },
    imageContainer: {
        position: 'relative',
    },
    propertyImage: {
        width: '100%',
        height: hp('22.5%'),
        borderTopLeftRadius: wp('4%'),
        borderTopRightRadius: wp('4%'),
        resizeMode: 'cover',
    },
    favoriteButton: {
        position: 'absolute',
        top: hp('1.5%'),
        right: wp('3%'),
        width: wp('9%'),
        height: wp('9%'),
        borderRadius: wp('4.5%'),
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    featuredBadge: {
        position: 'absolute',
        top: hp('1.5%'),
        left: wp('3%'),
        backgroundColor: '#14B8A6',
        paddingHorizontal: wp('2%'),
        paddingVertical: hp('0.5%'),
        borderRadius: wp('1.5%'),
    },
    featuredText: {
        fontSize: wp('2.5%'),
        fontWeight: '600',
        color: '#fff',
    },
    propertyInfo: {
        padding: wp('4%'),
    },
    propertyTitle: {
        fontSize: wp('4%'),
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: hp('1%'),
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp('1%'),
        marginBottom: hp('1.5%'),
    },
    locationText: {
        fontSize: wp('3.5%'),
        color: '#64748b',
    },
    propertyDetails: {
        flexDirection: 'row',
        gap: wp('4%'),
        marginBottom: hp('1.5%'),
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp('1%'),
    },
    detailText: {
        fontSize: wp('3%'),
        color: '#64748b',
    },
    priceRatingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    price: {
        fontSize: wp('4.5%'),
        fontWeight: 'bold',
        color: '#14B8A6',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp('1%'),
    },
    rating: {
        fontSize: wp('3.5%'),
        color: '#64748b',
        fontWeight: '600',
    },
});