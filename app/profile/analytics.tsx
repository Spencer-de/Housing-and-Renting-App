import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, DollarSign, Users, Building, Star, ChartBar as BarChart3, ChartPie as PieChart, Activity } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

export default function AnalyticsScreen() {
    const [selectedPeriod, setSelectedPeriod] = useState('month');
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const periods = [
        { key: 'week', label: 'Week' },
        { key: 'month', label: 'Month' },
        { key: 'quarter', label: 'Quarter' },
        { key: 'year', label: 'Year' },
    ];

    // Mock data - in real app this would come from API
    const analyticsData = {
        revenue: {
            current: 8240,
            previous: 7180,
            change: 14.8
        },
        bookings: {
            current: 42,
            previous: 38,
            change: 10.5
        },
        occupancy: {
            current: 78.5,
            previous: 72.1,
            change: 8.9
        },
        avgRating: {
            current: 4.8,
            previous: 4.6,
            change: 4.3
        }
    };

    const propertyPerformance = [
        { name: 'Downtown Apartment', revenue: 2800, bookings: 12, rating: 4.9, occupancy: 85 },
        { name: 'Beachfront Villa', revenue: 3200, bookings: 8, rating: 4.8, occupancy: 90 },
        { name: 'City Loft', revenue: 1800, bookings: 15, rating: 4.7, occupancy: 75 },
        { name: 'Garden House', revenue: 1240, bookings: 7, rating: 4.6, occupancy: 60 },
    ];

    const monthlyRevenue = [
        { month: 'Jan', amount: 6800 },
        { month: 'Feb', amount: 7200 },
        { month: 'Mar', amount: 7800 },
        { month: 'Apr', amount: 8240 },
        { month: 'May', amount: 8900 },
        { month: 'Jun', amount: 9200 },
    ];

    const renderMetricCard = (title: string, value: string | number, change: number, icon: any, color: string) => {
        const IconComponent = icon;
        const isPositive = change > 0;

        return (
            <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                    <View style={[styles.metricIconContainer, { backgroundColor: `${color}20` }]}>
                        <IconComponent size={wp(6)} color={color} />
                    </View>
                    <View style={[styles.changeContainer, { backgroundColor: isPositive ? '#dcfce7' : '#fef2f2' }]}>
                        {isPositive ? <TrendingUp size={wp(3.5)} color="#16a34a" /> : <TrendingDown size={wp(3.5)} color="#dc2626" />}
                        <Text style={[styles.changeText, { color: isPositive ? '#16a34a' : '#dc2626' }]}>
                            {isPositive ? '+' : ''}{change.toFixed(1)}%
                        </Text>
                    </View>
                </View>
                <Text style={styles.metricValue}>{value}</Text>
                <Text style={styles.metricTitle}>{title}</Text>
            </View>
        );
    };

    const renderBarChart = () => {
        const maxAmount = Math.max(...monthlyRevenue.map(item => item.amount));

        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Monthly Revenue Trend</Text>
                <View style={styles.barChart}>
                    {monthlyRevenue.map((item, index) => {
                        const height = (item.amount / maxAmount) * hp(15);
                        return (
                            <View key={index} style={styles.barContainer}>
                                <View style={styles.barWrapper}>
                                    <LinearGradient
                                        colors={['#3B82F6', '#1d4ed8']}
                                        style={[styles.bar, { height }]}
                                    />
                                </View>
                                <Text style={styles.barLabel}>{item.month}</Text>
                                <Text style={styles.barValue}>${(item.amount / 1000).toFixed(1)}k</Text>
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.header}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ArrowLeft size={wp(6)} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Analytics Dashboard</Text>
                    <View style={styles.placeholder} />
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Period Selector */}
                <View style={styles.periodSelector}>
                    {periods.map((period) => (
                        <TouchableOpacity
                            key={period.key}
                            style={[
                                styles.periodButton,
                                selectedPeriod === period.key && styles.periodButtonActive
                            ]}
                            onPress={() => setSelectedPeriod(period.key)}
                        >
                            <Text style={[
                                styles.periodButtonText,
                                selectedPeriod === period.key && styles.periodButtonTextActive
                            ]}>
                                {period.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Key Metrics */}
                <View style={styles.metricsContainer}>
                    <View style={styles.metricsRow}>
                        {renderMetricCard('Total Revenue', `$${analyticsData.revenue.current.toLocaleString()}`, analyticsData.revenue.change, DollarSign, '#10b981')}
                        {renderMetricCard('Bookings', analyticsData.bookings.current, analyticsData.bookings.change, Calendar, '#3b82f6')}
                    </View>
                    <View style={styles.metricsRow}>
                        {renderMetricCard('Occupancy Rate', `${analyticsData.occupancy.current}%`, analyticsData.occupancy.change, Users, '#f59e0b')}
                        {renderMetricCard('Avg Rating', analyticsData.avgRating.current, analyticsData.avgRating.change, Star, '#8b5cf6')}
                    </View>
                </View>

                {/* Revenue Chart */}
                <View style={styles.section}>
                    {renderBarChart()}
                </View>

                {/* Property Performance */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Property Performance</Text>
                        <BarChart3 size={wp(5)} color="#64748b" />
                    </View>

                    {propertyPerformance.map((property, index) => (
                        <View key={index} style={styles.propertyCard}>
                            <View style={styles.propertyHeader}>
                                <Text style={styles.propertyName}>{property.name}</Text>
                                <View style={styles.ratingContainer}>
                                    <Star size={wp(4)} color="#f59e0b" fill="#f59e0b" />
                                    <Text style={styles.ratingText}>{property.rating}</Text>
                                </View>
                            </View>

                            <View style={styles.propertyMetrics}>
                                <View style={styles.propertyMetric}>
                                    <Text style={styles.propertyMetricValue}>${property.revenue}</Text>
                                    <Text style={styles.propertyMetricLabel}>Revenue</Text>
                                </View>
                                <View style={styles.propertyMetric}>
                                    <Text style={styles.propertyMetricValue}>{property.bookings}</Text>
                                    <Text style={styles.propertyMetricLabel}>Bookings</Text>
                                </View>
                                <View style={styles.propertyMetric}>
                                    <Text style={styles.propertyMetricValue}>{property.occupancy}%</Text>
                                    <Text style={styles.propertyMetricLabel}>Occupancy</Text>
                                </View>
                            </View>

                            <View style={styles.occupancyBar}>
                                <LinearGradient
                                    colors={['#3B82F6', '#1d4ed8']}
                                    style={[styles.occupancyFill, { width: `${property.occupancy}%` }]}
                                />
                            </View>
                        </View>
                    ))}
                </View>

                {/* Quick Stats */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Quick Stats</Text>
                        <Activity size={wp(5)} color="#64748b" />
                    </View>

                    <View style={styles.quickStatsGrid}>
                        <View style={styles.quickStatItem}>
                            <Building size={wp(6)} color="#3b82f6" />
                            <Text style={styles.quickStatValue}>5</Text>
                            <Text style={styles.quickStatLabel}>Active Properties</Text>
                        </View>
                        <View style={styles.quickStatItem}>
                            <Users size={wp(6)} color="#10b981" />
                            <Text style={styles.quickStatValue}>124</Text>
                            <Text style={styles.quickStatLabel}>Total Guests</Text>
                        </View>
                        <View style={styles.quickStatItem}>
                            <PieChart size={wp(6)} color="#f59e0b" />
                            <Text style={styles.quickStatValue}>89%</Text>
                            <Text style={styles.quickStatLabel}>Satisfaction</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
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
            paddingTop: hp(6),
            paddingBottom: hp(2),
            paddingHorizontal: wp(5),
        },
        headerContent: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        backButton: {
            padding: wp(2),
        },
        headerTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: '#fff',
        },
        placeholder: {
            width: wp(10),
        },
        content: {
            flex: 1,
            paddingHorizontal: wp(5),
        },
        periodSelector: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            borderRadius: wp(3),
            padding: wp(1),
            marginTop: hp(2),
            marginBottom: hp(3),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
        },
        periodButton: {
            flex: 1,
            paddingVertical: hp(1.5),
            alignItems: 'center',
            borderRadius: wp(2.5),
        },
        periodButtonActive: {
            backgroundColor: '#3B82F6',
        },
        periodButtonText: {
            fontSize: wp(3.5),
            fontWeight: '500',
            color: c.textMuted,
        },
        periodButtonTextActive: {
            color: '#fff',
        },
        metricsContainer: {
            marginBottom: hp(3),
        },
        metricsRow: {
            flexDirection: 'row',
            gap: wp(3),
            marginBottom: hp(2),
        },
        metricCard: {
            flex: 1,
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
        },
        metricHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(1.5),
        },
        metricIconContainer: {
            width: wp(12),
            height: wp(12),
            borderRadius: wp(6),
            justifyContent: 'center',
            alignItems: 'center',
        },
        changeContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(2),
            paddingVertical: wp(1),
            borderRadius: wp(3),
            gap: wp(1),
        },
        changeText: {
            fontSize: wp(3),
            fontWeight: '600',
        },
        metricValue: {
            fontSize: wp(6),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        metricTitle: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        section: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(5),
            marginBottom: hp(3),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2.5),
        },
        sectionTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        chartContainer: {
            marginBottom: hp(1),
        },
        chartTitle: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(2),
        },
        barChart: {
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: hp(20),
            paddingHorizontal: wp(2),
        },
        barContainer: {
            flex: 1,
            alignItems: 'center',
            marginHorizontal: wp(1),
        },
        barWrapper: {
            flex: 1,
            justifyContent: 'flex-end',
            width: wp(8),
        },
        bar: {
            width: '100%',
            borderTopLeftRadius: wp(1),
            borderTopRightRadius: wp(1),
            minHeight: hp(2),
        },
        barLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            marginTop: hp(1),
            fontWeight: '500',
        },
        barValue: {
            fontSize: wp(2.5),
            color: c.textFaint,
            marginTop: hp(0.5),
        },
        propertyCard: {
            borderWidth: 1,
            borderColor: c.border,
            borderRadius: wp(3),
            padding: wp(4),
            marginBottom: hp(2),
        },
        propertyHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        propertyName: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
            flex: 1,
        },
        ratingContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        ratingText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: c.textSub,
        },
        propertyMetrics: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: hp(2),
        },
        propertyMetric: {
            alignItems: 'center',
        },
        propertyMetricValue: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        propertyMetricLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            marginTop: hp(0.5),
        },
        occupancyBar: {
            height: hp(0.8),
            backgroundColor: c.borderMid,
            borderRadius: hp(0.4),
            overflow: 'hidden',
        },
        occupancyFill: {
            height: '100%',
            borderRadius: hp(0.4),
        },
        quickStatsGrid: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: wp(3),
        },
        quickStatItem: {
            flex: 1,
            alignItems: 'center',
            padding: wp(4),
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            borderWidth: 1,
            borderColor: c.border,
        },
        quickStatValue: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(1),
            marginBottom: hp(0.5),
        },
        quickStatLabel: {
            fontSize: wp(3),
            color: c.textMuted,
            textAlign: 'center',
        },
    });
}