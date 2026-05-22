// user.tsx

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
} from 'react-native';
import { ArrowLeft, Camera, Save, User, Mail, Phone, MapPin } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

export default function EditProfileScreen() {
    const [formData, setFormData] = useState({
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1 (555) 123-4567',
        location: 'New York, NY',
        bio: 'Passionate about finding the perfect home for everyone. Real estate enthusiast with 5+ years of experience.',
    });
    const [profileImage, setProfileImage] = useState(
        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200'
    );
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Please allow access to your photo library to change your profile picture.',
                [{ text: 'OK' }]
            );
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (!result.canceled && result.assets.length > 0) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const handleSave = () => {
        console.log('Saving profile:', formData);
        router.back();
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp('6%')} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                >
                    <Save size={wp('5%')} color="#14B8A6" />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                {/* Profile Image Section */}
                <View style={styles.profileImageSection}>
                    <View style={styles.profileImageContainer}>
                        <Image
                            source={{ uri: profileImage }}
                            style={styles.profileImage}
                        />
                        <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
                            <Camera size={wp('5%')} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.changePhotoText}>Tap to change photo</Text>
                </View>

                {/* Form Fields */}
                <View style={styles.formContainer}>
                    <View style={styles.formRow}>
                        <View style={styles.formField}>
                            <Text style={styles.label}>First Name</Text>
                            <View style={styles.inputContainer}>
                                <User size={wp('5%')} color={colors.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.firstName}
                                    onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                                    placeholder="First Name"
                                    placeholderTextColor={colors.textFaint}
                                />
                            </View>
                        </View>

                        <View style={styles.formField}>
                            <Text style={styles.label}>Last Name</Text>
                            <View style={styles.inputContainer}>
                                <User size={wp('5%')} color={colors.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.lastName}
                                    onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                                    placeholder="Last Name"
                                    placeholderTextColor={colors.textFaint}
                                />
                            </View>
                        </View>
                    </View>

                    <View style={styles.formField}>
                        <Text style={styles.label}>Email</Text>
                        <View style={styles.inputContainer}>
                            <Mail size={wp('5%')} color={colors.textMuted} />
                            <TextInput
                                style={styles.input}
                                value={formData.email}
                                onChangeText={(text) => setFormData({ ...formData, email: text })}
                                placeholder="Email"
                                placeholderTextColor={colors.textFaint}
                                keyboardType="email-address"
                            />
                        </View>
                    </View>

                    <View style={styles.formField}>
                        <Text style={styles.label}>Phone</Text>
                        <View style={styles.inputContainer}>
                            <Phone size={wp('5%')} color={colors.textMuted} />
                            <TextInput
                                style={styles.input}
                                value={formData.phone}
                                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                                placeholder="Phone"
                                placeholderTextColor={colors.textFaint}
                                keyboardType="phone-pad"
                            />
                        </View>
                    </View>

                    <View style={styles.formField}>
                        <Text style={styles.label}>Location</Text>
                        <View style={styles.inputContainer}>
                            <MapPin size={wp('5%')} color={colors.textMuted} />
                            <TextInput
                                style={styles.input}
                                value={formData.location}
                                onChangeText={(text) => setFormData({ ...formData, location: text })}
                                placeholder="Location"
                                placeholderTextColor={colors.textFaint}
                            />
                        </View>
                    </View>

                    <View style={styles.formField}>
                        <Text style={styles.label}>Bio</Text>
                        <TextInput
                            style={styles.textArea}
                            value={formData.bio}
                            onChangeText={(text) => setFormData({ ...formData, bio: text })}
                            placeholder="Tell us about yourself..."
                            placeholderTextColor={colors.textFaint}
                            multiline
                            numberOfLines={4}
                        />
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity style={styles.saveButtonLarge} onPress={handleSave}>
                    <Save size={wp('5%')} color="#fff" />
                    <Text style={styles.saveButtonText}>Save Changes</Text>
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
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: hp('7%'),
            paddingBottom: hp('2.5%'),
            paddingHorizontal: wp('5%'),
            backgroundColor: c.surface,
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
            color: c.textSub,
        },
        saveButton: {
            width: wp('10%'),
            height: wp('10%'),
            justifyContent: 'center',
            alignItems: 'center',
        },
        content: {
            padding: wp('5%'),
        },
        profileImageSection: {
            alignItems: 'center',
            marginBottom: hp('3.5%'),
        },
        profileImageContainer: {
            position: 'relative',
            marginBottom: hp('1.5%'),
        },
        profileImage: {
            width: wp('30%'),
            height: wp('30%'),
            borderRadius: wp('15%'),
            borderWidth: 4,
            borderColor: c.surface,
        },
        cameraButton: {
            position: 'absolute',
            bottom: wp('1%'),
            right: wp('1%'),
            width: wp('9%'),
            height: wp('9%'),
            borderRadius: wp('4.5%'),
            backgroundColor: '#14B8A6',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 3,
            borderColor: c.surface,
        },
        changePhotoText: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
        },
        formContainer: {
            gap: hp('2.5%'),
            marginBottom: hp('3.5%'),
        },
        formRow: {
            flexDirection: 'row',
            gap: wp('4%'),
        },
        formField: {
            flex: 1,
        },
        label: {
            fontSize: wp('4%'),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp('1%'),
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('1.5%'),
            gap: wp('3%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        input: {
            flex: 1,
            fontSize: wp('4%'),
            color: c.textSub,
        },
        textArea: {
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('1.5%'),
            fontSize: wp('4%'),
            color: c.textSub,
            textAlignVertical: 'top',
            minHeight: hp('12%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        saveButtonLarge: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#14B8A6',
            borderRadius: wp('3%'),
            paddingVertical: hp('2%'),
            gap: wp('2%'),
        },
        saveButtonText: {
            fontSize: wp('4%'),
            fontWeight: 'bold',
            color: '#fff',
        },
    });
}
