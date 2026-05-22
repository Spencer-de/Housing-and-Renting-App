// app/components/OwnerInfo.tsx

import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    Linking,
    Platform,
} from 'react-native';
import {
    Star,
    Phone,
    MessageCircle,
} from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface Owner {
    name: string;
    rating: number;
    image: string;
    responseTime: string;
    phoneNumber?: string;
    whatsappNumber?: string;
}

interface OwnerInfoProps {
    owner: Owner;
    onPhonePress?: () => void;
    onMessagePress?: () => void;
}

export default function OwnerInfo({ owner, onPhonePress, onMessagePress }: OwnerInfoProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const makePhoneCall = async (phoneNumber: string) => {
        try {
            const phoneUrl = Platform.select({
                ios: `telprompt:${phoneNumber}`,
                android: `tel:${phoneNumber}`,
                default: `tel:${phoneNumber}`,
            });

            const supported = await Linking.canOpenURL(phoneUrl);
            if (supported) {
                await Linking.openURL(phoneUrl);
            } else {
                Alert.alert('Error', 'Unable to make phone calls on this device');
            }
        } catch (error) {
            console.error('Error making phone call:', error);
            Alert.alert('Error', 'Failed to initiate phone call');
        }
    };

    const handlePhonePress = () => {
        if (owner.phoneNumber) {
            Alert.alert(
                'Call Property Owner',
                `Would you like to call ${owner.name}?`,
                [
                    {
                        text: 'Cancel',
                        style: 'cancel',
                    },
                    {
                        text: 'Call',
                        onPress: () => makePhoneCall(owner.phoneNumber!),
                    },
                ],
                { cancelable: true }
            );
        } else if (onPhonePress) {
            onPhonePress();
        } else {
            Alert.alert('Not Available', 'Phone number is not available for this owner');
        }
    };

    const handleWhatsAppPress = () => {
        if (owner.whatsappNumber) {
            const phoneNumber = owner.whatsappNumber.replace(/\D/g, '');
            const introMessage = `Hello ${owner.name}, I'm interested in your property.`;
            const encodedMessage = encodeURIComponent(introMessage);
            const url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

            Linking.openURL(url).catch(err => {
                console.error('Failed to open WhatsApp:', err);

                Alert.alert(
                    'WhatsApp Not Installed',
                    'WhatsApp is not installed on this device. Would you like to send a message instead?',
                    [
                        {
                            text: 'Cancel',
                            style: 'cancel',
                        },
                        {
                            text: 'Send SMS',
                            onPress: () => makePhoneCall(owner.whatsappNumber!),
                        },
                    ]
                );
            });
        } else if (onMessagePress) {
            onMessagePress();
        } else {
            Alert.alert(
                'Contact Owner',
                'How would you like to contact the owner?',
                [
                    {
                        text: 'Cancel',
                        style: 'cancel',
                    },
                    {
                        text: 'WhatsApp',
                        onPress: () => {
                            const defaultNumber = '233550303575';
                            const url = `https://wa.me/${defaultNumber}`;
                            Linking.openURL(url).catch(() => {
                                Alert.alert('Error', 'WhatsApp is not installed');
                            });
                        },
                    },
                    {
                        text: 'Call',
                        onPress: () => handlePhonePress(),
                    },
                ]
            );
        }
    };

    const handleMessagePress = () => {
        if (onMessagePress) {
            onMessagePress();
        } else {
            handleWhatsAppPress();
        }
    };

    return (
        <View style={styles.ownerSection}>
            <Text style={styles.sectionTitle}>Property Owner</Text>
            <View style={styles.ownerCard}>
                <Image source={{ uri: owner.image }} style={styles.ownerImage} />
                <View style={styles.ownerInfo}>
                    <Text style={styles.ownerName}>{owner.name}</Text>
                    <View style={styles.ownerRating}>
                        <Star size={wp(3.5)} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.ownerRatingText}>{owner.rating} rating</Text>
                    </View>
                    <Text style={styles.responseTime}>Responds {owner.responseTime}</Text>
                </View>
                <View style={styles.contactButtons}>
                    <TouchableOpacity
                        style={styles.contactButton}
                        onPress={handlePhonePress}
                    >
                        <Phone size={wp(4.5)} color="#14B8A6" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.contactButton}
                        onPress={handleWhatsAppPress}
                    >
                        <MessageCircle size={wp(4.5)} color="#14B8A6" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        ownerSection: {
            backgroundColor: c.surface,
            marginTop: hp(1.5),
            marginHorizontal: wp(5),
            borderRadius: wp(4),
            padding: wp(5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 2,
            marginBottom: hp(15),
        },
        sectionTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1.5),
        },
        ownerCard: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        ownerImage: {
            width: wp(15),
            height: wp(15),
            borderRadius: wp(7.5),
            marginRight: wp(4),
        },
        ownerInfo: {
            flex: 1,
        },
        ownerName: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        ownerRating: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            marginBottom: hp(0.5),
        },
        ownerRatingText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        responseTime: {
            fontSize: wp(3),
            color: c.textFaint,
        },
        contactButtons: {
            flexDirection: 'row',
            gap: wp(2),
        },
        contactButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: '#f0fdfa',
            justifyContent: 'center',
            alignItems: 'center',
        },
    });
}
