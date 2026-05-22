import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Modal,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, ListFilter as Filter, MapPin, Hop as Home, DollarSign, Calendar, X, ChevronDown, ArrowUpDown, Bed, Bath, Square } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const sampleProperties = [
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
        propertyType: 'Apartment',
        dateAdded: '2024-01-15',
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
        propertyType: 'Apartment',
        dateAdded: '2024-01-12',
    },
    {
        id: 3,
        title: 'Cozy Studio Space',
        location: 'Brooklyn, NYC',
        price: 1800,
        bedrooms: 1,
        bathrooms: 1,
        area: 800,
        image: 'https://images.pexels.com/photos/1571453/pexels-photo-1571453.jpeg?auto=compress&cs=tinysrgb&w=500',
        featured: false,
        propertyType: 'Studio',
        dateAdded: '2024-01-18',
    },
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
        propertyType: 'House',
        dateAdded: '2024-01-10',
    },
];

const locations = [
    'All Locations', 'Downtown, NYC', 'Cantonments, Accra',
    'East Legon, Accra', 'Airport Residential, Accra',
    'SoHo, NYC', 'Cape Coast, Ghana', 'Nungua, Ghana',
];

const propertyTypes = ['All Types', 'Apartment', 'House', 'Studio', 'Condo', 'Townhouse'];

const sortOptions = [
    { label: 'Newest to Oldest', value: 'newest' },
    { label: 'Oldest to Newest', value: 'oldest' },
    { label: 'Price: Low to High', value: 'price_low' },
    { label: 'Price: High to Low', value: 'price_high' },
];

interface Filters {
    minPrice: string;
    maxPrice: string;
    location: string;
    propertyType: string;
    bedrooms: number | null;
    bathrooms: number | null;
    minArea: string;
    maxArea: string;
}

const defaultFilters: Filters = {
    minPrice: '',
    maxPrice: '',
    location: 'All Locations',
    propertyType: 'All Types',
    bedrooms: null,
    bathrooms: null,
    minArea: '',
    maxArea: '',
};

