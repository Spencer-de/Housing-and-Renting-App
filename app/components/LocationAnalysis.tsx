import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Image,
    Linking,
    ActivityIndicator,
} from 'react-native';
import { MapPin, X, Search, ExternalLink, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

interface AreaStat {
    label: string;
    value: string;
    color: string;
}

interface NearbyArea {
    name: string;
    distance: string;
    avgRent: string;
    demand: 'High' | 'Medium' | 'Low';
}

const AREA_DATA: Record<string, { lat: number; lng: number; stats: AreaStat[]; nearby: NearbyArea[] }> = {
    'Accra Central': {
        lat: 5.5502,
        lng: -0.2174,
        stats: [
            { label: 'Avg Monthly Rent', value: 'GH₵ 2,800', color: '#3B82F6' },
            { label: 'Vacancy Rate', value: '4.1%', color: '#10B981' },
            { label: 'Demand Score', value: '8.5 / 10', color: '#F59E0B' },
            { label: 'Avg Days Listed', value: '14 days', color: '#8B5CF6' },
        ],
        nearby: [
            { name: 'Osu', distance: '1.2 km', avgRent: 'GH₵ 3,200', demand: 'High' },
            { name: 'Adabraka', distance: '2.0 km', avgRent: 'GH₵ 2,100', demand: 'Medium' },
            { name: 'Asylum Down', distance: '2.8 km', avgRent: 'GH₵ 2,500', demand: 'High' },
        ],
    },
    'East Legon': {
        lat: 5.6360,
        lng: -0.1569,
        stats: [
            { label: 'Avg Monthly Rent', value: 'GH₵ 5,500', color: '#3B82F6' },
            { label: 'Vacancy Rate', value: '2.8%', color: '#10B981' },
            { label: 'Demand Score', value: '9.1 / 10', color: '#F59E0B' },
            { label: 'Avg Days Listed', value: '9 days', color: '#8B5CF6' },
        ],
        nearby: [
            { name: 'Trasacco Valley', distance: '1.5 km', avgRent: 'GH₵ 8,000', demand: 'Medium' },
            { name: 'Adjiringanor', distance: '2.2 km', avgRent: 'GH₵ 4,200', demand: 'High' },
            { name: 'Haatso', distance: '3.0 km', avgRent: 'GH₵ 2,800', demand: 'High' },
        ],
    },
    'Kumasi': {
        lat: 6.6885,
        lng: -1.6244,
        stats: [
            { label: 'Avg Monthly Rent', value: 'GH₵ 1,800', color: '#3B82F6' },
            { label: 'Vacancy Rate', value: '5.5%', color: '#10B981' },
            { label: 'Demand Score', value: '7.2 / 10', color: '#F59E0B' },
            { label: 'Avg Days Listed', value: '21 days', color: '#8B5CF6' },
        ],
        nearby: [
            { name: 'Ahodwo', distance: '2.0 km', avgRent: 'GH₵ 2,400', demand: 'High' },
            { name: 'Nhyiaeso', distance: '2.5 km', avgRent: 'GH₵ 2,100', demand: 'Medium' },
            { name: 'Suame', distance: '3.1 km', avgRent: 'GH₵ 1,200', demand: 'Low' },
        ],
    },
    'Tema': {
        lat: 5.6698,
        lng: -0.0166,
        stats: [
            { label: 'Avg Monthly Rent', value: 'GH₵ 2,200', color: '#3B82F6' },
            { label: 'Vacancy Rate', value: '6.0%', color: '#10B981' },
            { label: 'Demand Score', value: '7.8 / 10', color: '#F59E0B' },
            { label: 'Avg Days Listed', value: '17 days', color: '#8B5CF6' },
        ],
        nearby: [
            { name: 'Sakumono', distance: '1.8 km', avgRent: 'GH₵ 2,600', demand: 'High' },
            { name: 'Community 18', distance: '2.4 km', avgRent: 'GH₵ 1,900', demand: 'Medium' },
            { name: 'Ashaiman', distance: '4.0 km', avgRent: 'GH₵ 1,100', demand: 'Low' },
        ],
    },
};

const DEFAULT_AREA = 'Accra Central';

interface Props {
    visible: boolean;
    onClose: () => void;
}

export default function LocationAnalysis({ visible, onClose }: Props) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [query, setQuery] = useState('');
    const [selectedArea, setSelectedArea] = useState(DEFAULT_AREA);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [mapError, setMapError] = useState(false);

    const areaKeys = Object.keys(AREA_DATA);
    const filteredAreas = query.trim()
        ? areaKeys.filter((k) => k.toLowerCase().includes(query.toLowerCase()))
        : areaKeys;

    const area = AREA_DATA[selectedArea];

    const mapUrl = API_KEY
        ? `https://maps.googleapis.com/maps/api/staticmap?center=${area.lat},${area.lng}&zoom=14&size=600x300&maptype=roadmap&markers=color:blue%7C${area.lat},${area.lng}&key=${API_KEY}`
        : null;

    const openInMaps = () => {
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${area.lat},${area.lng}`);
    };

    const demandColor = (d: NearbyArea['demand']) => {
        if (d === 'High') return '#10B981';
        if (d === 'Medium') return '#F59E0B';
        return '#EF4444';
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={styles.modal}>
                {/* Header */}
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.modalHeader}>
                    <View style={styles.modalHeaderRow}>
                        <View style={styles.modalHeaderLeft}>
                            <MapPin size={wp(5)} color="#fff" />
                            <Text style={styles.modalTitle}>Location Analysis</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={wp(5)} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.modalSubtitle}>Explore neighbourhood rental data across Ghana</Text>
                </LinearGradient>

                <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                    {/* Search */}
                    <View style={styles.searchRow}>
                        <Search size={wp(4.5)} color={colors.textMuted} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search area (e.g. East Legon, Tema…)"
                            placeholderTextColor={colors.textFaint}
                            value={query}
                            onChangeText={setQuery}
                        />
                    </View>

                    {/* Area chips */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                        {filteredAreas.map((k) => (
                            <TouchableOpacity
                                key={k}
                                style={[styles.chip, selectedArea === k && styles.chipActive]}
                                onPress={() => { setSelectedArea(k); setQuery(''); setMapLoaded(false); setMapError(false); }}
                            >
                                <Text style={[styles.chipText, selectedArea === k && styles.chipTextActive]}>{k}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Map */}
                    <View style={styles.mapContainer}>
                        {mapUrl ? (
                            <>
                                {!mapLoaded && !mapError && (
                                    <View style={styles.mapPlaceholder}>
                                        <ActivityIndicator color="#3B82F6" />
                                    </View>
                                )}
                                {mapError && (
                                    <View style={styles.mapPlaceholder}>
                                        <Text style={styles.mapErrorText}>Map unavailable</Text>
                                    </View>
                                )}
                                <Image
                                    source={{ uri: mapUrl }}
                                    style={[styles.mapImage, (!mapLoaded || mapError) && { width: 0, height: 0 }]}
                                    onLoad={() => setMapLoaded(true)}
                                    onError={() => setMapError(true)}
                                    resizeMode="cover"
                                />
                            </>
                        ) : (
                            <View style={styles.mapPlaceholder}>
                                <MapPin size={wp(8)} color="#94a3b8" />
                                <Text style={styles.mapErrorText}>Map key not configured</Text>
                            </View>
                        )}

                        <TouchableOpacity style={styles.openMapsBtn} onPress={openInMaps}>
                            <ExternalLink size={wp(4)} color="#3B82F6" />
                            <Text style={styles.openMapsBtnText}>Open in Google Maps</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats grid */}
                    <Text style={styles.sectionLabel}>Area Statistics</Text>
                    <View style={styles.statsGrid}>
                        {area.stats.map((s) => (
                            <View key={s.label} style={styles.statCard}>
                                <Text style={styles.statLabel}>{s.label}</Text>
                                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Nearby areas */}
                    <View style={styles.nearbyHeader}>
                        <TrendingUp size={wp(4.5)} color="#3B82F6" />
                        <Text style={styles.sectionLabel}>Nearby Areas</Text>
                    </View>
                    {area.nearby.map((n) => (
                        <View key={n.name} style={styles.nearbyCard}>
                            <View style={styles.nearbyLeft}>
                                <Text style={styles.nearbyName}>{n.name}</Text>
                                <Text style={styles.nearbyDist}>{n.distance} away</Text>
                            </View>
                            <View style={styles.nearbyRight}>
                                <Text style={styles.nearbyRent}>{n.avgRent}/mo</Text>
                                <View style={[styles.demandBadge, { backgroundColor: demandColor(n.demand) }]}>
                                    <Text style={styles.demandText}>{n.demand}</Text>
                                </View>
                            </View>
                        </View>
                    ))}

                    <View style={{ height: hp(4) }} />
                </ScrollView>
            </View>
        </Modal>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        modal: {
            flex: 1,
            backgroundColor: c.bg,
        },
        modalHeader: {
            paddingTop: hp(6),
            paddingBottom: hp(2.5),
            paddingHorizontal: wp(5),
        },
        modalHeaderRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(0.8),
        },
        modalHeaderLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
        },
        modalTitle: {
            fontSize: wp(5.5),
            fontWeight: 'bold',
            color: '#fff',
        },
        modalSubtitle: {
            fontSize: wp(3.5),
            color: 'rgba(255,255,255,0.8)',
        },
        closeBtn: {
            padding: wp(2),
        },
        modalBody: {
            flex: 1,
            paddingHorizontal: wp(5),
            paddingTop: hp(2),
        },
        searchRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.inputBg,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.5),
            gap: wp(3),
            borderWidth: 1.5,
            borderColor: c.border,
            marginBottom: hp(2),
        },
        searchInput: {
            flex: 1,
            fontSize: wp(4),
            color: c.textSub,
        },
        chipsScroll: {
            marginBottom: hp(2),
        },
        chip: {
            paddingHorizontal: wp(4),
            paddingVertical: hp(0.8),
            borderRadius: wp(5),
            backgroundColor: c.surface,
            borderWidth: 1.5,
            borderColor: c.border,
            marginRight: wp(2),
        },
        chipActive: {
            backgroundColor: '#3B82F6',
            borderColor: '#3B82F6',
        },
        chipText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        chipTextActive: {
            color: '#fff',
            fontWeight: '700',
        },
        mapContainer: {
            borderRadius: wp(4),
            overflow: 'hidden',
            marginBottom: hp(3),
            backgroundColor: c.surface,
        },
        mapImage: {
            width: '100%',
            height: hp(22),
        },
        mapPlaceholder: {
            width: '100%',
            height: hp(22),
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: c.surface,
            gap: hp(1),
        },
        mapErrorText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        openMapsBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: wp(2),
            paddingVertical: hp(1.5),
            backgroundColor: c.inputBg,
        },
        openMapsBtnText: {
            fontSize: wp(3.8),
            color: '#3B82F6',
            fontWeight: '600',
        },
        sectionLabel: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1.5),
        },
        statsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: wp(3),
            marginBottom: hp(3),
        },
        statCard: {
            width: '47%',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        statLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            marginBottom: hp(0.8),
        },
        statValue: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
        },
        nearbyHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
            marginBottom: hp(1.5),
        },
        nearbyCard: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(4),
            marginBottom: hp(1.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        nearbyLeft: {
            gap: hp(0.5),
        },
        nearbyName: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
        },
        nearbyDist: {
            fontSize: wp(3.2),
            color: c.textMuted,
        },
        nearbyRight: {
            alignItems: 'flex-end',
            gap: hp(0.5),
        },
        nearbyRent: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: '#3B82F6',
        },
        demandBadge: {
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.4),
            borderRadius: wp(2),
        },
        demandText: {
            fontSize: wp(3),
            fontWeight: '600',
            color: '#fff',
        },
    });
}
