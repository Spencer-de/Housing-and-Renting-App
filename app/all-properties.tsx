import React, { useState, useMemo, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Modal,
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart, MapPin, Star, Bed, Bath, Square, ListFilter as Filter, ArrowLeft, Search, X, ChevronDown } from 'lucide-react-native';
import { Grid3x2 as Grid3X3, LayoutList } from 'lucide-react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@meotech/favorites';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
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
    featured: boolean;
}

const locationOptions = [
    'All Locations',
    'East Legon, Accra',
    'Cantonments, Accra',
    'Tema, Greater Accra',
    'Spintex, Accra',
    'Adenta, Accra',
    'Osu, Accra',
    'Airport Residential, Accra',
    'Ridge, Accra',
    'Labone, Accra',
];

interface Filters {
    minPrice: string;
    maxPrice: string;
    location: string;
    bedrooms: number | null;
    bathrooms: number | null;
    minArea: string;
    maxArea: string;
}

export default function AllPropertiesScreen() {
    // Sample data - in a real app, this would come from props or API
    const [properties] = useState<Property[]>([
        {
            id: 1,
            title: 'Modern Villa in Accra',
            location: 'East Legon, Accra',
            price: 1200,
            rating: 4.8,
            bedrooms: 3,
            bathrooms: 2,
            area: 1200,
            image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 2,
            title: 'Luxury Apartment Complex',
            location: 'Cantonments, Accra',
            price: 800,
            rating: 4.5,
            bedrooms: 2,
            bathrooms: 2,
            area: 900,
            image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
        {
            id: 3,
            title: 'Executive Family Home',
            location: 'Tema, Greater Accra',
            price: 950,
            rating: 4.7,
            bedrooms: 4,
            bathrooms: 3,
            area: 1500,
            image: 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 4,
            title: 'Contemporary Townhouse',
            location: 'Spintex, Accra',
            price: 700,
            rating: 4.3,
            bedrooms: 3,
            bathrooms: 2,
            area: 1100,
            image: 'https://images.pexels.com/photos/1370704/pexels-photo-1370704.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
        {
            id: 5,
            title: 'Spacious Duplex',
            location: 'Adenta, Accra',
            price: 1100,
            rating: 4.6,
            bedrooms: 4,
            bathrooms: 3,
            area: 1400,
            image: 'https://images.pexels.com/photos/1396123/pexels-photo-1396123.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
        {
            id: 6,
            title: 'Cozy Studio Apartment',
            location: 'Osu, Accra',
            price: 450,
            rating: 4.1,
            bedrooms: 1,
            bathrooms: 1,
            area: 500,
            image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
    ]);

    const [favorites, setFavorites] = useState<number[]>([]);
    const [showFilterModal, setShowFilterModal] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
            if (!raw) return;
            const list: { id: number }[] = JSON.parse(raw);
            setFavorites(list.map((p) => p.id));
        });
    }, []);
    const [searchQuery, setSearchQuery] = useState('');
    const [isGridView, setIsGridView] = useState(true);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [filters, setFilters] = useState<Filters>({
        minPrice: '',
        maxPrice: '',
        location: 'All Locations',
        bedrooms: null,
        bathrooms: null,
        minArea: '',
        maxArea: '',
    });

    // Filter properties based on active filters and search
    const filteredProperties = useMemo(() => {
        return properties.filter((property) => {
            // Search filter
            const matchesSearch = property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                property.location.toLowerCase().includes(searchQuery.toLowerCase());

            // Price filter
            if (filters.minPrice && property.price < parseInt(filters.minPrice)) return false;
            if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return false;

            // Location filter
            if (filters.location !== 'All Locations' && property.location !== filters.location) return false;

            // Bedrooms filter
            if (filters.bedrooms && property.bedrooms !== filters.bedrooms) return false;

            // Bathrooms filter
            if (filters.bathrooms && property.bathrooms !== filters.bathrooms) return false;

            // Area filter
            if (filters.minArea && property.area < parseInt(filters.minArea)) return false;
            if (filters.maxArea && property.area > parseInt(filters.maxArea)) return false;

            return matchesSearch;
        });
    }, [properties, searchQuery, filters]);

    // Count active filters
    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (filters.minPrice || filters.maxPrice) count++;
        if (filters.location !== 'All Locations') count++;
        if (filters.bedrooms) count++;
        if (filters.bathrooms) count++;
        if (filters.minArea || filters.maxArea) count++;
        return count;
    }, [filters]);

    const onToggleFavorite = async (property: Property) => {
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

    const resetFilters = () => {
        setFilters({
            minPrice: '',
            maxPrice: '',
            location: 'All Locations',
            bedrooms: null,
            bathrooms: null,
            minArea: '',
            maxArea: '',
        });
    };

    const NumberSelector = ({
        label,
        value,
        onSelect,
        max = 5
    }: {
        label: string;
        value: number | null;
        onSelect: (value: number | null) => void;
        max?: number;
    }) => (
        <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>{label}</Text>
            <View style={styles.numberSelectorContainer}>
                <TouchableOpacity
                    style={[styles.numberButton, value === null && styles.numberButtonActive]}
                    onPress={() => onSelect(null)}
                >
                    <Text style={[styles.numberButtonText, value === null && styles.numberButtonActiveText]}>
                        Any
                    </Text>
                </TouchableOpacity>
                {Array.from({ length: max }, (_, i) => i + 1).map((num) => (
                    <TouchableOpacity
                        key={num}
                        style={[styles.numberButton, value === num && styles.numberButtonActive]}
                        onPress={() => onSelect(num)}
                    >
                        <Text style={[styles.numberButtonText, value === num && styles.numberButtonActiveText]}>
                            {num}{num === max ? '+' : ''}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const PropertyCard = ({ property, isGridView: isGrid }: { property: Property; isGridView: boolean }) => (
        <TouchableOpacity
            style={isGrid ? styles.gridPropertyCard : styles.singlePropertyCard}
            onPress={() => router.push(`/property/productdetails`)}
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
                onPress={() => onToggleFavorite(property)}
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
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp(6)} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>All Properties</Text>
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => setShowFilterModal(true)}
                >
                    <Filter size={wp(5)} color="#14B8A6" />
                    {activeFiltersCount > 0 && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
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
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={wp(4)} color={colors.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search properties..."
                        placeholderTextColor={colors.textFaint}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Results Count */}
            <View style={styles.resultsHeader}>
                <Text style={styles.resultsText}>
                    {filteredProperties.length} {filteredProperties.length === 1 ? 'Property' : 'Properties'} Found
                </Text>
                {activeFiltersCount > 0 && (
                    <TouchableOpacity onPress={resetFilters} style={styles.clearFiltersButton}>
                        <Text style={styles.clearFiltersText}>Clear filters</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Properties Grid */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {filteredProperties.length > 0 ? (
                    <View style={styles.propertiesGrid}>
                        <View style={isGridView ? styles.gridContainer : styles.listContainer}>
                            {filteredProperties.map((property) => (
                                <View key={property.id} style={isGridView ? styles.gridItem : styles.listItem}>
                                    <PropertyCard property={property} isGridView={isGridView} />
                                </View>
                            ))}
                        </View>
                    </View>
                ) : (
                    <View style={styles.noResultsContainer}>
                        <Text style={styles.noResultsTitle}>No properties found</Text>
                        <Text style={styles.noResultsText}>
                            Try adjusting your filters or search terms to see more results
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* Advanced Filter Modal */}
            <Modal
                visible={showFilterModal}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <View style={styles.filterModal}>
                    {/* Filter Header */}
                    <View style={styles.filterHeader}>
                        <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                            <X size={wp('6%')} color={colors.textMuted} />
                        </TouchableOpacity>
                        <Text style={styles.filterTitle}>Filters</Text>
                        <TouchableOpacity onPress={resetFilters}>
                            <Text style={styles.resetText}>Reset</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.filterContent} showsVerticalScrollIndicator={false}>
                        {/* Price Range */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Price Range (GH₵/month)</Text>
                            <View style={styles.priceInputContainer}>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="Min"
                                    placeholderTextColor={colors.textFaint}
                                    value={filters.minPrice}
                                    onChangeText={(text) => setFilters(prev => ({ ...prev, minPrice: text }))}
                                    keyboardType="numeric"
                                />
                                <Text style={styles.priceSeparator}>to</Text>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="Max"
                                    placeholderTextColor={colors.textFaint}
                                    value={filters.maxPrice}
                                    onChangeText={(text) => setFilters(prev => ({ ...prev, maxPrice: text }))}
                                    keyboardType="numeric"
                                />
                            </View>
                        </View>

                        {/* Location */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Location</Text>
                            <TouchableOpacity
                                style={styles.dropdownButton}
                                onPress={() => setShowLocationDropdown(!showLocationDropdown)}
                            >
                                <Text style={styles.dropdownButtonText}>{filters.location}</Text>
                                <ChevronDown size={wp('5%')} color={colors.textMuted} />
                            </TouchableOpacity>
                            {showLocationDropdown && (
                                <View style={styles.dropdownContainer}>
                                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                                        {locationOptions.map((location) => (
                                            <TouchableOpacity
                                                key={location}
                                                style={styles.dropdownItem}
                                                onPress={() => {
                                                    setFilters(prev => ({ ...prev, location }));
                                                    setShowLocationDropdown(false);
                                                }}
                                            >
                                                <Text style={[
                                                    styles.dropdownItemText,
                                                    filters.location === location && styles.dropdownItemTextActive
                                                ]}>
                                                    {location}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Bedrooms */}
                        <NumberSelector
                            label="Bedrooms"
                            value={filters.bedrooms}
                            onSelect={(value) => setFilters(prev => ({ ...prev, bedrooms: value }))}
                        />

                        {/* Bathrooms */}
                        <NumberSelector
                            label="Bathrooms"
                            value={filters.bathrooms}
                            onSelect={(value) => setFilters(prev => ({ ...prev, bathrooms: value }))}
                        />

                        {/* Area Range */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Area (sq ft)</Text>
                            <View style={styles.priceInputContainer}>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="Min"
                                    placeholderTextColor={colors.textFaint}
                                    value={filters.minArea}
                                    onChangeText={(text) => setFilters(prev => ({ ...prev, minArea: text }))}
                                    keyboardType="numeric"
                                />
                                <Text style={styles.priceSeparator}>to</Text>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="Max"
                                    placeholderTextColor={colors.textFaint}
                                    value={filters.maxArea}
                                    onChangeText={(text) => setFilters(prev => ({ ...prev, maxArea: text }))}
                                    keyboardType="numeric"
                                />
                            </View>
                        </View>
                    </ScrollView>

                    {/* Apply Button */}
                    <View style={styles.filterFooter}>
                        <TouchableOpacity
                            style={styles.applyButton}
                            onPress={() => setShowFilterModal(false)}
                        >
                            <Text style={styles.applyButtonText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
        filterButton: {
            padding: wp(2),
            position: 'relative',
        },
        filterBadge: {
            position: 'absolute',
            top: wp('1%'),
            right: wp('1%'),
            backgroundColor: '#ef4444',
            borderRadius: wp('2%'),
            minWidth: wp('4%'),
            height: wp('4%'),
            justifyContent: 'center',
            alignItems: 'center',
        },
        filterBadgeText: {
            color: '#fff',
            fontSize: wp('2.5%'),
            fontWeight: 'bold',
        },
        gridToggleButton: {
            padding: wp(2),
            marginLeft: wp(2),
        },
        searchContainer: {
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            backgroundColor: c.surface,
        },
        searchBar: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.inputBg,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            gap: wp(3),
        },
        searchInput: {
            flex: 1,
            fontSize: wp(4),
            color: c.textSub,
        },
        resultsHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(1.5),
            backgroundColor: c.surface,
        },
        resultsText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '600',
        },
        clearFiltersButton: {
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('0.5%'),
        },
        clearFiltersText: {
            color: '#14B8A6',
            fontSize: wp('3.5%'),
            fontWeight: '600',
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            paddingHorizontal: wp(5),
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
            color: '#3b82f6',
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
        noResultsContainer: {
            alignItems: 'center',
            paddingVertical: hp('10%'),
            paddingTop: hp('20%'),
        },
        noResultsTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('1%'),
        },
        noResultsText: {
            fontSize: wp('4%'),
            color: c.textMuted,
            textAlign: 'center',
            paddingHorizontal: wp('10%'),
        },
        // Advanced Filter Modal Styles
        filterModal: {
            flex: 1,
            backgroundColor: c.surface,
        },
        filterHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp('5%'),
            paddingTop: hp('6%'),
            paddingBottom: hp('2%'),
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
        },
        filterTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
        },
        resetText: {
            fontSize: wp('4%'),
            color: '#14B8A6',
            fontWeight: '600',
        },
        filterContent: {
            flex: 1,
            paddingHorizontal: wp('5%'),
        },
        filterSection: {
            marginBottom: hp('3%'),
            paddingTop: hp('2%'),
        },
        filterLabel: {
            fontSize: wp('4.5%'),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp('1.5%'),
        },
        priceInputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('3%'),
        },
        priceInput: {
            flex: 1,
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp('2%'),
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('1.5%'),
            fontSize: wp('4%'),
            color: c.textSub,
            backgroundColor: c.surfaceAlt,
        },
        priceSeparator: {
            fontSize: wp('4%'),
            color: c.textMuted,
            fontWeight: '500',
        },
        dropdownButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp('2%'),
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('1.5%'),
            backgroundColor: c.surfaceAlt,
        },
        dropdownButtonText: {
            fontSize: wp('4%'),
            color: c.textSub,
        },
        dropdownContainer: {
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp('2%'),
            marginTop: hp('1%'),
            backgroundColor: c.surface,
            maxHeight: hp('25%'),
        },
        dropdownScroll: {
            maxHeight: hp('25%'),
        },
        dropdownItem: {
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('1.5%'),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        dropdownItemText: {
            fontSize: wp('4%'),
            color: c.textMuted,
        },
        dropdownItemTextActive: {
            color: '#14B8A6',
            fontWeight: '600',
        },
        numberSelectorContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp('2%'),
        },
        numberButton: {
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('1%'),
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp('6%'),
            backgroundColor: c.surfaceAlt,
        },
        numberButtonActive: {
            backgroundColor: '#14B8A6',
            borderColor: '#14B8A6',
        },
        numberButtonText: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
            fontWeight: '500',
        },
        numberButtonActiveText: {
            color: '#fff',
            fontWeight: '600',
        },
        filterFooter: {
            padding: wp('5%'),
            borderTopWidth: 1,
            borderTopColor: c.borderMid,
        },
        applyButton: {
            backgroundColor: '#14B8A6',
            borderRadius: wp('3%'),
            paddingVertical: hp('2%'),
            alignItems: 'center',
        },
        applyButtonText: {
            color: '#fff',
            fontSize: wp('4.5%'),
            fontWeight: '600',
        },
    });
}
