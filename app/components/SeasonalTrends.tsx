import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Calendar, X, TrendingUp, Star, AlertCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface MonthData {
    month: string;
    demand: number;     // 0–100
    avgRent: string;
    label: 'Peak' | 'High' | 'Medium' | 'Low';
}

const MONTHLY_DATA: MonthData[] = [
    { month: 'Jan', demand: 55, avgRent: 'GH₵ 2,600', label: 'Medium' },
    { month: 'Feb', demand: 60, avgRent: 'GH₵ 2,700', label: 'Medium' },
    { month: 'Mar', demand: 72, avgRent: 'GH₵ 2,900', label: 'High' },
    { month: 'Apr', demand: 88, avgRent: 'GH₵ 3,300', label: 'Peak' },
    { month: 'May', demand: 85, avgRent: 'GH₵ 3,200', label: 'Peak' },
    { month: 'Jun', demand: 78, avgRent: 'GH₵ 3,050', label: 'High' },
    { month: 'Jul', demand: 65, avgRent: 'GH₵ 2,800', label: 'Medium' },
    { month: 'Aug', demand: 70, avgRent: 'GH₵ 2,900', label: 'High' },
    { month: 'Sep', demand: 90, avgRent: 'GH₵ 3,400', label: 'Peak' },
    { month: 'Oct', demand: 82, avgRent: 'GH₵ 3,100', label: 'High' },
    { month: 'Nov', demand: 58, avgRent: 'GH₵ 2,650', label: 'Medium' },
    { month: 'Dec', demand: 40, avgRent: 'GH₵ 2,400', label: 'Low' },
];

const LABEL_COLOR: Record<MonthData['label'], string> = {
    Peak: '#10B981',
    High: '#3B82F6',
    Medium: '#F59E0B',
    Low: '#EF4444',
};

interface Props {
    visible: boolean;
    onClose: () => void;
}

