import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    RefreshControl,
} from 'react-native';
import { ArrowLeft, Calendar, Clock, MapPin, Trash2, Eye, Check, X, AlertCircle } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, ThemeColors } from './context/ThemeContext';

interface VisitHistoryItem {
    id: string;
    propertyId: string;
    propertyTitle: string;
    propertyLocation: string;
    selectedDate: string;
    selectedTimeSlot: string;
    notes: string;
    scheduledAt: string;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
}

export default function VisitHistoryScreen() {
    const [visitHistory, setVisitHistory] = useState<VisitHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const loadVisitHistory = async () => {
        try {
            const historyData = await AsyncStorage.getItem('visitHistory');
            if (historyData) {
                const history = JSON.parse(historyData);
                setVisitHistory(history);
            }
        } catch (error) {
            console.error('Error loading visit history:', error);
            Alert.alert('Error', 'Failed to load visit history');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const deleteVisit = async (visitId: string) => {
        Alert.alert(
            'Delete Visit',
            'Are you sure you want to delete this visit from your history?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const updatedHistory = visitHistory.filter(visit => visit.id !== visitId);
                            await AsyncStorage.setItem('visitHistory', JSON.stringify(updatedHistory));
                            setVisitHistory(updatedHistory);
                        } catch (error) {
                            console.error('Error deleting visit:', error);
                            Alert.alert('Error', 'Failed to delete visit');
                        }
                    },
                },
            ]
        );
    };

    const clearAllHistory = async () => {
        Alert.alert(
            'Clear All History',
            'Are you sure you want to clear all visit history? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await AsyncStorage.removeItem('visitHistory');
                            setVisitHistory([]);
                        } catch (error) {
                            console.error('Error clearing history:', error);
                            Alert.alert('Error', 'Failed to clear history');
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatScheduledDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusDisplay = (status: string) => {
        switch (status) {
            case 'scheduled':
                return { icon: AlertCircle, color: '#f59e0b', text: 'Scheduled' };
            case 'confirmed':
                return { icon: Check,       color: '#10b981', text: 'Confirmed' };
            case 'completed':
                return { icon: Check,       color: '#14B8A6', text: 'Completed' };
            case 'cancelled':
                return { icon: X,           color: '#ef4444', text: 'Cancelled' };
            default:
                return { icon: AlertCircle, color: colors.textMuted, text: 'Unknown' };
        }
    };

    const viewPropertyDetail = (propertyId: string) => {
        router.push({
            pathname: '/property/productdetails',
            params: { id: propertyId },
        });
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadVisitHistory();
    };

    useEffect(() => {
        loadVisitHistory();
    }, []);

    const VisitItem = ({ visit }: { visit: VisitHistoryItem }) => {
        const statusDisplay = getStatusDisplay(visit.status);
        const StatusIcon = statusDisplay.icon;

        return (
            <View style={styles.visitItem}>
                <View style={styles.visitHeader}>
                    <View style={styles.visitTitleSection}>
                        <Text style={styles.visitTitle} numberOfLines={1}>
                            {visit.propertyTitle}
                        </Text>
                        <View style={styles.locationRow}>
                            <MapPin size={wp(3)} color={colors.textMuted} />
                            <Text style={styles.locationText} numberOfLines={1}>
                                {visit.propertyLocation}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.statusContainer}>
                        <StatusIcon size={wp(4)} color={statusDisplay.color} />
                        <Text style={[styles.statusText, { color: statusDisplay.color }]}>
                            {statusDisplay.text}
                        </Text>
                    </View>
                </View>

                <View style={styles.visitDetails}>
                    <View style={styles.visitDetailRow}>
                        <Calendar size={wp(4)} color="#14B8A6" />
                        <Text style={styles.visitDetailText}>
                            {formatDate(visit.selectedDate)} at {visit.selectedTimeSlot}
                        </Text>
                    </View>

                    <View style={styles.visitDetailRow}>
                        <Clock size={wp(4)} color={colors.textMuted} />
                        <Text style={styles.visitDetailText}>
                            Scheduled on {formatScheduledDate(visit.scheduledAt)}
                        </Text>
                    </View>
                </View>

                {visit.notes && (
                    <View style={styles.notesSection}>
                        <Text style={styles.notesLabel}>Notes:</Text>
                        <Text style={styles.notesText}>{visit.notes}</Text>
                    </View>
                )}

                <View style={styles.visitActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => viewPropertyDetail(visit.propertyId)}
                    >
                        <Eye size={wp(4)} color="#14B8A6" />
                        <Text style={styles.actionButtonText}>View Property</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => deleteVisit(visit.id)}
                    >
                        <Trash2 size={wp(4)} color="#ef4444" />
                        <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft size={wp(6)} color={colors.textSub} />
                </TouchableOpacity>

                <View style={styles.headerTitle}>
                    <Text style={styles.headerText}>Visit History</Text>
                    <Text style={styles.headerSubtext}>
                        {visitHistory.length} visit{visitHistory.length !== 1 ? 's' : ''} scheduled
                    </Text>
                </View>

                {visitHistory.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={clearAllHistory}
                    >
                        <Trash2 size={wp(5)} color="#ef4444" />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.textMuted}
                    />
                }
            >
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <Text style={styles.loadingText}>Loading visit history...</Text>
                    </View>
                ) : visitHistory.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Calendar size={wp(20)} color={colors.borderMid} />
                        <Text style={styles.emptyTitle}>No Visits Scheduled</Text>
                        <Text style={styles.emptyText}>
                            When you schedule property visits, they will appear here for easy tracking.
                        </Text>
                        <TouchableOpacity
                            style={styles.scheduleNewButton}
                            onPress={() => router.back()}
                        >
                            <Text style={styles.scheduleNewButtonText}>Schedule Your First Visit</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.historyList}>
                        {visitHistory.map((visit) => (
                            <VisitItem key={visit.id} visit={visit} />
                        ))}
                    </View>
                )}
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
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingTop: hp(8),
            paddingBottom: hp(2),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        backButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: c.surfaceAlt,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: wp(4),
        },
        headerTitle: {
            flex: 1,
        },
        headerText: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.3),
        },
        headerSubtext: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        clearButton: {
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: '#fef2f2',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#fecaca',
        },
        content: {
            flex: 1,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: hp(20),
        },
        loadingText: {
            fontSize: wp(4),
            color: c.textMuted,
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: wp(10),
            paddingTop: hp(15),
        },
        emptyTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
            marginTop: hp(3),
            marginBottom: hp(1),
        },
        emptyText: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp(6),
            marginBottom: hp(4),
        },
        scheduleNewButton: {
            backgroundColor: '#14B8A6',
            paddingHorizontal: wp(6),
            paddingVertical: hp(1.5),
            borderRadius: wp(6),
        },
        scheduleNewButtonText: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: '#fff',
        },
        historyList: {
            padding: wp(5),
            gap: hp(1.5),
        },
        visitItem: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            padding: wp(4),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
        },
        visitHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: hp(1.5),
        },
        visitTitleSection: {
            flex: 1,
            marginRight: wp(3),
        },
        visitTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
        },
        locationText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            flex: 1,
        },
        statusContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            backgroundColor: c.surfaceAlt,
            paddingHorizontal: wp(2),
            paddingVertical: hp(0.5),
            borderRadius: wp(3),
        },
        statusText: {
            fontSize: wp(3),
            fontWeight: '600',
        },
        visitDetails: {
            gap: hp(0.8),
            marginBottom: hp(1.5),
        },
        visitDetailRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
        },
        visitDetailText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        notesSection: {
            backgroundColor: c.surfaceAlt,
            padding: wp(3),
            borderRadius: wp(3),
            marginBottom: hp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        notesLabel: {
            fontSize: wp(3),
            fontWeight: '600',
            color: c.textMuted,
            marginBottom: hp(0.5),
        },
        notesText: {
            fontSize: wp(3.5),
            color: c.textSub,
            lineHeight: wp(5),
        },
        visitActions: {
            flexDirection: 'row',
            gap: wp(3),
        },
        actionButton: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0fdfa',
            borderRadius: wp(3),
            paddingVertical: hp(1.2),
            gap: wp(1.5),
            borderWidth: 1,
            borderColor: '#14B8A6',
        },
        actionButtonText: {
            fontSize: wp(3.5),
            fontWeight: '600',
            color: '#14B8A6',
        },
        deleteButton: {
            backgroundColor: '#fef2f2',
            borderColor: '#fecaca',
        },
        deleteButtonText: {
            color: '#ef4444',
        },
    });
}
