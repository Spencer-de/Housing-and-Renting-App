import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ScrollText, Mail, MapPin, CheckCircle } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const sections = [
    {
        title: 'Acceptance of Terms',
        body: 'By accessing or using MeoTechRent, you agree to be bound by these Terms of Service and all applicable laws. If you do not agree with any of these terms, you are prohibited from using this platform.',
    },
    {
        title: 'Description of Service',
        body: 'MeoTechRent is a property rental marketplace connecting owners with prospective tenants. We provide tools for listing properties, searching rentals, scheduling visits, and facilitating rental agreements. We do not own or manage any listed properties.',
    },
    {
        title: 'User Accounts',
        body: 'You must create an account to access most features. You are responsible for maintaining the confidentiality of your credentials and for all activity under your account. Notify us immediately of any unauthorized use.',
    },
    {
        title: 'Property Listings',
        body: 'Owners are solely responsible for the accuracy of listing information. Listings must represent real properties and must not be misleading or fraudulent. MeoTechRent may remove any listing that violates our policies without prior notice.',
    },
    {
        title: 'User Responsibilities',
        body: 'You agree to use our platform only for lawful purposes. You must not post false, inaccurate, misleading, defamatory, or offensive content. You are responsible for all content you submit.',
    },
    {
        title: 'Prohibited Activities',
        body: 'You may not: scrape or data-mine our platform; circumvent security measures; use automated tools; post spam; impersonate other users or MeoTechRent staff; or engage in any fraudulent activity.',
    },
    {
        title: 'Payments and Fees',
        body: 'MeoTechRent may charge service fees on certain transactions. All fees are clearly disclosed before completing a transaction. We are not responsible for payment disputes between renters and property owners.',
    },
    {
        title: 'Intellectual Property',
        body: "The MeoTechRent platform — including its content, features, and functionality — is owned by MeoTechRent Ltd. and protected by international copyright and trademark law. You may not reproduce or distribute any part without our written permission.",
    },
    {
        title: 'Limitation of Liability',
        body: 'MeoTechRent shall not be liable for any indirect, incidental, special, or consequential damages. Our total liability for any claim shall not exceed the amount you paid to MeoTechRent in the six months preceding the claim.',
    },
    {
        title: 'Dispute Resolution',
        body: 'Disputes shall first be resolved through good-faith negotiation. If unresolved, they will be submitted to binding arbitration under the laws of Ghana. You waive the right to participate in class-action lawsuits.',
    },
    {
        title: 'Termination',
        body: 'We may terminate or suspend your account at our sole discretion, without notice, for conduct we believe violates these Terms or is harmful to other users, third parties, or MeoTechRent.',
    },
    {
        title: 'Governing Law',
        body: 'These Terms are governed by the laws of Ghana. Any legal action must be brought in the courts of Accra, Ghana.',
    },
    {
        title: 'Changes to Terms',
        body: 'We may modify these Terms at any time. We will notify you of significant changes by updating the "Last Updated" date or sending an in-app notification. Continued use constitutes acceptance.',
    },
    {
        title: 'Contact Us',
        body: 'Questions about these Terms? Reach us at legal@meotechrent.com or write to MeoTechRent Ltd., 14 Innovation Drive, Accra, Ghana.',
        isContact: true,
    },
];

