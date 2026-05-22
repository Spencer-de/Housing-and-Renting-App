import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Modal,
    TextInput,
    FlatList,
} from 'react-native';
import { ArrowLeft, Moon, Globe, Shield, Eye, Download, Trash2, FileText, Lock, Search, Check, X } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

// ─── language list ────────────────────────────────────────────────────────────
interface Language {
    code: string;
    name: string;
    nativeName: string;
    flag: string;
    region: string;
}

const LANGUAGES: Language[] = [
    { code: 'en-GH', name: 'English',    nativeName: 'English',    flag: '🇬🇭', region: 'Ghana' },
    { code: 'en-US', name: 'English',    nativeName: 'English',    flag: '🇺🇸', region: 'United States' },
    { code: 'en-GB', name: 'English',    nativeName: 'English',    flag: '🇬🇧', region: 'United Kingdom' },
    { code: 'tw',    name: 'Twi',        nativeName: 'Twi',        flag: '🇬🇭', region: 'Ghana' },
    { code: 'ha',    name: 'Hausa',      nativeName: 'Hausa',      flag: '🇳🇬', region: 'Nigeria' },
    { code: 'fr',    name: 'French',     nativeName: 'Français',   flag: '🇫🇷', region: 'France' },
    { code: 'ar',    name: 'Arabic',     nativeName: 'العربية',    flag: '🇸🇦', region: 'Saudi Arabia' },
    { code: 'es',    name: 'Spanish',    nativeName: 'Español',    flag: '🇪🇸', region: 'Spain' },
    { code: 'pt',    name: 'Portuguese', nativeName: 'Português',  flag: '🇵🇹', region: 'Portugal' },
    { code: 'zh',    name: 'Chinese',    nativeName: '中文',        flag: '🇨🇳', region: 'China' },
    { code: 'hi',    name: 'Hindi',      nativeName: 'हिन्दी',      flag: '🇮🇳', region: 'India' },
    { code: 'sw',    name: 'Swahili',    nativeName: 'Kiswahili',  flag: '🇰🇪', region: 'Kenya' },
];