export default function RenterSearchScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [showPropertyTypeDropdown, setShowPropertyTypeDropdown] = useState(false);
    const [showSortModal, setShowSortModal] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [filters, setFilters] = useState<Filters>(defaultFilters);

    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const filteredAndSortedProperties = useMemo(() => {
        let filtered = sampleProperties.filter((property) => {
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                if (!property.title.toLowerCase().includes(q) && !property.location.toLowerCase().includes(q)) return false;
            }
            if (filters.minPrice && property.price < parseInt(filters.minPrice)) return false;
            if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return false;
            if (filters.location !== 'All Locations' && property.location !== filters.location) return false;
            if (filters.propertyType !== 'All Types' && property.propertyType !== filters.propertyType) return false;
            if (filters.bedrooms && property.bedrooms !== filters.bedrooms) return false;
            if (filters.bathrooms && property.bathrooms !== filters.bathrooms) return false;
            if (filters.minArea && property.area < parseInt(filters.minArea)) return false;
            if (filters.maxArea && property.area > parseInt(filters.maxArea)) return false;
            return true;
        });

        switch (sortBy) {
            case 'newest': filtered.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()); break;
            case 'oldest': filtered.sort((a, b) => new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime()); break;
            case 'price_low': filtered.sort((a, b) => a.price - b.price); break;
            case 'price_high': filtered.sort((a, b) => b.price - a.price); break;
        }
        return filtered;
    }, [searchQuery, filters, sortBy]);

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (filters.minPrice || filters.maxPrice) count++;
        if (filters.location !== 'All Locations') count++;
        if (filters.propertyType !== 'All Types') count++;
        if (filters.bedrooms) count++;
        if (filters.bathrooms) count++;
        if (filters.minArea || filters.maxArea) count++;
        return count;
    }, [filters]);

    const resetFilters = () => setFilters(defaultFilters);

    const handlePropertyPress = (property: typeof sampleProperties[0]) => {
        router.push({
            pathname: '/property/productdetails',
            params: {
                id: property.id.toString(),
                title: property.title,
                location: property.location,
                price: property.price.toString(),
                bedrooms: property.bedrooms.toString(),
                bathrooms: property.bathrooms.toString(),
                area: property.area.toString(),
                image: property.image,
                propertyType: property.propertyType,
            }
        });
    };

    const NumberSelector = ({
        label,
        value,
        onSelect,
        max = 5,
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
                    <Text style={[styles.numberButtonText, value === null && styles.numberButtonActiveText]}>Any</Text>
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

    const PropertyCard = ({ property }: { property: typeof sampleProperties[0] }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => handlePropertyPress(property)}
            activeOpacity={0.8}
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
                    <MapPin size={wp(3.5)} color={colors.textMuted} />
                    <Text style={styles.propertyLocation}>{property.location}</Text>
                </View>
                <View style={styles.propertyFeatures}>
                    {[
                        { Icon: Bed,    val: property.bedrooms },
                        { Icon: Bath,   val: property.bathrooms },
                        { Icon: Square, val: `${property.area.toLocaleString()} sq ft` },
                    ].map(({ Icon, val }, i) => (
                        <View key={i} style={styles.feature}>
                            <Icon size={wp(3.5)} color={colors.textMuted} />
                            <Text style={styles.featureText}>{val}</Text>
                        </View>
                    ))}
                </View>
                <Text style={styles.propertyPrice}>${property.price.toLocaleString()}/month</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.header}>
                <Text style={styles.headerTitle}>Find Your Perfect Home</Text>
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Search size={wp(5)} color="#64748b" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search by location, property name..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor="#64748b"
                        />
                    </View>
                    <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
                        <Filter size={wp(5)} color="#fff" />
                        {activeFiltersCount > 0 && (
                            <View style={styles.filterBadge}>
                                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Results header */}
            <View style={styles.resultsHeader}>
                <Text style={styles.resultsCount}>{filteredAndSortedProperties.length} properties found</Text>
                <TouchableOpacity style={styles.sortButton} onPress={() => setShowSortModal(true)}>
                    <ArrowUpDown size={wp(4)} color="#14B8A6" />
                    <Text style={styles.sortText}>{sortOptions.find(o => o.value === sortBy)?.label}</Text>
                </TouchableOpacity>
            </View>

            {/* Active filters strip */}
            {activeFiltersCount > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activeFilters}>
                    {filters.location !== 'All Locations' && (
                        <View style={styles.activeFilter}>
                            <MapPin size={wp(3.5)} color="#14B8A6" />
                            <Text style={styles.activeFilterText}>{filters.location}</Text>
                            <TouchableOpacity onPress={() => setFilters(prev => ({ ...prev, location: 'All Locations' }))}>
                                <X size={wp(3.5)} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    )}
                    {filters.propertyType !== 'All Types' && (
                        <View style={styles.activeFilter}>
                            <Home size={wp(3.5)} color="#14B8A6" />
                            <Text style={styles.activeFilterText}>{filters.propertyType}</Text>
                            <TouchableOpacity onPress={() => setFilters(prev => ({ ...prev, propertyType: 'All Types' }))}>
                                <X size={wp(3.5)} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    )}
                    {(filters.minPrice || filters.maxPrice) && (
                        <View style={styles.activeFilter}>
                            <DollarSign size={wp(3.5)} color="#14B8A6" />
                            <Text style={styles.activeFilterText}>
                                ${filters.minPrice || '0'} - ${filters.maxPrice || '∞'}
                            </Text>
                        </View>
                    )}
                    <TouchableOpacity onPress={resetFilters} style={styles.clearAllButton}>
                        <Text style={styles.clearAllText}>Clear All</Text>
                    </TouchableOpacity>
                </ScrollView>
            )}

            {/* Results */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {filteredAndSortedProperties.length > 0 ? (
                    <View style={styles.propertiesContainer}>
                        {filteredAndSortedProperties.map((property) => (
                            <PropertyCard key={property.id} property={property} />
                        ))}
                    </View>
                ) : (
                    <View style={styles.noResultsContainer}>
                        <Text style={styles.noResultsTitle}>No properties found</Text>
                        <Text style={styles.noResultsText}>Try adjusting your search criteria or filters</Text>

                        <View style={styles.quickActions}>
                            {[
                                { icon: MapPin,    label: 'Near Me' },
                                { icon: DollarSign, label: 'Under $1500' },
                                { icon: Calendar,  label: 'Available Now' },
                            ].map(({ icon: Icon, label }, i) => (
                                <TouchableOpacity key={i} style={styles.quickAction}>
                                    <Icon size={wp(5)} color="#14B8A6" />
                                    <Text style={styles.quickActionText}>{label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.suggestions}>
                            <Text style={styles.suggestionsTitle}>Popular Searches</Text>
                            {[
                                'Downtown apartments under $2000',
                                'Pet-friendly houses',
                                'Studio apartments near university',
                                'Luxury condos with amenities',
                            ].map((suggestion, i) => (
                                <TouchableOpacity key={i} style={styles.suggestion}>
                                    <Search size={wp(4)} color={colors.textMuted} />
                                    <Text style={styles.suggestionText}>{suggestion}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Filter Modal */}
            <Modal visible={showFilters} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowFilters(false)}>
                <View style={styles.filterModal}>
                    <View style={styles.filterHeader}>
                        <TouchableOpacity onPress={() => setShowFilters(false)}>
                            <X size={wp(6)} color={colors.textMuted} />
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
                            <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowLocationDropdown(!showLocationDropdown)}>
                                <Text style={styles.dropdownButtonText}>{filters.location}</Text>
                                <ChevronDown size={wp(5)} color={colors.textMuted} />
                            </TouchableOpacity>
                            {showLocationDropdown && (
                                <View style={styles.dropdownContainer}>
                                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                                        {locations.map((location) => (
                                            <TouchableOpacity
                                                key={location}
                                                style={styles.dropdownItem}
                                                onPress={() => { setFilters(prev => ({ ...prev, location })); setShowLocationDropdown(false); }}
                                            >
                                                <Text style={[styles.dropdownItemText, filters.location === location && styles.dropdownItemTextActive]}>
                                                    {location}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Property Type</Text>
                            <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowPropertyTypeDropdown(!showPropertyTypeDropdown)}>
                                <Text style={styles.dropdownButtonText}>{filters.propertyType}</Text>
                                <ChevronDown size={wp(5)} color={colors.textMuted} />
                            </TouchableOpacity>
                            {showPropertyTypeDropdown && (
                                <View style={styles.dropdownContainer}>
                                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                                        {propertyTypes.map((type) => (
                                            <TouchableOpacity
                                                key={type}
                                                style={styles.dropdownItem}
                                                onPress={() => { setFilters(prev => ({ ...prev, propertyType: type })); setShowPropertyTypeDropdown(false); }}
                                            >
                                                <Text style={[styles.dropdownItemText, filters.propertyType === type && styles.dropdownItemTextActive]}>
                                                    {type}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        <NumberSelector label="Bedrooms" value={filters.bedrooms} onSelect={(value) => setFilters(prev => ({ ...prev, bedrooms: value }))} />
                        <NumberSelector label="Bathrooms" value={filters.bathrooms} onSelect={(value) => setFilters(prev => ({ ...prev, bathrooms: value }))} />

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
                        <TouchableOpacity style={styles.applyButton} onPress={() => setShowFilters(false)}>
                            <Text style={styles.applyButtonText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Sort Modal */}
            <Modal visible={showSortModal} transparent animationType="fade" onRequestClose={() => setShowSortModal(false)}>
                <TouchableOpacity style={styles.sortModalOverlay} activeOpacity={1} onPress={() => setShowSortModal(false)}>
                    <View style={styles.sortModalContainer}>
                        <View style={styles.sortModalHeader}>
                            <Text style={styles.sortModalTitle}>Sort by</Text>
                            <TouchableOpacity onPress={() => setShowSortModal(false)}>
                                <X size={wp(5)} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        {sortOptions.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                style={styles.sortOption}
                                onPress={() => { setSortBy(option.value); setShowSortModal(false); }}
                            >
                                <Text style={[styles.sortOptionText, sortBy === option.value && styles.sortOptionTextActive]}>
                                    {option.label}
                                </Text>
                                {sortBy === option.value && (
                                    <View style={styles.sortOptionCheck}>
                                        <Text style={styles.sortOptionCheckText}>✓</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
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
            marginBottom: hp(2.5),
        },
        searchContainer: {
            flexDirection: 'row',
            gap: wp(3),
        },
        searchBar: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#fff',
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            gap: wp(3),
        },
        searchInput: {
            flex: 1,
            fontSize: wp(4),
            color: '#1e293b',
        },
        filterButton: {
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: wp(3),
            padding: wp(3),
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
        },
        filterBadge: {
            position: 'absolute',
            top: wp(1),
            right: wp(1),
            backgroundColor: '#ef4444',
            borderRadius: wp(2),
            minWidth: wp(4),
            height: wp(4),
            justifyContent: 'center',
            alignItems: 'center',
        },
        filterBadgeText: {
            color: '#fff',
            fontSize: wp(2.5),
            fontWeight: 'bold',
        },
        resultsHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        resultsCount: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
        },
        sortButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
            padding: wp(2),
        },
        sortText: {
            fontSize: wp(3.5),
            color: '#14B8A6',
            fontWeight: '500',
        },
        activeFilters: {
            paddingHorizontal: wp(5),
            paddingVertical: hp(1.5),
            backgroundColor: c.surface,
        },
        activeFilter: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(5),
            paddingHorizontal: wp(3),
            paddingVertical: hp(1),
            marginRight: wp(2),
            gap: wp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        activeFilterText: {
            fontSize: wp(3.5),
            color: c.textSub,
            fontWeight: '500',
        },
        clearAllButton: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(1),
            marginRight: wp(2),
        },
        clearAllText: {
            fontSize: wp(3.5),
            color: '#ef4444',
            fontWeight: '600',
        },
        content: {
            flex: 1,
        },
        propertiesContainer: {
            paddingHorizontal: wp(5),
            paddingTop: hp(2),
            paddingBottom: hp(10),
        },
        propertyCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            marginBottom: hp(2),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
        },
        imageContainer: {
            position: 'relative',
        },
        propertyImage: {
            width: '100%',
            height: hp(25),
            borderTopLeftRadius: wp(4),
            borderTopRightRadius: wp(4),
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
        propertyDetails: {
            padding: wp(4),
        },
        propertyTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        locationContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        propertyLocation: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginLeft: wp(1),
        },
        propertyFeatures: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        feature: {
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: wp(5),
        },
        featureText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginLeft: wp(1),
        },
        propertyPrice: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#14B8A6',
        },
        noResultsContainer: {
            paddingHorizontal: wp(5),
            paddingTop: hp(10),
            alignItems: 'center',
        },
        noResultsTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        noResultsText: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            marginBottom: hp(4),
        },
        quickActions: {
            flexDirection: 'row',
            gap: wp(3),
            marginBottom: hp(4),
            width: '100%',
        },
        quickAction: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(3),
            gap: wp(2),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
        },
        quickActionText: {
            fontSize: wp(3),
            fontWeight: '500',
            color: c.textSub,
        },
        suggestions: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            width: '100%',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        suggestionsTitle: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        suggestion: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: hp(1.5),
            gap: wp(3),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        suggestionText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        // Filter Modal
        filterModal: {
            flex: 1,
            backgroundColor: c.surface,
        },
        filterHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(5),
            paddingTop: hp(6),
            paddingBottom: hp(2),
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
        },
        filterTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        resetText: {
            fontSize: wp(4),
            color: '#14B8A6',
            fontWeight: '600',
        },
        filterContent: {
            flex: 1,
            paddingHorizontal: wp(5),
        },
        filterSection: {
            marginBottom: hp(3),
            paddingTop: hp(2),
        },
        filterLabel: {
            fontSize: wp(4.5),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(1.5),
        },
        priceInputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(3),
        },
        priceInput: {
            flex: 1,
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(2),
            paddingHorizontal: wp(3),
            paddingVertical: hp(1.5),
            fontSize: wp(4),
            color: c.textSub,
            backgroundColor: c.surfaceAlt,
        },
        priceSeparator: {
            fontSize: wp(4),
            color: c.textMuted,
            fontWeight: '500',
        },
        dropdownButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(2),
            paddingHorizontal: wp(3),
            paddingVertical: hp(1.5),
            backgroundColor: c.surfaceAlt,
        },
        dropdownButtonText: {
            fontSize: wp(4),
            color: c.textSub,
        },
        dropdownContainer: {
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(2),
            marginTop: hp(1),
            backgroundColor: c.surface,
            maxHeight: hp(25),
        },
        dropdownScroll: {
            maxHeight: hp(25),
        },
        dropdownItem: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(1.5),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        dropdownItemText: {
            fontSize: wp(4),
            color: c.textMuted,
        },
        dropdownItemTextActive: {
            color: '#14B8A6',
            fontWeight: '600',
        },
        numberSelectorContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(2),
        },
        numberButton: {
            paddingHorizontal: wp(4),
            paddingVertical: hp(1),
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(6),
            backgroundColor: c.surfaceAlt,
        },
        numberButtonActive: {
            backgroundColor: '#14B8A6',
            borderColor: '#14B8A6',
        },
        numberButtonText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        numberButtonActiveText: {
            color: '#fff',
            fontWeight: '600',
        },
        filterFooter: {
            padding: wp(5),
            borderTopWidth: 1,
            borderTopColor: c.borderMid,
        },
        applyButton: {
            backgroundColor: '#14B8A6',
            borderRadius: wp(3),
            paddingVertical: hp(2),
            alignItems: 'center',
        },
        applyButtonText: {
            color: '#fff',
            fontSize: wp(4.5),
            fontWeight: '600',
        },
        // Sort Modal
        sortModalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        sortModalContainer: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            marginHorizontal: wp(5),
            maxWidth: wp(90),
            width: '100%',
        },
        sortModalHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
        },
        sortModalTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        sortOption: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        sortOptionText: {
            fontSize: wp(4),
            color: c.textMuted,
        },
        sortOptionTextActive: {
            color: '#14B8A6',
            fontWeight: '600',
        },
        sortOptionCheck: {
            width: wp(5),
            height: wp(5),
            borderRadius: wp(2.5),
            backgroundColor: '#14B8A6',
            justifyContent: 'center',
            alignItems: 'center',
        },
        sortOptionCheckText: {
            color: '#fff',
            fontSize: wp(3),
            fontWeight: 'bold',
        },
    });
}
