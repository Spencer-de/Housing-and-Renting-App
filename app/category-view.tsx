import React, { useState, useMemo } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Bed, Bath, Square, ListFilter as Filter, X, ChevronDown } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from './context/ThemeContext';

const propertiesData = {
    apartments: [
        {
            id: 1,
            title: 'Modern Downtown Apartment',
            location: 'Downtown, NYC',
            price: 2500,
            bedrooms: 2,
            bathrooms: 2,
            area: 1200,
            image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 2,
            title: 'Luxury City View Apartment',
            location: 'Midtown, NYC',
            price: 3200,
            bedrooms: 3,
            bathrooms: 2,
            area: 1800,
            image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
        {
            id: 3,
            title: 'Cozy Studio Apartment',
            location: 'Brooklyn, NYC',
            price: 1800,
            bedrooms: 1,
            bathrooms: 1,
            area: 800,
            image: 'https://images.pexels.com/photos/1571453/pexels-photo-1571453.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
    ],
    houses: [
        {
            id: 4,
            title: 'Beautiful Family House',
            location: 'Queens, NYC',
            price: 4500,
            bedrooms: 4,
            bathrooms: 3,
            area: 2500,
            image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 5,
            title: 'Modern Suburban House',
            location: 'Long Island, NY',
            price: 3800,
            bedrooms: 3,
            bathrooms: 2,
            area: 2200,
            image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
    ],
    studios: [
        {
            id: 6,
            title: 'Minimalist Studio',
            location: 'SoHo, NYC',
            price: 2200,
            bedrooms: 1,
            bathrooms: 1,
            area: 600,
            image: 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
        {
            id: 7,
            title: 'Art District Studio',
            location: 'Chelsea, NYC',
            price: 2800,
            bedrooms: 1,
            bathrooms: 1,
            area: 750,
            image: 'https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
    ],
    condos: [
        {
            id: 8,
            title: 'Luxury Waterfront Condo',
            location: 'Battery Park, NYC',
            price: 5500,
            bedrooms: 2,
            bathrooms: 2,
            area: 1600,
            image: 'https://images.pexels.com/photos/1643384/pexels-photo-1643384.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 9,
            title: 'High-Rise Condo',
            location: 'Upper East Side, NYC',
            price: 4200,
            bedrooms: 2,
            bathrooms: 2,
            area: 1400,
            image: 'https://images.pexels.com/photos/1571461/pexels-photo-1571461.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
    ],
    villas: [
        {
            id: 10,
            title: 'Oceanview Villa',
            location: 'The Hamptons, NY',
            price: 8500,
            bedrooms: 5,
            bathrooms: 4,
            area: 4200,
            image: 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: true,
        },
        {
            id: 11,
            title: 'Mountain Villa Retreat',
            location: 'Upstate NY',
            price: 6200,
            bedrooms: 4,
            bathrooms: 3,
            area: 3800,
            image: 'https://images.pexels.com/photos/1396129/pexels-photo-1396129.jpeg?auto=compress&cs=tinysrgb&w=500',
            featured: false,
        },
    ],
};

const categoryIcons = {
    apartments: '🏢',
    houses: '🏠',
    studios: '🏡',
    condos: '🏢',
    villas: '🏖️',
};

const locationOptions = [
    'All Locations',
    'Downtown, NYC',
    'Midtown, NYC',
    'Brooklyn, NYC',
    'Queens, NYC',
    'Long Island, NY',
    'SoHo, NYC',
    'Chelsea, NYC',
    'Battery Park, NYC',
    'Upper East Side, NYC',
    'The Hamptons, NY',
    'Upstate NY',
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

export default function CategoryView() {
    const { category } = useLocalSearchParams<{ category: string }>();
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);
    const [showFilters, setShowFilters] = useState(false);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);

    const [filters, setFilters] = useState<Filters>({
        minPrice: '',
        maxPrice: '',
        location: 'All Locations',
        bedrooms: null,
        bathrooms: null,
        minArea: '',
        maxArea: '',
    });

    const categoryKey = category?.toLowerCase() as keyof typeof propertiesData;
    const allProperties = propertiesData[categoryKey] || [];
    const categoryName = category ? category.charAt(0).toUpperCase() + category.slice(1) : '';
    const categoryIcon = categoryIcons[categoryKey] || '🏠';

    const filteredProperties = useMemo(() => {
        return allProperties.filter((property) => {
            if (filters.minPrice && property.price < parseInt(filters.minPrice)) return false;
            if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return false;
            if (filters.location !== 'All Locations' && property.location !== filters.location) return false;
            if (filters.bedrooms && property.bedrooms !== filters.bedrooms) return false;
            if (filters.bathrooms && property.bathrooms !== filters.bathrooms) return false;
            if (filters.minArea && property.area < parseInt(filters.minArea)) return false;
            if (filters.maxArea && property.area > parseInt(filters.maxArea)) return false;
            return true;
        });
    }, [allProperties, filters]);

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (filters.minPrice || filters.maxPrice) count++;
        if (filters.location !== 'All Locations') count++;
        if (filters.bedrooms) count++;
        if (filters.bathrooms) count++;
        if (filters.minArea || filters.maxArea) count++;
        return count;
    }, [filters]);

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

    const PropertyCard = ({ property }: { property: any }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => router.push({
                pathname: '/property/productdetails',
                params: { id: property.id.toString() }
            })}
        >
            <View style={styles.imageContainer}>
                <Image source={{ uri: property.image }} style={styles.propertyImage} />
                {property.featured && (
                    <View style={styles.featuredBadge}>
                        <Text style={styles.featuredText}>Featured</Text>
                    </View>
                )}
            </View>
            <View style={styles.propertyDetails}>
                <Text style={styles.propertyTitle}>{property.title}</Text>
                <View style={styles.locationContainer}>
                    <MapPin size={wp('3.5%')} color={colors.textMuted} />
                    <Text style={styles.propertyLocation}>{property.location}</Text>
                </View>
                <View style={styles.propertyFeatures}>
                    <View style={styles.feature}>
                        <Bed size={wp('3.5%')} color={colors.textMuted} />
                        <Text style={styles.featureText}>{property.bedrooms}</Text>
                    </View>
                    <View style={styles.feature}>
                        <Bath size={wp('3.5%')} color={colors.textMuted} />
                        <Text style={styles.featureText}>{property.bathrooms}</Text>
                    </View>
                    <View style={styles.feature}>
                        <Square size={wp('3.5%')} color={colors.textMuted} />
                        <Text style={styles.featureText}>{property.area.toLocaleString()} sq ft</Text>
                    </View>
                </View>
                <Text style={styles.propertyPrice}>${property.price.toLocaleString()}/month</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={wp('6%')} color={colors.textSub} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={styles.categoryIcon}>{categoryIcon}</Text>
                    <Text style={styles.headerTitle}>{categoryName}</Text>
                </View>
                <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterButton}>
                    <Filter size={wp('5%')} color="#3b82f6" />
                    {activeFiltersCount > 0 && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.countContainer}>
                <Text style={styles.countText}>
                    {filteredProperties.length} {filteredProperties.length === 1 ? 'property' : 'properties'} found
                </Text>
                {activeFiltersCount > 0 && (
                    <TouchableOpacity onPress={resetFilters} style={styles.clearFiltersButton}>
                        <Text style={styles.clearFiltersText}>Clear filters</Text>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.propertiesContainer}>
                    {filteredProperties.length > 0 ? (
                        filteredProperties.map((property) => (
                            <PropertyCard key={property.id} property={property} />
                        ))
                    ) : (
                        <View style={styles.noResultsContainer}>
                            <Text style={styles.noResultsTitle}>No properties found</Text>
                            <Text style={styles.noResultsText}>
                                Try adjusting your filters to see more results
                            </Text>
                        </View>
                    )}
                </View>
            </ScrollView>

            <Modal
                visible={showFilters}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowFilters(false)}
            >
                <View style={styles.filterModal}>
                    <View style={styles.filterHeader}>
                        <TouchableOpacity onPress={() => setShowFilters(false)}>
                            <X size={wp('6%')} color={colors.textMuted} />
                        </TouchableOpacity>
                        <Text style={styles.filterTitle}>Filters</Text>
                        <TouchableOpacity onPress={resetFilters}>
                            <Text style={styles.resetText}>Reset</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.filterContent} showsVerticalScrollIndicator={false}>
                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Price Range ($/month)</Text>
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

                        <NumberSelector
                            label="Bedrooms"
                            value={filters.bedrooms}
                            onSelect={(value) => setFilters(prev => ({ ...prev, bedrooms: value }))}
                        />

                        <NumberSelector
                            label="Bathrooms"
                            value={filters.bathrooms}
                            onSelect={(value) => setFilters(prev => ({ ...prev, bathrooms: value }))}
                        />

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

                    <View style={styles.filterFooter}>
                        <TouchableOpacity
                            style={styles.applyButton}
                            onPress={() => setShowFilters(false)}
                        >
                            <Text style={styles.applyButtonText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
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
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp('5%'),
            paddingTop: hp('6%'),
            paddingBottom: hp('2%'),
            backgroundColor: c.surface,
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        backButton: {
            padding: wp('2%'),
        },
        headerContent: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center',
        },
        categoryIcon: {
            fontSize: wp('6%'),
            marginRight: wp('2%'),
        },
        headerTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
        },
        filterButton: {
            padding: wp('2%'),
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
        countContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp('5%'),
            paddingVertical: hp('2%'),
            backgroundColor: c.surface,
        },
        countText: {
            fontSize: wp('4%'),
            color: c.textMuted,
            fontWeight: '500',
        },
        clearFiltersButton: {
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('0.5%'),
        },
        clearFiltersText: {
            color: '#3b82f6',
            fontSize: wp('3.5%'),
            fontWeight: '600',
        },
        scrollView: {
            flex: 1,
        },
        propertiesContainer: {
            paddingHorizontal: wp('5%'),
            paddingTop: hp('2%'),
            paddingBottom: hp('10%'),
        },
        propertyCard: {
            backgroundColor: c.surface,
            borderRadius: wp('4%'),
            marginBottom: hp('2%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
        },
        imageContainer: {
            position: 'relative',
        },
        propertyImage: {
            width: '100%',
            height: hp('25%'),
            borderTopLeftRadius: wp('4%'),
            borderTopRightRadius: wp('4%'),
        },
        featuredBadge: {
            position: 'absolute',
            top: hp('1.5%'),
            right: wp('3%'),
            backgroundColor: '#3b82f6',
            paddingHorizontal: wp('3%'),
            paddingVertical: hp('0.5%'),
            borderRadius: wp('2%'),
        },
        featuredText: {
            color: '#fff',
            fontSize: wp('3%'),
            fontWeight: '600',
        },
        propertyDetails: {
            padding: wp('4%'),
        },
        propertyTitle: {
            fontSize: wp('4.5%'),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp('1%'),
        },
        locationContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp('1.5%'),
        },
        propertyLocation: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
            marginLeft: wp('1%'),
        },
        propertyFeatures: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp('1.5%'),
        },
        feature: {
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: wp('5%'),
        },
        featureText: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
            marginLeft: wp('1%'),
        },
        propertyPrice: {
            fontSize: wp('4.5%'),
            fontWeight: 'bold',
            color: '#3b82f6',
        },
        noResultsContainer: {
            alignItems: 'center',
            paddingVertical: hp('10%'),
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
        },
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
            color: '#3b82f6',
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
            color: '#3b82f6',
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
            backgroundColor: '#3b82f6',
            borderColor: '#3b82f6',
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
            backgroundColor: '#3b82f6',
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