export default function SettingsScreen() {
    const { isDark, toggleTheme, colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [settings, setSettings] = useState({
        autoDownload: true,
        analytics: false,
        crashReports: true,
    });

    const [selectedLanguage, setSelectedLanguage] = useState<Language>(
        LANGUAGES.find((l) => l.code === 'en-GH') ?? LANGUAGES[0]
    );
    const [showLanguageModal, setShowLanguageModal] = useState(false);
    const [langSearch, setLangSearch] = useState('');

    const filteredLanguages = useMemo(() => {
        const q = langSearch.trim().toLowerCase();
        if (!q) return LANGUAGES;
        return LANGUAGES.filter(
            (l) =>
                l.name.toLowerCase().includes(q) ||
                l.nativeName.toLowerCase().includes(q) ||
                l.region.toLowerCase().includes(q)
        );
    }, [langSearch]);

    const updateSetting = (key: string, value: boolean) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const settingSections = [
        {
            title: 'Appearance',
            items: [
                {
                    key: 'darkMode',
                    label: 'Dark Mode',
                    description: 'Switch between light and dark theme',
                    icon: Moon,
                    isThemeToggle: true,
                },
            ],
        },
        {
            title: 'Privacy & Security',
            items: [
                {
                    key: 'analytics',
                    label: 'Analytics',
                    description: 'Help improve the app by sharing usage data',
                    icon: Eye,
                    isThemeToggle: false,
                },
                {
                    key: 'crashReports',
                    label: 'Crash Reports',
                    description: 'Send crash reports to help fix issues',
                    icon: Shield,
                    isThemeToggle: false,
                },
            ],
        },
        {
            title: 'Data & Storage',
            items: [
                {
                    key: 'autoDownload',
                    label: 'Auto-download Images',
                    description: 'Automatically download property images',
                    icon: Download,
                    isThemeToggle: false,
                },
            ],
        },
    ];

    const actionItems = [
        {
            label: 'Language',
            description: `${selectedLanguage.flag}  ${selectedLanguage.name} (${selectedLanguage.region})`,
            icon: Globe,
            action: () => { setLangSearch(''); setShowLanguageModal(true); },
        },
        {
            label: 'Clear Cache',
            description: 'Free up storage space',
            icon: Trash2,
            action: () => console.log('Clear cache'),
        },
    ];

    const legalItems = [
        {
            label: 'Privacy Policy',
            description: 'How we handle your data',
            icon: Lock,
            action: () => router.push('/profile/privacy-policy'),
        },
        {
            label: 'Terms of Service',
            description: 'Rules for using MeoTechRent',
            icon: FileText,
            action: () => router.push('/profile/terms-of-service'),
        },
    ];

    const getSwitchValue = (key: string, isThemeToggle: boolean) => {
        if (isThemeToggle) return isDark;
        return settings[key as keyof typeof settings];
    };

    const handleSwitchChange = (key: string, isThemeToggle: boolean, value: boolean) => {
        if (isThemeToggle) {
            toggleTheme();
        } else {
            updateSetting(key, value);
        }
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <ArrowLeft size={wp('6%')} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>
                {settingSections.map((section, sectionIndex) => (
                    <View key={sectionIndex} style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>{section.title}</Text>

                        {section.items.map((item) => (
                            <View key={item.key} style={styles.settingItem}>
                                <View style={styles.itemLeft}>
                                    <View style={styles.iconContainer}>
                                        <item.icon size={wp('5%')} color="#14B8A6" />
                                    </View>
                                    <View style={styles.itemInfo}>
                                        <Text style={styles.itemLabel}>{item.label}</Text>
                                        <Text style={styles.itemDescription}>{item.description}</Text>
                                    </View>
                                </View>
                                <Switch
                                    value={getSwitchValue(item.key, item.isThemeToggle)}
                                    onValueChange={(value) => handleSwitchChange(item.key, item.isThemeToggle, value)}
                                    trackColor={{ false: colors.borderMid, true: '#14B8A6' }}
                                    thumbColor="#fff"
                                />
                            </View>
                        ))}
                    </View>
                ))}

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>General</Text>
                    {actionItems.map((item, index) => (
                        <TouchableOpacity key={index} style={styles.actionItem} onPress={item.action}>
                            <View style={styles.itemLeft}>
                                <View style={styles.iconContainer}>
                                    <item.icon size={wp('5%')} color="#14B8A6" />
                                </View>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemLabel}>{item.label}</Text>
                                    <Text style={styles.itemDescription}>{item.description}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Legal</Text>
                    {legalItems.map((item, index) => (
                        <TouchableOpacity key={index} style={styles.actionItem} onPress={item.action}>
                            <View style={styles.itemLeft}>
                                <View style={styles.iconContainer}>
                                    <item.icon size={wp('5%')} color="#14B8A6" />
                                </View>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemLabel}>{item.label}</Text>
                                    <Text style={styles.itemDescription}>{item.description}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.dangerZone}>
                    <Text style={styles.dangerTitle}>Danger Zone</Text>
                    <TouchableOpacity style={styles.dangerButton}>
                        <Trash2 size={wp('5%')} color="#ef4444" />
                        <Text style={styles.dangerButtonText}>Delete Account</Text>
                    </TouchableOpacity>
                    <Text style={styles.dangerDescription}>
                        This action cannot be undone. This will permanently delete your account and all associated data.
                    </Text>
                </View>
            </View>
            {/* ── Language picker modal ───────────────────────────────── */}
            <Modal
                visible={showLanguageModal}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowLanguageModal(false)}
            >
                <View style={styles.modalContainer}>
                    {/* Modal header */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Language</Text>
                        <TouchableOpacity
                            style={styles.modalCloseBtn}
                            onPress={() => setShowLanguageModal(false)}
                        >
                            <X size={wp('6%')} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>

                    {/* Search bar */}
                    <View style={styles.searchRow}>
                        <Search size={wp('4.5%')} color={colors.textMuted} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search language or country..."
                            placeholderTextColor={colors.textFaint}
                            value={langSearch}
                            onChangeText={setLangSearch}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                        {langSearch.length > 0 && (
                            <TouchableOpacity onPress={() => setLangSearch('')}>
                                <X size={wp('4%')} color={colors.textMuted} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Language list */}
                    <FlatList
                        data={filteredLanguages}
                        keyExtractor={(item) => item.code}
                        contentContainerStyle={styles.langList}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        ListEmptyComponent={
                            <Text style={styles.noResults}>No languages found</Text>
                        }
                        renderItem={({ item }) => {
                            const isSelected = item.code === selectedLanguage.code;
                            return (
                                <TouchableOpacity
                                    style={[styles.langItem, isSelected && styles.langItemSelected]}
                                    onPress={() => {
                                        setSelectedLanguage(item);
                                        setShowLanguageModal(false);
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.langFlag}>{item.flag}</Text>
                                    <View style={styles.langInfo}>
                                        <Text style={[styles.langName, isSelected && styles.langNameSelected]}>
                                            {item.name}
                                            <Text style={styles.langNative}>  {item.nativeName}</Text>
                                        </Text>
                                        <Text style={styles.langRegion}>{item.region}</Text>
                                    </View>
                                    {isSelected && (
                                        <Check size={wp('5%')} color="#14B8A6" />
                                    )}
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>
            </Modal>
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
            borderBottomWidth: 1,
            borderBottomColor: c.border,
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
        placeholder: {
            width: wp('10%'),
        },
        content: {
            padding: wp('5%'),
        },
        sectionContainer: {
            marginBottom: hp('3%'),
        },
        sectionTitle: {
            fontSize: wp('3.5%'),
            fontWeight: '600',
            color: c.textFaint,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: hp('1%'),
            marginLeft: wp('1%'),
        },
        settingItem: {
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            padding: wp('4%'),
            marginBottom: hp('1%'),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        actionItem: {
            backgroundColor: c.surface,
            borderRadius: wp('3%'),
            padding: wp('4%'),
            marginBottom: hp('1%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        itemLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        iconContainer: {
            width: wp('10%'),
            height: wp('10%'),
            borderRadius: wp('3%'),
            backgroundColor: '#e0f7f4',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: wp('3%'),
        },
        itemInfo: {
            flex: 1,
        },
        itemLabel: {
            fontSize: wp('4%'),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp('0.5%'),
        },
        itemDescription: {
            fontSize: wp('3.5%'),
            color: c.textMuted,
        },
        dangerZone: {
            backgroundColor: '#fef2f2',
            borderRadius: wp('3%'),
            padding: wp('5%'),
            borderWidth: 1,
            borderColor: '#fecaca',
            marginTop: hp('1%'),
        },
        dangerTitle: {
            fontSize: wp('4.5%'),
            fontWeight: 'bold',
            color: '#dc2626',
            marginBottom: hp('2%'),
        },
        dangerButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fff',
            borderRadius: wp('2%'),
            paddingVertical: hp('1.5%'),
            gap: wp('2%'),
            borderWidth: 1,
            borderColor: '#ef4444',
            marginBottom: hp('1.5%'),
        },
        dangerButtonText: {
            fontSize: wp('4%'),
            fontWeight: '600',
            color: '#ef4444',
        },
        dangerDescription: {
            fontSize: wp('3.5%'),
            color: '#7f1d1d',
            lineHeight: wp('5%'),
        },

        // ── language modal ────────────────────────────────────────────────────
        modalContainer: {
            flex: 1,
            backgroundColor: c.bg,
        },
        modalHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp('5%'),
            paddingTop: hp('6%'),
            paddingBottom: hp('2%'),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.borderMid,
        },
        modalTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
        },
        modalCloseBtn: {
            padding: wp('2%'),
        },
        searchRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.inputBg,
            borderRadius: wp('3%'),
            marginHorizontal: wp('5%'),
            marginVertical: hp('2%'),
            paddingHorizontal: wp('4%'),
            paddingVertical: hp('1.4%'),
            gap: wp('3%'),
            borderWidth: 1,
            borderColor: c.border,
        },
        searchInput: {
            flex: 1,
            fontSize: wp('4%'),
            color: c.textSub,
        },
        langList: {
            paddingHorizontal: wp('5%'),
            paddingBottom: hp('4%'),
        },
        noResults: {
            textAlign: 'center',
            marginTop: hp('8%'),
            fontSize: wp('4%'),
            color: c.textMuted,
        },
        langItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp('3%'),
            paddingVertical: hp('1.8%'),
            paddingHorizontal: wp('4%'),
            borderRadius: wp('3%'),
            marginBottom: hp('0.8%'),
            backgroundColor: c.surface,
            borderWidth: 1.5,
            borderColor: 'transparent',
        },
        langItemSelected: {
            borderColor: '#14B8A6',
            backgroundColor: '#f0fdfa',
        },
        langFlag: {
            fontSize: wp('7%'),
        },
        langInfo: {
            flex: 1,
        },
        langName: {
            fontSize: wp('4%'),
            fontWeight: '600',
            color: c.textSub,
        },
        langNameSelected: {
            color: '#14B8A6',
        },
        langNative: {
            fontSize: wp('3.5%'),
            fontWeight: '400',
            color: c.textMuted,
        },
        langRegion: {
            fontSize: wp('3.2%'),
            color: c.textMuted,
            marginTop: hp('0.3%'),
        },
    });
}