export default function TermsOfServiceScreen() {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            {/* Hero Banner */}
            <LinearGradient colors={['#1d4ed8', '#3B82F6', '#60a5fa']} style={styles.hero}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <ArrowLeft size={wp('6%')} color="#fff" />
                </TouchableOpacity>

                <View style={styles.heroBody}>
                    <View style={styles.heroIconRing}>
                        <ScrollText size={wp('10%')} color="#3B82F6" />
                    </View>
                    <Text style={styles.heroTitle}>Terms of Service</Text>
                    <View style={styles.updatedChip}>
                        <Text style={styles.updatedChipText}>Last updated: January 1, 2025</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Intro Card */}
            <View style={styles.introCard}>
                <View style={styles.introAccent} />
                <Text style={styles.introText}>
                    Please read these Terms carefully before using MeoTechRent. They govern your
                    access to and use of all our services and features.
                </Text>
            </View>

            {/* Sections */}
            <View style={styles.content}>
                {sections.map((section, index) => (
                    <View key={index} style={styles.sectionCard}>
                        <View style={styles.sectionLeft}>
                            <View style={styles.numberBadge}>
                                <Text style={styles.numberText}>{index + 1}</Text>
                            </View>
                            {index < sections.length - 1 && <View style={styles.connector} />}
                        </View>
                        <View style={styles.sectionRight}>
                            <Text style={styles.sectionTitle}>{section.title}</Text>
                            <Text style={styles.sectionBody}>{section.body}</Text>
                            {section.isContact && (
                                <View style={styles.contactRow}>
                                    <View style={styles.contactItem}>
                                        <Mail size={wp('4%')} color="#3B82F6" />
                                        <Text style={styles.contactText}>legal@meotechrent.com</Text>
                                    </View>
                                    <View style={styles.contactItem}>
                                        <MapPin size={wp('4%')} color="#3B82F6" />
                                        <Text style={styles.contactText}>14 Innovation Drive, Accra, Ghana</Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>
                ))}
            </View>

            {/* Acknowledgement Footer */}
            <View style={styles.footer}>
                <CheckCircle size={wp('6%')} color="#3B82F6" />
                <Text style={styles.footerTitle}>Agreement</Text>
                <Text style={styles.footerText}>
                    By using MeoTechRent, you acknowledge that you have read, understood,
                    and agree to be bound by these Terms of Service.
                </Text>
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

        // Hero
        hero: {
            paddingTop: hp('7%'),
            paddingBottom: hp('5%'),
            paddingHorizontal: wp('5%'),
        },
        backButton: {
            width: wp('10%'),
            height: wp('10%'),
            borderRadius: wp('5%'),
            backgroundColor: 'rgba(255,255,255,0.2)',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp('2%'),
        },
        heroBody: {
            alignItems: 'center',
        },
        heroIconRing: {
            width: wp('20%'),
            height: wp('20%'),
            borderRadius: wp('10%'),
            backgroundColor: '#fff',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp('2%'),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 10,
            elevation: 6,
        },
        heroTitle: {
            fontSize: wp('6.5%'),
            fontWeight: '800',
            color: '#fff',
            letterSpacing: 0.5,
            marginBottom: hp('1.5%'),
        },
        updatedChip: {
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: wp('5%'),
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('0.6%'),
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.35)',
        },
        updatedChipText: {
            fontSize: wp('3.2%'),
            color: 'rgba(255,255,255,0.95)',
            fontWeight: '500',
        },

        // Intro
        introCard: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            marginHorizontal: wp('5%'),
            marginTop: -hp('2%'),
            borderRadius: wp('4%'),
            padding: wp('4.5%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 4,
            marginBottom: hp('3%'),
            gap: wp('3%'),
        },
        introAccent: {
            width: wp('1%'),
            borderRadius: wp('1%'),
            backgroundColor: '#3B82F6',
            alignSelf: 'stretch',
        },
        introText: {
            flex: 1,
            fontSize: wp('3.8%'),
            color: c.textMuted,
            lineHeight: wp('6%'),
        },

        // Timeline sections
        content: {
            paddingHorizontal: wp('5%'),
            paddingBottom: hp('2%'),
        },
        sectionCard: {
            flexDirection: 'row',
            marginBottom: hp('0.5%'),
        },
        sectionLeft: {
            alignItems: 'center',
            width: wp('10%'),
            marginRight: wp('3%'),
        },
        numberBadge: {
            width: wp('8%'),
            height: wp('8%'),
            borderRadius: wp('4%'),
            backgroundColor: '#3B82F6',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#3B82F6',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 3,
        },
        numberText: {
            fontSize: wp('3.5%'),
            fontWeight: '800',
            color: '#fff',
        },
        connector: {
            width: 2,
            flex: 1,
            backgroundColor: c.borderMid,
            marginTop: hp('0.8%'),
            marginBottom: hp('0.8%'),
        },
        sectionRight: {
            flex: 1,
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            padding: wp('4%'),
            marginBottom: hp('1.5%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
            borderLeftWidth: 3,
            borderLeftColor: '#3B82F6',
        },
        sectionTitle: {
            fontSize: wp('4%'),
            fontWeight: '700',
            color: c.textSub,
            marginBottom: hp('0.8%'),
        },
        sectionBody: {
            fontSize: wp('3.6%'),
            color: c.textMuted,
            lineHeight: wp('5.8%'),
        },
        contactRow: {
            marginTop: hp('1.5%'),
            gap: hp('0.8%'),
        },
        contactItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('2%'),
        },
        contactText: {
            fontSize: wp('3.5%'),
            color: '#3B82F6',
            fontWeight: '500',
            flex: 1,
        },

        // Footer
        footer: {
            alignItems: 'center',
            backgroundColor: c.surface,
            marginHorizontal: wp('5%'),
            marginBottom: hp('5%'),
            borderRadius: wp('4%'),
            padding: wp('5%'),
            gap: hp('1%'),
            borderWidth: 1,
            borderColor: c.borderMid,
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
        },
        footerTitle: {
            fontSize: wp('4.5%'),
            fontWeight: '700',
            color: c.textSub,
        },
        footerText: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
            lineHeight: wp('5.5%'),
            textAlign: 'center',
        },
    });
}
