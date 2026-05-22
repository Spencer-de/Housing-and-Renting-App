import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Users, X, Briefcase, DollarSign, Home } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface BarRowProps {
    label: string;
    value: number;
    display: string;
    color: string;
    textColor: string;
    textFaint: string;
}

function BarRow({ label, value, display, color, textColor, textFaint }: BarRowProps) {
    return (
        <View style={{ marginBottom: hp(1.5) }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp(0.5) }}>
                <Text style={{ fontSize: wp(3.5), color: textColor }}>{label}</Text>
                <Text style={{ fontSize: wp(3.5), fontWeight: '700', color }}>{display}</Text>
            </View>
            <View style={{ height: hp(1.2), backgroundColor: textFaint + '30', borderRadius: wp(2), overflow: 'hidden' }}>
                <View style={{ width: `${value}%`, height: '100%', backgroundColor: color, borderRadius: wp(2) }} />
            </View>
        </View>
    );
}

interface SummaryCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    surface: string;
    textSub: string;
    textMuted: string;
}

function SummaryCard({ icon, label, value, surface, textSub, textMuted }: SummaryCardProps) {
    return (
        <View style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: wp(3),
            padding: wp(4),
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        }}>
            {icon}
            <Text style={{ fontSize: wp(3), color: textMuted, marginTop: hp(1), textAlign: 'center' }}>{label}</Text>
            <Text style={{ fontSize: wp(4), fontWeight: 'bold', color: textSub, marginTop: hp(0.5), textAlign: 'center' }}>{value}</Text>
        </View>
    );
}

interface Props {
    visible: boolean;
    onClose: () => void;
}

export default function TenantDemographics({ visible, onClose }: Props) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [activeTab, setActiveTab] = useState<'age' | 'income' | 'occupation'>('age');

    const ageData = [
        { label: '18 – 24', value: 22, display: '22%' },
        { label: '25 – 34', value: 38, display: '38%' },
        { label: '35 – 44', value: 24, display: '24%' },
        { label: '45 – 54', value: 11, display: '11%' },
        { label: '55+',     value: 5,  display: '5%'  },
    ];

    const incomeData = [
        { label: 'Below GH₵ 2,000',       value: 18, display: '18%' },
        { label: 'GH₵ 2,000 – 4,999',     value: 35, display: '35%' },
        { label: 'GH₵ 5,000 – 9,999',     value: 28, display: '28%' },
        { label: 'GH₵ 10,000 – 19,999',   value: 13, display: '13%' },
        { label: 'GH₵ 20,000+',           value: 6,  display: '6%'  },
    ];

    const occupationData = [
        { label: 'Professionals / Corporate',  value: 34, display: '34%' },
        { label: 'Students',                   value: 21, display: '21%' },
        { label: 'Business Owners',            value: 18, display: '18%' },
        { label: 'Government / Civil Service', value: 15, display: '15%' },
        { label: 'Other',                      value: 12, display: '12%' },
    ];

    const activeData = activeTab === 'age' ? ageData : activeTab === 'income' ? incomeData : occupationData;
    const barColor = '#3B82F6';

    const TABS: { key: typeof activeTab; label: string }[] = [
        { key: 'age', label: 'Age' },
        { key: 'income', label: 'Income' },
        { key: 'occupation', label: 'Occupation' },
    ];

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={styles.modal}>
                {/* Header */}
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.modalHeader}>
                    <View style={styles.modalHeaderRow}>
                        <View style={styles.modalHeaderLeft}>
                            <Users size={wp(5)} color="#fff" />
                            <Text style={styles.modalTitle}>Tenant Demographics</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={wp(5)} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.modalSubtitle}>Understand who is renting in your area</Text>
                </LinearGradient>

                <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                    {/* Summary cards */}
                    <View style={styles.summaryRow}>
                        <SummaryCard
                            icon={<Users size={wp(6)} color="#3B82F6" />}
                            label="Active Renters (Area)"
                            value="4,820"
                            surface={colors.surface}
                            textSub={colors.textSub}
                            textMuted={colors.textMuted}
                        />
                        <SummaryCard
                            icon={<Home size={wp(6)} color="#10B981" />}
                            label="Avg Lease Length"
                            value="14 months"
                            surface={colors.surface}
                            textSub={colors.textSub}
                            textMuted={colors.textMuted}
                        />
                        <SummaryCard
                            icon={<DollarSign size={wp(6)} color="#F59E0B" />}
                            label="Median Rent Budget"
                            value="GH₵ 3,200"
                            surface={colors.surface}
                            textSub={colors.textSub}
                            textMuted={colors.textMuted}
                        />
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        {TABS.map((t) => (
                            <TouchableOpacity
                                key={t.key}
                                style={[styles.tab, activeTab === t.key && styles.tabActive]}
                                onPress={() => setActiveTab(t.key)}
                            >
                                <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>
                                    {t.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Bar chart */}
                    <View style={styles.chartCard}>
                        {activeData.map((d) => (
                            <BarRow
                                key={d.label}
                                label={d.label}
                                value={d.value}
                                display={d.display}
                                color={barColor}
                                textColor={colors.textSub}
                                textFaint={colors.textFaint}
                            />
                        ))}
                    </View>

                    {/* Insight note */}
                    <View style={styles.insightBox}>
                        <Briefcase size={wp(4.5)} color="#3B82F6" />
                        <Text style={styles.insightText}>
                            {activeTab === 'age'
                                ? 'The 25–34 age bracket dominates rental demand — young professionals seeking proximity to workplaces and city amenities.'
                                : activeTab === 'income'
                                ? 'Most tenants fall in the GH₵ 2,000 – 5,000 income range, making mid-tier pricing the sweet spot for occupancy.'
                                : 'Corporate professionals are the largest tenant segment. Properties near business districts and transport hubs attract the highest demand.'}
                        </Text>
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
        summaryRow: {
            flexDirection: 'row',
            gap: wp(2.5),
            marginBottom: hp(3),
        },
        tabs: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(1),
            marginBottom: hp(2.5),
        },
        tab: {
            flex: 1,
            paddingVertical: hp(1.2),
            borderRadius: wp(2.5),
            alignItems: 'center',
        },
        tabActive: {
            backgroundColor: '#3B82F6',
        },
        tabText: {
            fontSize: wp(3.8),
            fontWeight: '600',
            color: c.textMuted,
        },
        tabTextActive: {
            color: '#fff',
        },
        chartCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            marginBottom: hp(2.5),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 6,
            elevation: 2,
        },
        insightBox: {
            flexDirection: 'row',
            gap: wp(3),
            backgroundColor: '#EFF6FF',
            borderRadius: wp(3),
            padding: wp(4),
            alignItems: 'flex-start',
        },
        insightText: {
            flex: 1,
            fontSize: wp(3.5),
            color: '#1d4ed8',
            lineHeight: wp(5.5),
        },
    });
}
