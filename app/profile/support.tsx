import { Fontisto, Ionicons } from '@expo/vector-icons';
import * as MailComposer from 'expo-mail-composer';
import { router } from 'expo-router';
import { ChevronDown, ExternalLink, Circle as HelpCircle, Phone } from 'lucide-react-native';
import React, { useState, useMemo } from 'react';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface FAQItem {
    id: string;
    question: string;
    answer: string;
    isExpanded?: boolean;
    category: string;
}

const faqCategories = [
    { id: 'property', name: 'Property Listings', icon: '🏠' },
    { id: 'booking', name: 'Bookings & Payments', icon: '💳' },
    { id: 'account', name: 'Account & Profile', icon: '👤' },
    { id: 'general', name: 'General Support', icon: '☎️' },
];

const faqs: FAQItem[] = [
    {
        id: '1',
        question: 'How do I list my property for rent?',
        answer: 'To list your property:\n• Go to your profile and tap "My Listings"\n• Select "Add New Listing"\n• Fill in property details, upload photos\n• Set your rental price and availability\n• Submit for approval\n• Your listing will be live within 24 hours after review',
        category: 'property'
    },
    {
        id: '2',
        question: 'What payment methods are accepted for bookings?',
        answer: 'We accept multiple payment options:\n• Credit and Debit Cards (Visa, Mastercard)\n• Mobile Money (MTN, Vodafone, AirtelTigo)\n• Bank transfers for long-term rentals\n• PayPal for international users\n\nYou can manage your payment methods in the "Payment Methods" section of your profile.',
        category: 'booking'
    },
    {
        id: '3',
        question: 'How do I contact property owners directly?',
        answer: 'You can contact property owners through:\n• In-app messaging system\n• WhatsApp (if provided by owner)\n• Phone call (verified numbers only)\n• Email through our secure system\n\nAll communications are monitored for safety and security.',
        category: 'property'
    },
    {
        id: '4',
        question: 'What is your cancellation and refund policy?',
        answer: 'Our cancellation policy varies by booking type:\n• Same-day cancellations: Full refund if cancelled 2+ hours before\n• Short-term rentals: 24-hour notice required\n• Long-term rentals: 7-day notice required\n• Processing time: 3-5 business days\n\nTo cancel: Go to "My Bookings" → Select booking → "Cancel Booking"',
        category: 'booking'
    },
    {
        id: '5',
        question: 'How do I update my profile information?',
        answer: 'Updating your profile is simple:\n• Go to "Profile" tab\n• Tap "Edit Profile"\n• Update personal information\n• Upload profile photo and ID verification\n• Add emergency contacts\n• Save changes\n\nVerified profiles get priority in search results.',
        category: 'account'
    },
    {
        id: '6',
        question: 'Is my personal and payment information secure?',
        answer: 'Yes, your security is our top priority:\n• All data encrypted with 256-bit SSL\n• PCI DSS compliant payment processing\n• Two-factor authentication available\n• Regular security audits conducted\n• Personal information never shared without consent\n• Secure document storage for verification',
        category: 'account'
    },
    {
        id: '7',
        question: 'How do I report a problem with a property or booking?',
        answer: 'To report issues:\n• Use the "Report Issue" button in your booking\n• Contact support immediately via live chat\n• Document the issue with photos if applicable\n• Our team will investigate within 4 hours\n• Resolution typically within 24 hours\n• Refunds processed if issue confirmed',
        category: 'booking'
    },
    {
        id: '8',
        question: 'Do you offer customer loyalty benefits?',
        answer: 'Yes! Our loyalty program includes:\n• Points for every booking (1 point = ₵1)\n• Birthday and referral bonuses\n• Exclusive member discounts\n• Priority customer support\n• Early access to new properties\n• Tier-based benefits (Bronze, Silver, Gold, Platinum)',
        category: 'general'
    },
    {
        id: '9',
        question: 'What should I do if I forgot my password?',
        answer: 'To reset your password:\n• Tap "Forgot Password" on login screen\n• Enter your registered email or phone number\n• Check for verification code (SMS/Email)\n• Enter code and create new strong password\n• Use at least 8 characters with mixed case and numbers\n\nIf you don\'t receive the code, check spam folder or contact support.',
        category: 'account'
    },
    {
        id: '10',
        question: 'How can I get help with urgent issues?',
        answer: 'For urgent assistance:\n• Live Chat: Available 24/7 in the app\n• WhatsApp: +233 597786262\n• Emergency Hotline: +233 553753450\n• Email: support@meorenting.com\n• In-app emergency button for safety issues\n\nUrgent issues typically resolved within 1-2 hours.',
        category: 'general'
    }
];

