import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    Alert,
    ActionSheetIOS,
    Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Upload,
    X,
    MapPin,
    ChevronDown,
    Bed,
    Bath,
    Square,
    Car,
    Camera,
} from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { router, useLocalSearchParams } from 'expo-router';

export default function OwnerUploadScreen() {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const params = useLocalSearchParams<{
        editId?: string;
        editTitle?: string;
        editLocation?: string;
        editPrice?: string;
        editImage?: string;
    }>();
    const isEditing = !!params.editId;

    const [propertyData, setPropertyData] = useState({
        title: params.editTitle ?? '',
        description: '',
        price: params.editPrice ?? '',
        location: params.editLocation ?? '',
        bedrooms: '',
        bathrooms: '',
        area: '',
        parking: '',
    });

    const [selectedImages, setSelectedImages] = useState<string[]>(
        params.editImage ? [params.editImage] : []
    );
    const [amenities, setAmenities] = useState<string[]>([]);
    const [propertyType, setPropertyType] = useState('');
    const [selectedCurrency, setSelectedCurrency] = useState({ symbol: 'GH₵', code: 'GHS' });
    const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

    const currencies = [
        { symbol: 'GH₵', code: 'GHS', label: 'Ghana Cedi' },
        { symbol: '$', code: 'USD', label: 'US Dollar' },
        { symbol: '£', code: 'GBP', label: 'British Pound' },
        { symbol: '€', code: 'EUR', label: 'Euro' },
        { symbol: '₦', code: 'NGN', label: 'Nigerian Naira' },
    ];

    const propertyTypes = ['Apartment', 'House', 'Studio', 'Condo', 'Townhouse'];
    const availableAmenities = ['WiFi', 'Parking', 'Pool', 'Gym', 'Security', 'AC', 'Balcony', 'Garden'];

    const pickFromLibrary = async () => {
        if (selectedImages.length >= 10) {
            Alert.alert('Limit Reached', 'You can upload a maximum of 10 images');
            return;
        }
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'Please allow access to your photo library in Settings.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            selectionLimit: 10 - selectedImages.length,
            quality: 0.85,
        });
        if (!result.canceled) {
            const uris = result.assets.map((a) => a.uri);
            setSelectedImages((prev) => [...prev, ...uris].slice(0, 10));
        }
    };

    const pickFromCamera = async () => {
        if (selectedImages.length >= 10) {
            Alert.alert('Limit Reached', 'You can upload a maximum of 10 images');
            return;
        }
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'Please allow camera access in Settings.');
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            quality: 0.85,
        });
        if (!result.canceled) {
            setSelectedImages((prev) => [...prev, result.assets[0].uri].slice(0, 10));
        }
    };

    const addImage = () => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                { options: ['Cancel', 'Take Photo', 'Choose from Library'], cancelButtonIndex: 0 },
                (index) => {
                    if (index === 1) pickFromCamera();
                    else if (index === 2) pickFromLibrary();
                },
            );
        } else {
            Alert.alert('Add Photo', 'Choose a source', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Take Photo', onPress: pickFromCamera },
                { text: 'Choose from Library', onPress: pickFromLibrary },
            ]);
        }
    };

    const removeImage = (index: number) => {
        setSelectedImages(selectedImages.filter((_, i) => i !== index));
    };

    const toggleAmenity = (amenity: string) => {
        setAmenities(prev =>
            prev.includes(amenity)
                ? prev.filter(a => a !== amenity)
                : [...prev, amenity]
        );
    };

    const handleSubmit = () => {
        if (!propertyData.title || !propertyData.price || !propertyData.location) {
            Alert.alert('Missing Information', 'Please fill in all required fields');
            return;
        }
        Alert.alert(
            'Success',
            isEditing ? 'Listing updated successfully!' : 'Property listing submitted successfully!',
            [{ text: 'OK', onPress: () => router.back() }]
        );
    };

    const featureInputs = [
        { icon: Bed, placeholder: 'Bedrooms', key: 'bedrooms', keyboardType: 'numeric' as const },
        { icon: Bath, placeholder: 'Bathrooms', key: 'bathrooms', keyboardType: 'numeric' as const },
        { icon: Square, placeholder: 'Area (sq ft)', key: 'area', keyboardType: 'numeric' as const },
        { icon: Car, placeholder: 'Parking', key: 'parking', keyboardType: 'numeric' as const },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isEditing ? 'Edit Listing' : 'List Your Property'}
                </Text>
                <Text style={styles.headerSubtitle}>
                    {isEditing ? 'Update your property details' : 'Fill in the details to create your listing'}
                </Text>
            </LinearGradient>

            <View style={styles.content}>
                {/* Property Images */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Property Images *</Text>
                    <Text style={styles.sectionDescription}>Upload up to 10 high-quality images</Text>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesContainer}>
                        {selectedImages.map((image, index) => (
                            <View key={index} style={styles.imageItem}>
                                <Image source={{ uri: image }} style={styles.propertyImage} />
                                <TouchableOpacity style={styles.removeImageButton} onPress={() => removeImage(index)}>
                                    <X size={wp(4)} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity style={styles.addImageButton} onPress={addImage}>
                            <Camera size={wp(6)} color={colors.textMuted} />
                            <Text style={styles.addImageText}>Add Photo</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>

                {/* Property Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Property Details</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Property Title *</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="e.g. Modern 2BR Apartment in Downtown"
                            placeholderTextColor={colors.textFaint}
                            value={propertyData.title}
                            onChangeText={(text) => setPropertyData({ ...propertyData, title: text })}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Description</Text>
                        <TextInput
                            style={[styles.textInput, styles.textArea]}
                            placeholder="Describe your property..."
                            placeholderTextColor={colors.textFaint}
                            multiline
                            numberOfLines={4}
                            value={propertyData.description}
                            onChangeText={(text) => setPropertyData({ ...propertyData, description: text })}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Location *</Text>
                        <View style={styles.inputWithIcon}>
                            <MapPin size={wp(5)} color={colors.textMuted} />
                            <TextInput
                                style={styles.textInputWithIcon}
                                placeholder="Enter property address"
                                placeholderTextColor={colors.textFaint}
                                value={propertyData.location}
                                onChangeText={(text) => setPropertyData({ ...propertyData, location: text })}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Monthly Rent *</Text>
                        <View style={styles.inputWithIcon}>
                            <TouchableOpacity
                                style={styles.currencySelector}
                                onPress={() => setShowCurrencyDropdown(prev => !prev)}
                            >
                                <Text style={styles.currencySymbol}>{selectedCurrency.symbol}</Text>
                                <ChevronDown size={wp(3.5)} color={colors.textMuted} />
                            </TouchableOpacity>
                            <TextInput
                                style={styles.textInputWithIcon}
                                placeholder="1200"
                                placeholderTextColor={colors.textFaint}
                                keyboardType="numeric"
                                value={propertyData.price}
                                onChangeText={(text) => setPropertyData({ ...propertyData, price: text })}
                            />
                        </View>
                        {showCurrencyDropdown && (
                            <View style={styles.currencyDropdown}>
                                {currencies.map((c) => (
                                    <TouchableOpacity
                                        key={c.code}
                                        style={[
                                            styles.currencyOption,
                                            selectedCurrency.code === c.code && styles.currencyOptionActive,
                                        ]}
                                        onPress={() => {
                                            setSelectedCurrency(c);
                                            setShowCurrencyDropdown(false);
                                        }}
                                    >
                                        <Text style={[
                                            styles.currencyOptionSymbol,
                                            selectedCurrency.code === c.code && styles.currencyOptionTextActive,
                                        ]}>
                                            {c.symbol}
                                        </Text>
                                        <Text style={[
                                            styles.currencyOptionLabel,
                                            selectedCurrency.code === c.code && styles.currencyOptionTextActive,
                                        ]}>
                                            {c.label} ({c.code})
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                {/* Property Type */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Property Type *</Text>
                    <View style={styles.chipContainer}>
                        {propertyTypes.map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.chip, propertyType === type && styles.activeChip]}
                                onPress={() => setPropertyType(type)}
                            >
                                <Text style={[styles.chipText, propertyType === type && styles.activeChipText]}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Property Features */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Property Features</Text>
                    <View style={styles.featuresGrid}>
                        {featureInputs.map(({ icon: Icon, placeholder, key, keyboardType }) => (
                            <View key={key} style={styles.featureInput}>
                                <Icon size={wp(5)} color={colors.textMuted} />
                                <TextInput
                                    style={styles.featureInputText}
                                    placeholder={placeholder}
                                    placeholderTextColor={colors.textFaint}
                                    keyboardType={keyboardType}
                                    value={propertyData[key as keyof typeof propertyData]}
                                    onChangeText={(text) => setPropertyData({ ...propertyData, [key]: text })}
                                />
                            </View>
                        ))}
                    </View>
                </View>

                {/* Amenities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Amenities</Text>
                    <Text style={styles.sectionDescription}>Select all applicable amenities</Text>

                    <View style={styles.chipContainer}>
                        {availableAmenities.map((amenity) => (
                            <TouchableOpacity
                                key={amenity}
                                style={[styles.chip, amenities.includes(amenity) && styles.activeChip]}
                                onPress={() => toggleAmenity(amenity)}
                            >
                                <Text style={[styles.chipText, amenities.includes(amenity) && styles.activeChipText]}>
                                    {amenity}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Submit Button */}
                <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                    <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.submitButtonGradient}>
                        <Upload size={wp(5)} color="#fff" />
                        <Text style={styles.submitButtonText}>
                            {isEditing ? 'Save Changes' : 'Publish Listing'}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </ScrollView>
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
            paddingBottom: hp(4),
            paddingHorizontal: wp(5),
        },
        backButton: {
            alignSelf: 'flex-start',
            marginBottom: hp(1.5),
        },
        backButtonText: {
            fontSize: wp(4),
            color: 'rgba(255,255,255,0.9)',
            fontWeight: '500',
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
        },
        content: {
            paddingHorizontal: wp(5),
            paddingBottom: hp(5),
        },
        section: {
            marginBottom: hp(4),
            paddingTop: hp(1),
        },
        sectionTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        sectionDescription: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginBottom: hp(2),
        },
        imagesContainer: {
            flexDirection: 'row',
        },
        imageItem: {
            position: 'relative',
            marginRight: wp(3),
        },
        propertyImage: {
            width: wp(25),
            height: wp(25),
            borderRadius: wp(3),
            resizeMode: 'cover',
        },
        removeImageButton: {
            position: 'absolute',
            top: -wp(1.5),
            right: -wp(1.5),
            width: wp(6),
            height: wp(6),
            borderRadius: wp(3),
            backgroundColor: '#ef4444',
            justifyContent: 'center',
            alignItems: 'center',
        },
        addImageButton: {
            width: wp(25),
            height: wp(25),
            borderRadius: wp(3),
            borderWidth: 2,
            borderColor: c.borderMid,
            borderStyle: 'dashed',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: c.surfaceAlt,
        },
        addImageText: {
            fontSize: wp(3),
            color: c.textMuted,
            marginTop: hp(0.5),
        },
        inputGroup: {
            marginBottom: hp(2.5),
        },
        inputLabel: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(1),
        },
        textInput: {
            backgroundColor: c.surface,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            fontSize: wp(4),
            borderWidth: 1,
            borderColor: c.borderMid,
            color: c.textSub,
        },
        textArea: {
            height: hp(12),
            textAlignVertical: 'top',
        },
        inputWithIcon: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
            gap: wp(3),
        },
        textInputWithIcon: {
            flex: 1,
            fontSize: wp(4),
            color: c.textSub,
        },
        chipContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(2),
        },
        chip: {
            paddingHorizontal: wp(4),
            paddingVertical: hp(1),
            borderRadius: wp(5),
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        activeChip: {
            backgroundColor: '#3B82F6',
            borderColor: '#3B82F6',
        },
        chipText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        activeChipText: {
            color: '#fff',
        },
        featuresGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(3),
        },
        featureInput: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
            gap: wp(3),
            flex: 1,
            minWidth: wp(42),
        },
        featureInputText: {
            flex: 1,
            fontSize: wp(4),
            color: c.textSub,
        },
        currencySelector: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            paddingRight: wp(3),
            borderRightWidth: 1,
            borderRightColor: c.borderMid,
        },
        currencySymbol: {
            fontSize: wp(4),
            fontWeight: '700',
            color: c.textSub,
        },
        currencyDropdown: {
            marginTop: hp(0.5),
            backgroundColor: c.surface,
            borderRadius: wp(2),
            borderWidth: 1,
            borderColor: c.borderMid,
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 4,
        },
        currencyOption: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            gap: wp(3),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        currencyOptionActive: {
            backgroundColor: '#EFF6FF',
        },
        currencyOptionSymbol: {
            fontSize: wp(4),
            fontWeight: '700',
            color: c.textSub,
            width: wp(7),
        },
        currencyOptionLabel: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        currencyOptionTextActive: {
            color: '#3B82F6',
            fontWeight: '600',
        },
        submitButton: {
            marginTop: hp(3),
        },
        submitButtonGradient: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: hp(2),
            borderRadius: wp(3),
            gap: wp(2),
        },
        submitButtonText: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#fff',
        },
    });
}