export default function SeasonalTrends({ visible, onClose }: Props) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [selectedMonth, setSelectedMonth] = useState<MonthData | null>(null);
    const current = selectedMonth ?? MONTHLY_DATA[new Date().getMonth()];

    const peakMonths = MONTHLY_DATA.filter((m) => m.label === 'Peak').map((m) => m.month).join(', ');
    const lowMonths  = MONTHLY_DATA.filter((m) => m.label === 'Low').map((m) => m.month).join(', ');

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={styles.modal}>
                {/* Header */}
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.modalHeader}>
                    <View style={styles.modalHeaderRow}>
                        <View style={styles.modalHeaderLeft}>
                            <Calendar size={wp(5)} color="#fff" />
                            <Text style={styles.modalTitle}>Seasonal Trends</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={wp(5)} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.modalSubtitle}>Discover the best times to list your property</Text>
                </LinearGradient>

                <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                    {/* Bar chart */}
                    <Text style={styles.sectionLabel}>Monthly Rental Demand</Text>
                    <Text style={styles.sectionHint}>Tap a month for details</Text>

                    <View style={styles.chartContainer}>
                        <View style={styles.barsRow}>
                            {MONTHLY_DATA.map((m) => {
                                const isSelected = current.month === m.month;
                                const barH = (m.demand / 100) * hp(18);
                                return (
                                    <TouchableOpacity
                                        key={m.month}
                                        style={styles.barColumn}
                                        onPress={() => setSelectedMonth(m)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={[styles.barWrapper, { height: hp(18) }]}>
                                            <View style={[
                                                styles.bar,
                                                {
                                                    height: barH,
                                                    backgroundColor: isSelected ? LABEL_COLOR[m.label] : LABEL_COLOR[m.label] + '80',
                                                },
                                            ]} />
                                        </View>
                                        <Text style={[styles.barLabel, isSelected && { color: LABEL_COLOR[m.label], fontWeight: '700' }]}>
                                            {m.month}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Selected month detail */}
                    <View style={[styles.detailCard, { borderLeftColor: LABEL_COLOR[current.label] }]}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailMonth}>{current.month} — {current.label} Season</Text>
                            <View style={[styles.labelBadge, { backgroundColor: LABEL_COLOR[current.label] }]}>
                                <Text style={styles.labelBadgeText}>{current.demand}%</Text>
                            </View>
                        </View>
                        <Text style={styles.detailRent}>Avg Rent: <Text style={{ color: LABEL_COLOR[current.label], fontWeight: '700' }}>{current.avgRent}/mo</Text></Text>
                        <Text style={styles.detailAdvice}>
                            {current.label === 'Peak'
                                ? 'Excellent time to list! High demand lets you negotiate above market rate and fill vacancies quickly.'
                                : current.label === 'High'
                                ? 'Good time to list. Solid demand and competitive rents. Prepare your listing now.'
                                : current.label === 'Medium'
                                ? 'Moderate demand. Price competitively and highlight unique amenities to attract tenants faster.'
                                : 'Slower season. Consider offering short incentives (e.g. one month free) to secure quality tenants.'}
                        </Text>
                    </View>

                    {/* Legend */}
                    <View style={styles.legendRow}>
                        {(['Peak', 'High', 'Medium', 'Low'] as MonthData['label'][]).map((l) => (
                            <View key={l} style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: LABEL_COLOR[l] }]} />
                                <Text style={styles.legendText}>{l}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Tips */}
                    <Text style={styles.sectionLabel}>Key Insights</Text>

                    <View style={styles.tipCard}>
                        <Star size={wp(4.5)} color="#10B981" />
                        <View style={styles.tipBody}>
                            <Text style={styles.tipTitle}>Best months to list</Text>
                            <Text style={styles.tipText}>{peakMonths} — peak demand means faster sign-ups and stronger negotiating power.</Text>
                        </View>
                    </View>

                    <View style={styles.tipCard}>
                        <TrendingUp size={wp(4.5)} color="#3B82F6" />
                        <View style={styles.tipBody}>
                            <Text style={styles.tipTitle}>Academic calendar effect</Text>
                            <Text style={styles.tipText}>September peak aligns with university intake. Properties near campus command premium rents.</Text>
                        </View>
                    </View>

                    <View style={styles.tipCard}>
                        <AlertCircle size={wp(4.5)} color="#EF4444" />
                        <View style={styles.tipBody}>
                            <Text style={styles.tipTitle}>Avoid listing in {lowMonths}</Text>
                            <Text style={styles.tipText}>Festive-season slowdown reduces enquiries. Use this time for renovations instead.</Text>
                        </View>
                    </View>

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
        sectionLabel: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        sectionHint: {
            fontSize: wp(3.2),
            color: c.textMuted,
            marginBottom: hp(2),
        },
        chartContainer: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            marginBottom: hp(2.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        barsRow: {
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
        },
        barColumn: {
            alignItems: 'center',
            flex: 1,
        },
        barWrapper: {
            justifyContent: 'flex-end',
            width: '70%',
        },
        bar: {
            width: '100%',
            borderTopLeftRadius: wp(1),
            borderTopRightRadius: wp(1),
        },
        barLabel: {
            fontSize: wp(2.5),
            color: c.textMuted,
            marginTop: hp(0.5),
        },
        detailCard: {
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(4),
            borderLeftWidth: 4,
            marginBottom: hp(2.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        detailRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(0.8),
        },
        detailMonth: {
            fontSize: wp(4),
            fontWeight: '700',
            color: c.textSub,
        },
        labelBadge: {
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.4),
            borderRadius: wp(2),
        },
        labelBadgeText: {
            fontSize: wp(3),
            fontWeight: '700',
            color: '#fff',
        },
        detailRent: {
            fontSize: wp(3.8),
            color: c.textMuted,
            marginBottom: hp(1),
        },
        detailAdvice: {
            fontSize: wp(3.5),
            color: c.textMuted,
            lineHeight: wp(5.5),
        },
        legendRow: {
            flexDirection: 'row',
            gap: wp(4),
            marginBottom: hp(3),
            flexWrap: 'wrap',
        },
        legendItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1.5),
        },
        legendDot: {
            width: wp(3),
            height: wp(3),
            borderRadius: wp(1.5),
        },
        legendText: {
            fontSize: wp(3.2),
            color: c.textMuted,
        },
        tipCard: {
            flexDirection: 'row',
            gap: wp(3),
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(4),
            marginBottom: hp(1.5),
            alignItems: 'flex-start',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        tipBody: {
            flex: 1,
            gap: hp(0.5),
        },
        tipTitle: {
            fontSize: wp(3.8),
            fontWeight: '700',
            color: c.textSub,
        },
        tipText: {
            fontSize: wp(3.4),
            color: c.textMuted,
            lineHeight: wp(5.2),
        },
    });
}