const supportNumbers = [
    { label: 'MeoRenting Support', number: '+233 (597786262)' },
    { label: 'Customer Experience', number: '+233 (553753450)' },
    { label: 'Emergency Line', number: '+233 (540879836)' },
];

const supportPlatforms = [
    {
        id: 'call',
        title: 'Call Support',
        icon: 'phone',
        iconComponent: Phone,
        availability: 'Monday - Friday: 8:00 AM - 10:00 PM\nSaturday: 9:00 AM - 8:00 PM\nSunday: 10:00 AM - 6:00 PM',
        description: 'Speak directly with our support team'
    },
    {
        id: 'livechat',
        title: 'Live Chat',
        icon: 'comments',
        iconComponent: Fontisto,
        availability: '24/7 Available\nInstant responses during business hours\nExtended wait times on holidays',
        description: 'Get instant help through our chat system'
    },
    {
        id: 'whatsapp',
        title: 'WhatsApp Support',
        icon: 'whatsapp',
        iconComponent: Fontisto,
        availability: 'Monday - Friday: 8:00 AM - 10:00 PM\nSaturday: 9:00 AM - 8:00 PM\nSunday: 10:00 AM - 6:00 PM',
        description: 'Message us on WhatsApp for quick assistance'
    }
];

export default function SupportScreen() {
    const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [message, setMessage] = useState('');
    const [supportCenterDropdownVisible, setSupportCenterDropdownVisible] = useState(false);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const toggleFAQ = (id: string) => {
        setExpandedFAQ(expandedFAQ === id ? null : id);
    };

    const toggleSupportCenterDropdown = () => {
        setSupportCenterDropdownVisible(!supportCenterDropdownVisible);
    };

    const filteredFAQs = selectedCategory === 'all'
        ? faqs
        : faqs.filter(faq => faq.category === selectedCategory);

    const handleCallUs = () => {
        Alert.alert(
            'Call MeoRenting Support',
            'Choose a number to call:',
            [
                ...supportNumbers.map((item) => ({
                    text: `${item.label}: ${item.number}`,
                    onPress: () => makePhoneCall(item.number),
                })),
                {
                    text: 'Cancel',
                    style: 'cancel',
                }
            ],
            { cancelable: true }
        );
    };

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

    const handleLiveChat = () => {
        try {
            router.push('/chat/livechat' as any);
        } catch (error) {
            console.error('Failed to open live chat:', error);
            Alert.alert('Coming Soon', 'Live chat feature will be available soon!');
        }
    };

    const handleBackPress = () => {
        router.back();
    };

    const handleEmail = async () => {
        if (!message.trim()) {
            Alert.alert('Message Required', 'Please enter your message before sending.');
            return;
        }

        try {
            const isAvailable = await MailComposer.isAvailableAsync();
            if (isAvailable) {
                await MailComposer.composeAsync({
                    recipients: ['support@meorenting.com'],
                    subject: 'Support Request from MeoRenting App',
                    body: message,
                });
            } else {
                Alert.alert('Email Not Available', 'Email client is not available on this device.');
            }
        } catch (error) {
            console.error('Failed to open email client:', error);
            Alert.alert('Error', 'Failed to open email client');
        }
    };

    const handleWhatsAppChat = () => {
        const phoneNumber = '+233550303575';
        const introMessage = message.trim() || "Hello! I need assistance with MeoRenting services. Can you help me?";
        const encodedMessage = encodeURIComponent(introMessage);
        const url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        Linking.openURL(url).catch(err => {
            console.error('Failed to open WhatsApp:', err);
            Alert.alert('Error', 'WhatsApp is not installed on this device');
        });
    };

    const handleSupportPlatformSelection = (platformId: string) => {
        setSupportCenterDropdownVisible(false);

        switch (platformId) {
            case 'call':
                handleCallUs();
                break;
            case 'livechat':
                handleLiveChat();
                break;
            case 'whatsapp':
                handleWhatsAppChat();
                break;
            default:
                break;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={wp(6)} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.title}>Help & Support</Text>
                <View style={{ width: wp(6) }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Quick Actions Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.quickActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleCallUs}>
                            <View style={styles.actionIconContainer}>
                                <Phone size={wp(6)} color="#fff" />
                            </View>
                            <Text style={styles.actionText}>Call Us</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton} onPress={handleLiveChat}>
                            <View style={styles.actionIconContainer}>
                                <Fontisto name="comments" size={wp(6)} color="#fff" />
                            </View>
                            <Text style={styles.actionText}>Live Chat</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton} onPress={handleWhatsAppChat}>
                            <View style={styles.actionIconContainer}>
                                <Fontisto name="whatsapp" size={wp(6)} color="#fff" />
                            </View>
                            <Text style={styles.actionText}>WhatsApp</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Contact Form Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Contact MeoRenting Support</Text>
                    <View style={styles.contactForm}>
                        <Text style={styles.inputLabel}>Your Message</Text>
                        <TextInput
                            style={styles.messageInput}
                            multiline
                            numberOfLines={4}
                            value={message}
                            onChangeText={setMessage}
                            placeholder="Describe your issue or question in detail..."
                            placeholderTextColor={colors.textFaint}
                            textAlignVertical="top"
                        />
                        <TouchableOpacity style={styles.submitButton} onPress={handleEmail}>
                            <Text style={styles.submitButtonText}>Send via Email</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Support Hours Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Support Hours</Text>
                    <View style={styles.supportHours}>
                        <View style={styles.hoursRow}>
                            <Text style={styles.hoursDay}>Monday - Friday</Text>
                            <Text style={styles.hoursTime}>8:00 AM - 10:00 PM</Text>
                        </View>
                        <View style={styles.hoursRow}>
                            <Text style={styles.hoursDay}>Saturday</Text>
                            <Text style={styles.hoursTime}>9:00 AM - 8:00 PM</Text>
                        </View>
                        <View style={styles.hoursRow}>
                            <Text style={styles.hoursDay}>Sunday</Text>
                            <Text style={styles.hoursTime}>10:00 AM - 6:00 PM</Text>
                        </View>
                    </View>
                </View>

                {/* FAQ Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

                    {/* Category Filter */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.categoryFilter}
                        contentContainerStyle={styles.categoryFilterContent}
                    >
                        <TouchableOpacity
                            style={[
                                styles.categoryButton,
                                selectedCategory === 'all' && styles.categoryButtonActive
                            ]}
                            onPress={() => setSelectedCategory('all')}
                        >
                            <Text style={[
                                styles.categoryButtonText,
                                selectedCategory === 'all' && styles.categoryButtonTextActive
                            ]}>
                                All ({faqs.length})
                            </Text>
                        </TouchableOpacity>
                        {faqCategories.map((category) => (
                            <TouchableOpacity
                                key={category.id}
                                style={[
                                    styles.categoryButton,
                                    selectedCategory === category.id && styles.categoryButtonActive
                                ]}
                                onPress={() => setSelectedCategory(category.id)}
                            >
                                <Text style={[
                                    styles.categoryButtonText,
                                    selectedCategory === category.id && styles.categoryButtonTextActive
                                ]}>
                                    {category.icon} {category.name} ({faqs.filter(f => f.category === category.id).length})
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* FAQ Items */}
                    {filteredFAQs.length === 0 ? (
                        <View style={styles.noFAQs}>
                            <Text style={styles.noFAQsText}>No FAQs found in this category</Text>
                        </View>
                    ) : (
                        filteredFAQs.map((faq) => (
                            <TouchableOpacity
                                key={faq.id}
                                style={[
                                    styles.faqItem,
                                    expandedFAQ === faq.id && styles.faqItemExpanded
                                ]}
                                onPress={() => toggleFAQ(faq.id)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.faqHeader}>
                                    <HelpCircle size={wp(5)} color="#14B8A6" />
                                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                                    <View style={styles.faqIcon}>
                                        <ChevronDown
                                            size={wp(5)}
                                            color="#14B8A6"
                                            style={{
                                                transform: [{ rotate: expandedFAQ === faq.id ? '180deg' : '0deg' }]
                                            }}
                                        />
                                    </View>
                                </View>
                                {expandedFAQ === faq.id && (
                                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                                )}
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                {/* Support Center Link with Dropdown */}
                <View style={styles.supportCenterContainer}>
                    <TouchableOpacity
                        style={styles.helpCenterLink}
                        onPress={toggleSupportCenterDropdown}
                    >
                        <Text style={styles.helpCenterText}>Visit MeoRenting Support Center</Text>
                        <ChevronDown
                            size={wp(5)}
                            color="#14B8A6"
                            style={{
                                transform: [{ rotate: supportCenterDropdownVisible ? '180deg' : '0deg' }]
                            }}
                        />
                    </TouchableOpacity>

                    {/* Support Platforms Dropdown */}
                    {supportCenterDropdownVisible && (
                        <View style={styles.supportPlatformsDropdown}>
                            {supportPlatforms.map((platform) => (
                                <TouchableOpacity
                                    key={platform.id}
                                    style={styles.supportPlatformItem}
                                    onPress={() => handleSupportPlatformSelection(platform.id)}
                                    activeOpacity={0.8}
                                >
                                    <View style={styles.platformIconContainer}>
                                        {platform.id === 'call' ? (
                                            <Phone size={wp(5)} color="#14B8A6" />
                                        ) : (
                                            <Fontisto name={platform.icon as any} size={wp(5)} color="#14B8A6" />
                                        )}
                                    </View>
                                    <View style={styles.platformInfo}>
                                        <Text style={styles.platformTitle}>{platform.title}</Text>
                                        <Text style={styles.platformDescription}>{platform.description}</Text>
                                        <Text style={styles.platformAvailability}>{platform.availability}</Text>
                                    </View>
                                    <ExternalLink size={wp(4)} color="#14B8A6" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                <View style={styles.appInfo}>
                    <Text style={styles.versionText}>MeoRenting App Version 1.0.0</Text>
                    <Text style={styles.supportText}>
                        Need more help? Our support team is here to assist you with any questions or concerns.
                    </Text>
                </View>
            </ScrollView>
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
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        backButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            alignItems: 'center',
            justifyContent: 'center',
        },
        title: {
            fontSize: wp(5),
            fontWeight: '600',
            color: c.textSub,
            fontFamily: 'Inter-SemiBold'
        },
        content: {
            flex: 1,
            paddingTop: hp(1),
        },
        section: {
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        sectionTitle: {
            fontSize: wp(4.5),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(2),
            fontFamily: 'Inter-SemiBold'
        },
        quickActions: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp(1),
        },
        actionButton: {
            width: '32%',
            alignItems: 'center',
            backgroundColor: '#14B8A6',
            paddingVertical: hp(2),
            borderRadius: wp(2.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        actionIconContainer: {
            marginBottom: hp(1),
        },
        actionText: {
            fontSize: wp(3.5),
            fontWeight: '500',
            color: '#fff',
            fontFamily: 'Inter-Medium'
        },
        contactForm: {
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(4),
        },
        inputLabel: {
            fontSize: wp(3.5),
            fontWeight: '400',
            color: '#14B8A6',
            marginBottom: hp(1),
            fontFamily: 'Inter-Regular'
        },
        messageInput: {
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.borderMid,
            borderRadius: wp(2),
            padding: wp(4),
            fontSize: wp(4),
            minHeight: hp(15),
            color: c.textSub,
            textAlignVertical: 'top',
        },
        submitButton: {
            backgroundColor: '#14B8A6',
            borderRadius: wp(6.25),
            padding: wp(4),
            alignItems: 'center',
            marginTop: hp(2),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        submitButtonText: {
            color: '#fff',
            fontSize: wp(4),
            fontWeight: '500',
            fontFamily: 'Inter-Medium'
        },
        supportHours: {
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(4),
        },
        hoursRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp(1.5),
        },
        hoursDay: {
            fontSize: wp(3.5),
            fontWeight: '400',
            color: '#14B8A6',
            fontFamily: 'Inter-Regular'
        },
        hoursTime: {
            fontSize: wp(3.5),
            color: c.textSub,
        },
        categoryFilter: {
            marginBottom: hp(2),
        },
        categoryFilterContent: {
            paddingRight: wp(5),
        },
        categoryButton: {
            backgroundColor: c.surfaceAlt,
            paddingHorizontal: wp(4),
            paddingVertical: hp(1),
            borderRadius: wp(5),
            marginRight: wp(3),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        categoryButtonActive: {
            backgroundColor: '#14B8A6',
            borderColor: '#14B8A6',
        },
        categoryButtonText: {
            fontSize: wp(3),
            fontWeight: '500',
            color: c.textMuted,
            fontFamily: 'Inter-Medium'
        },
        categoryButtonTextActive: {
            color: '#fff',
        },
        noFAQs: {
            padding: wp(8),
            alignItems: 'center',
        },
        noFAQsText: {
            fontSize: wp(4),
            color: c.textFaint,
            textAlign: 'center',
            fontWeight: '400',
            fontFamily: 'Inter-Regular'
        },
        faqItem: {
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(4),
            marginBottom: hp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        faqItemExpanded: {
            borderColor: '#14B8A6',
        },
        faqHeader: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        faqQuestion: {
            flex: 1,
            fontSize: wp(4),
            fontWeight: '400',
            color: '#14B8A6',
            marginLeft: wp(3),
            fontFamily: 'Inter-Regular'
        },
        faqIcon: {
            marginLeft: wp(2),
        },
        faqAnswer: {
            marginTop: hp(1.5),
            marginLeft: wp(8),
            fontSize: wp(3.5),
            color: c.textSub,
            lineHeight: hp(2.5),
        },
        supportCenterContainer: {
            paddingHorizontal: wp(5),
            paddingVertical: hp(2),
        },
        helpCenterLink: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: wp(4),
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        helpCenterText: {
            fontSize: wp(4),
            fontWeight: '400',
            color: '#14B8A6',
            fontFamily: 'Inter-Regular'
        },
        supportPlatformsDropdown: {
            marginTop: hp(1),
            backgroundColor: c.surface,
            borderRadius: wp(3),
            borderWidth: 1,
            borderColor: c.borderMid,
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        supportPlatformItem: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: wp(4),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        platformIconContainer: {
            width: wp(10),
            height: wp(10),
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(2),
            marginRight: wp(3),
        },
        platformInfo: {
            flex: 1,
            marginRight: wp(2),
        },
        platformTitle: {
            fontSize: wp(4),
            fontWeight: '500',
            color: '#14B8A6',
            marginBottom: hp(0.5),
            fontFamily: 'Inter-Medium'
        },
        platformDescription: {
            fontSize: wp(3.2),
            color: c.textMuted,
            marginBottom: hp(0.5),
            fontFamily: 'Inter-Regular'
        },
        platformAvailability: {
            fontSize: wp(3),
            color: c.textFaint,
            lineHeight: hp(1.8),
            fontFamily: 'Inter-Regular'
        },
        appInfo: {
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingVertical: hp(3),
        },
        versionText: {
            fontSize: wp(3.5),
            color: c.textFaint,
            marginBottom: hp(1),
        },
        supportText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp(5),
        },
    });
}
