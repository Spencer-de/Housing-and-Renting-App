import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, TrendingUp, Users, MapPin, ChartBar as BarChart3, Calendar } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import LocationAnalysis from '../components/LocationAnalysis';
import TenantDemographics from '../components/TenantDemographics';
import SeasonalTrends from '../components/SeasonalTrends';

export default function OwnerSearchScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [showLocationAnalysis, setShowLocationAnalysis] = useState(false);
    const [showTenantDemographics, setShowTenantDemographics] = useState(false);
    const [showSeasonalTrends, setShowSeasonalTrends] = useState(false);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const marketInsights = [
        { title: 'Average Rent in Downtown', value: '$1,450', change: '+5.2%', trend: 'up' },
        { title: 'Vacancy Rate', value: '3.2%', change: '-0.8%', trend: 'down' },
        { title: 'Days on Market', value: '18 days', change: '-2 days', trend: 'down' },
    ];

    const competitorAnalysis = [
        { area: 'Downtown', avgRent: '$1,450', demand: 'High', competition: 'Medium' },
        { area: 'University District', avgRent: '$950', demand: 'Very High', competition: 'High' },
        { area: 'Skyline District', avgRent: '$1,850', demand: 'Medium', competition: 'Low' },
    ];

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.header}>
                <Text style={styles.headerTitle}>Market Research</Text>
                <Text style={styles.headerSubtitle}>Analyze market trends and competition</Text>

                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Search size={wp(5)} color={colors.textMuted} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search area or property type..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor={colors.textMuted}
                        />
                    </View>
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Market Insights */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Market Insights</Text>
                        <TrendingUp size={wp(5)} color="#3B82F6" />
                    </View>

                    <View style={styles.insightsGrid}>
                        {marketInsights.map((insight, index) => (
                            <View key={index} style={styles.insightCard}>
                                <Text style={styles.insightTitle}>{insight.title}</Text>
                                <Text style={styles.insightValue}>{insight.value}</Text>
                                <View style={styles.insightChange}>
                                    <Text style={[
                                        styles.insightChangeText,
                                        { color: insight.trend === 'up' ? '#10B981' : '#EF4444' }
                                    ]}>
                                        {insight.change}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Area Analysis */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Area Analysis</Text>
                        <BarChart3 size={wp(5)} color="#3B82F6" />
                    </View>

                    <View style={styles.competitorContainer}>
                        {competitorAnalysis.map((area, index) => (
                            <View key={index} style={styles.areaCard}>
                                <View style={styles.areaHeader}>
                                    <Text style={styles.areaName}>{area.area}</Text>
                                    <Text style={styles.avgRent}>{area.avgRent}</Text>
                                </View>

                                <View style={styles.areaMetrics}>
                                    <View style={styles.metric}>
                                        <Text style={styles.metricLabel}>Demand</Text>
                                        <View style={[
                                            styles.metricBadge,
                                            { backgroundColor: area.demand === 'Very High' ? '#10B981' : area.demand === 'High' ? '#F59E0B' : '#64748b' }
                                        ]}>
                                            <Text style={styles.metricValue}>{area.demand}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.metric}>
                                        <Text style={styles.metricLabel}>Competition</Text>
                                        <View style={[
                                            styles.metricBadge,
                                            { backgroundColor: area.competition === 'High' ? '#EF4444' : area.competition === 'Medium' ? '#F59E0B' : '#10B981' }
                                        ]}>
                                            <Text style={styles.metricValue}>{area.competition}</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Research Tools */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Research Tools</Text>

                    <View style={styles.quickActions}>
                        {[
                            { icon: MapPin,    title: 'Location Analysis',   desc: 'Analyze specific neighborhoods',   onPress: () => setShowLocationAnalysis(true) },
                            { icon: Users,     title: 'Tenant Demographics', desc: 'Understand your target market',    onPress: () => setShowTenantDemographics(true) },
                            { icon: Calendar,  title: 'Seasonal Trends',     desc: 'Best times to list properties',    onPress: () => setShowSeasonalTrends(true) },
                        ].map(({ icon: Icon, title, desc, onPress }, i) => (
                            <TouchableOpacity key={i} style={styles.quickAction} onPress={onPress}>
                                <Icon size={wp(6)} color="#3B82F6" />
                                <Text style={styles.quickActionTitle}>{title}</Text>
                                <Text style={styles.quickActionDescription}>{desc}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Market Reports */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Market Reports</Text>

                    <View style={styles.reportsList}>
                        {[
                            { title: 'Q1 2024 Market Report', desc: 'Comprehensive market analysis and trends', date: 'Published 3 days ago' },
                            { title: 'Rental Yield Analysis', desc: 'Compare returns across different areas', date: 'Published 1 week ago' },
                        ].map((report, i) => (
                            <TouchableOpacity key={i} style={styles.reportItem}>
                                <Text style={styles.reportTitle}>{report.title}</Text>
                                <Text style={styles.reportDescription}>{report.desc}</Text>
                                <Text style={styles.reportDate}>{report.date}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            <LocationAnalysis
                visible={showLocationAnalysis}
                onClose={() => setShowLocationAnalysis(false)}
            />
            <TenantDemographics
                visible={showTenantDemographics}
                onClose={() => setShowTenantDemographics(false)}
            />
            <SeasonalTrends
                visible={showSeasonalTrends}
                onClose={() => setShowSeasonalTrends(false)}
            />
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
            marginBottom: hp(1),
        },
        headerSubtitle: {
            fontSize: wp(4),
            color: 'rgba(255,255,255,0.8)',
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
        content: {
            flex: 1,
            paddingHorizontal: wp(5),
            paddingTop: hp(2),
        },
        section: {
            marginBottom: hp(4),
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        sectionTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        insightsGrid: {
            gap: hp(2),
        },
        insightCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        insightTitle: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginBottom: hp(1),
        },
        insightValue: {
            fontSize: wp(6),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        insightChange: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        insightChangeText: {
            fontSize: wp(3.5),
            fontWeight: '600',
        },
        competitorContainer: {
            gap: hp(2),
        },
        areaCard: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        areaHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        areaName: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        avgRent: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: '#3B82F6',
        },
        areaMetrics: {
            flexDirection: 'row',
            gap: wp(4),
        },
        metric: {
            flex: 1,
        },
        metricLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            marginBottom: hp(0.5),
        },
        metricBadge: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.5),
            borderRadius: wp(2),
            alignItems: 'center',
        },
        metricValue: {
            fontSize: wp(3),
            fontWeight: '600',
            color: '#fff',
        },
        quickActions: {
            gap: hp(2),
        },
        quickAction: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            alignItems: 'center',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        quickActionTitle: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(1.5),
            marginBottom: hp(0.5),
        },
        quickActionDescription: {
            fontSize: wp(3.5),
            color: c.textMuted,
            textAlign: 'center',
        },
        reportsList: {
            gap: hp(2),
        },
        reportItem: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        reportTitle: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        reportDescription: {
            fontSize: wp(3.5),
            color: c.textMuted,
            marginBottom: hp(1),
        },
        reportDate: {
            fontSize: wp(3),
            color: c.textFaint,
        },
    });
}
