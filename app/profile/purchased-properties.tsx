// app/profile/purchased-properties.tsx

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    FlatList,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    ShoppingBag,
    MapPin,
    Calendar,
    Clock,
    CheckCircle,
    AlertCircle,
    Eye,
    Download,
    Home,
} from 'lucide-react-native';
import { router } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Asset } from 'expo-asset';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface PurchasedProperty {
    id: string;
    title: string;
    location: string;
    image: string;
    price: number;
    purchaseDate: string;
    leaseEnd: string;
    status: 'active' | 'expired' | 'upcoming';
    receiptId: string;
    bedrooms: number;
    bathrooms: number;
}

const mockPurchases: PurchasedProperty[] = [
    {
        id: '1',
        title: 'Modern Apartment in Downtown',
        location: 'Downtown, City Center',
        image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        price: 1200,
        purchaseDate: '2024-01-15',
        leaseEnd: '2025-01-14',
        status: 'active',
        receiptId: 'RCP-20240115-001',
        bedrooms: 2,
        bathrooms: 2,
    },
    {
        id: '2',
        title: 'Cozy Studio near University',
        location: 'East Campus District',
        image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        price: 650,
        purchaseDate: '2023-06-01',
        leaseEnd: '2024-05-31',
        status: 'expired',
        receiptId: 'RCP-20230601-002',
        bedrooms: 1,
        bathrooms: 1,
    },
    {
        id: '3',
        title: 'Luxury Villa with Pool',
        location: 'North Hills, Accra',
        image: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
        price: 3500,
        purchaseDate: '2025-02-01',
        leaseEnd: '2026-01-31',
        status: 'upcoming',
        receiptId: 'RCP-20250201-003',
        bedrooms: 4,
        bathrooms: 3,
    },
];

const statusConfig = {
    active:   { label: 'Active',    color: '#10b981', bg: '#d1fae5', icon: CheckCircle },
    expired:  { label: 'Expired',   color: '#ef4444', bg: '#fee2e2', icon: AlertCircle },
    upcoming: { label: 'Upcoming',  color: '#f59e0b', bg: '#fef3c7', icon: Clock },
};

export default function PurchasedPropertiesScreen() {
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'expired'>('all');
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const filtered = useMemo(() => {
        if (activeTab === 'all') return mockPurchases;
        if (activeTab === 'active') return mockPurchases.filter(p => p.status === 'active' || p.status === 'upcoming');
        return mockPurchases.filter(p => p.status === 'expired');
    }, [activeTab]);

    const totalSpent = mockPurchases.reduce((sum, p) => sum + p.price * 12, 0);
    const activeCount = mockPurchases.filter(p => p.status === 'active').length;

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const buildReceiptHTML = (item: PurchasedProperty, logoUri: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; background: #fff; padding: 40px; }
    .header { background: linear-gradient(135deg, #0d9488, #14B8A6); border-radius: 12px; padding: 28px 32px; margin-bottom: 32px; display: flex; align-items: center; justify-content: space-between; }
    .header-left { display: flex; align-items: center; gap: 18px; }
    .logo { width: 56px; height: 56px; border-radius: 12px; background: #fff; padding: 6px; object-fit: contain; }
    .header-text h1 { font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 3px; }
    .header-text p  { font-size: 12px; color: rgba(255,255,255,0.85); }
    .badge { background: rgba(255,255,255,0.25); border-radius: 20px; padding: 5px 14px; font-size: 12px; font-weight: 600; color: #fff; white-space: nowrap; }
    .section { background: #f8fafc; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .row:last-child { border-bottom: none; }
    .row-label { font-size: 13px; color: #64748b; }
    .row-value { font-size: 13px; font-weight: 600; color: #1e293b; }
    .total-row { background: #f0fdfa; border-radius: 10px; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border: 1px solid #99f6e4; }
    .total-label { font-size: 15px; font-weight: 600; color: #0d9488; }
    .total-value { font-size: 22px; font-weight: 800; color: #0d9488; }
    .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 32px; padding-top: 20px; border-top: 1px dashed #e2e8f0; }
    .footer-logo { width: 32px; height: 32px; object-fit: contain; opacity: 0.5; margin-bottom: 8px; }
    .status-pill { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
      background: ${ item.status === 'active' ? '#d1fae5' : item.status === 'expired' ? '#fee2e2' : '#fef3c7' };
      color: ${ item.status === 'active' ? '#059669' : item.status === 'expired' ? '#dc2626' : '#d97706' }; }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <img class="logo" src="${logoUri}" alt="MeoTech logo" />
      <div class="header-text">
        <h1>Rental Receipt</h1>
        <p>MeoTechRent — Official Lease Confirmation</p>
      </div>
    </div>
    <div class="badge">${item.receiptId}</div>
  </div>

  <div class="section">
    <div class="section-title">Property Details</div>
    <div class="row"><span class="row-label">Property</span><span class="row-value">${item.title}</span></div>
    <div class="row"><span class="row-label">Location</span><span class="row-value">${item.location}</span></div>
    <div class="row"><span class="row-label">Bedrooms</span><span class="row-value">${item.bedrooms} bed · ${item.bathrooms} bath</span></div>
    <div class="row"><span class="row-label">Status</span><span class="row-value"><span class="status-pill">${statusConfig[item.status].label}</span></span></div>
  </div>

  <div class="section">
    <div class="section-title">Lease Details</div>
    <div class="row"><span class="row-label">Start Date</span><span class="row-value">${formatDate(item.purchaseDate)}</span></div>
    <div class="row"><span class="row-label">End Date</span><span class="row-value">${formatDate(item.leaseEnd)}</span></div>
    <div class="row"><span class="row-label">Monthly Rent</span><span class="row-value">GH₵${item.price.toLocaleString()}</span></div>
    <div class="row"><span class="row-label">Receipt ID</span><span class="row-value">${item.receiptId}</span></div>
    <div class="row"><span class="row-label">Issued On</span><span class="row-value">${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
  </div>

  <div class="total-row">
    <span class="total-label">Total Paid (Annual)</span>
    <span class="total-value">GH₵${(item.price * 12).toLocaleString()}</span>
  </div>

  <div class="footer">
    <img class="footer-logo" src="${logoUri}" alt="MeoTech" />
    <p>This is an official receipt issued by MeoTechRent.</p>
    <p>For queries contact support@meotechrent.com</p>
    <p style="margin-top:8px">© ${new Date().getFullYear()} MeoTechRent. All rights reserved.</p>
  </div>
</body>
</html>`;

    const handleDownloadReceipt = async (item: PurchasedProperty) => {
        setDownloadingId(item.id);
        try {
            // Resolve the bundled asset to a local file:// URI
            const [asset] = await Asset.loadAsync(require('../../assets/images/MeoTech.png'));
            const logoUri = asset.localUri ?? asset.uri;

            const { uri } = await Print.printToFileAsync({
                html: buildReceiptHTML(item, logoUri),
                base64: false,
            });

            const canShare = await Sharing.isAvailableAsync();
            if (canShare) {
                await Sharing.shareAsync(uri, {
                    mimeType: 'application/pdf',
                    dialogTitle: `Receipt ${item.receiptId}`,
                    UTI: 'com.adobe.pdf',
                });
            } else {
                Alert.alert('Saved', `Receipt saved to:\n${uri}`);
            }
        } catch {
            Alert.alert('Error', 'Could not generate receipt. Please try again.');
        } finally {
            setDownloadingId(null);
        }
    };

    const PropertyCard = ({ item }: { item: PurchasedProperty }) => {
        const cfg = statusConfig[item.status];
        const StatusIcon = cfg.icon;
        const isDownloading = downloadingId === item.id;
        return (
            <View style={styles.card}>
                <Image source={{ uri: item.image }} style={styles.cardImage} />

                {/* Status badge over image */}
                <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                    <StatusIcon size={wp(3.5)} color={cfg.color} />
                    <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>

                <View style={styles.cardBody}>
                    {/* Title + price */}
                    <View style={styles.cardTop}>
                        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.cardPrice}>GH₵{item.price.toLocaleString()}<Text style={styles.cardPriceSub}>/mo</Text></Text>
                    </View>

                    {/* Location */}
                    <View style={styles.cardRow}>
                        <MapPin size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.cardMeta} numberOfLines={1}>{item.location}</Text>
                    </View>

                    {/* Bed/bath */}
                    <View style={styles.cardRow}>
                        <Home size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.cardMeta}>{item.bedrooms} bed · {item.bathrooms} bath</Text>
                    </View>

                    {/* Dates */}
                    <View style={styles.datesRow}>
                        <View style={styles.dateBlock}>
                            <Text style={styles.dateLabel}>Purchased</Text>
                            <Text style={styles.dateValue}>{formatDate(item.purchaseDate)}</Text>
                        </View>
                        <View style={styles.dateDivider} />
                        <View style={styles.dateBlock}>
                            <Text style={styles.dateLabel}>Lease Ends</Text>
                            <Text style={styles.dateValue}>{formatDate(item.leaseEnd)}</Text>
                        </View>
                    </View>

                    {/* Receipt ID */}
                    <View style={styles.receiptRow}>
                        <Text style={styles.receiptId}>{item.receiptId}</Text>
                    </View>

                    {/* Actions */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.actionPrimary}
                            onPress={() => router.push({ pathname: '/property/productdetails', params: { id: item.id } })}
                        >
                            <Eye size={wp(4)} color="#14B8A6" />
                            <Text style={styles.actionPrimaryText}>View Property</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionSecondary, isDownloading && styles.actionDisabled]}
                            onPress={() => !isDownloading && handleDownloadReceipt(item)}
                            disabled={isDownloading}
                        >
                            {isDownloading ? (
                                <ActivityIndicator size="small" color={colors.textMuted} />
                            ) : (
                                <Download size={wp(4)} color={colors.textMuted} />
                            )}
                            <Text style={styles.actionSecondaryText}>
                                {isDownloading ? 'Generating…' : 'Receipt'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Hero */}
            <LinearGradient colors={['#0d9488', '#14B8A6', '#2dd4bf']} style={styles.hero}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ArrowLeft size={wp(5.5)} color="#fff" />
                </TouchableOpacity>
                <View style={styles.heroIcon}>
                    <ShoppingBag size={wp(8)} color="#14B8A6" />
                </View>
                <Text style={styles.heroTitle}>Purchased Properties</Text>
                <Text style={styles.heroSubtitle}>Your rental history & active leases</Text>

                {/* Summary pills */}
                <View style={styles.heroPills}>
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{mockPurchases.length}</Text>
                        <Text style={styles.pillLabel}>Total</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{activeCount}</Text>
                        <Text style={styles.pillLabel}>Active</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>GH₵{(totalSpent / 1000).toFixed(0)}k</Text>
                        <Text style={styles.pillLabel}>Total Paid</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Tab bar */}
            <View style={styles.tabBar}>
                {(['all', 'active', 'expired'] as const).map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.tabActive]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            {filtered.length === 0 ? (
                <View style={styles.empty}>
                    <ShoppingBag size={wp(16)} color={colors.borderMid} />
                    <Text style={styles.emptyTitle}>No properties found</Text>
                    <Text style={styles.emptyText}>Properties in this category will appear here.</Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => <PropertyCard item={item} />}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container: { flex: 1, backgroundColor: c.bg },

        // Hero
        hero: {
            paddingTop: hp(7),
            paddingBottom: hp(3.5),
            paddingHorizontal: wp(5),
            alignItems: 'center',
        },
        backBtn: {
            position: 'absolute',
            top: hp(7),
            left: wp(5),
            width: wp(10),
            height: wp(10),
            borderRadius: wp(5),
            backgroundColor: 'rgba(255,255,255,0.2)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        heroIcon: {
            width: wp(18),
            height: wp(18),
            borderRadius: wp(9),
            backgroundColor: '#fff',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp(1.5),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 10,
            elevation: 6,
        },
        heroTitle: {
            fontSize: wp(5.5),
            fontWeight: '700',
            color: '#fff',
            marginBottom: hp(0.5),
        },
        heroSubtitle: {
            fontSize: wp(3.5),
            color: 'rgba(255,255,255,0.85)',
            marginBottom: hp(2.5),
        },
        heroPills: {
            flexDirection: 'row',
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: wp(4),
            paddingVertical: hp(1.5),
            paddingHorizontal: wp(6),
            gap: wp(4),
            alignItems: 'center',
        },
        pill: { alignItems: 'center' },
        pillValue: { fontSize: wp(4.5), fontWeight: '700', color: '#fff' },
        pillLabel: { fontSize: wp(3), color: 'rgba(255,255,255,0.8)', marginTop: 2 },
        pillDivider: { width: 1, height: hp(4), backgroundColor: 'rgba(255,255,255,0.35)' },

        // Tabs
        tabBar: {
            flexDirection: 'row',
            backgroundColor: c.surface,
            marginHorizontal: wp(5),
            marginTop: hp(2),
            marginBottom: hp(1.5),
            borderRadius: wp(3),
            padding: wp(1),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        tab: {
            flex: 1,
            paddingVertical: hp(1.2),
            alignItems: 'center',
            borderRadius: wp(2.5),
        },
        tabActive: { backgroundColor: '#14B8A6' },
        tabText: { fontSize: wp(3.5), fontWeight: '600', color: c.textMuted },
        tabTextActive: { color: '#fff' },

        // List
        list: { paddingHorizontal: wp(5), paddingBottom: hp(4), gap: hp(2) },

        // Card
        card: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
        },
        cardImage: { width: '100%', height: hp(22), resizeMode: 'cover' },
        statusBadge: {
            position: 'absolute',
            top: hp(1.5),
            right: wp(3),
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.6),
            borderRadius: wp(4),
        },
        statusText: { fontSize: wp(3), fontWeight: '700' },
        cardBody: { padding: wp(4) },
        cardTop: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: hp(1),
        },
        cardTitle: { fontSize: wp(4.2), fontWeight: '700', color: c.textSub, flex: 1, marginRight: wp(2) },
        cardPrice: { fontSize: wp(4.5), fontWeight: '700', color: '#14B8A6' },
        cardPriceSub: { fontSize: wp(3), fontWeight: '400', color: c.textMuted },
        cardRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1.5),
            marginBottom: hp(0.6),
        },
        cardMeta: { fontSize: wp(3.5), color: c.textMuted },
        datesRow: {
            flexDirection: 'row',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(3),
            marginTop: hp(1.2),
            marginBottom: hp(1),
            alignItems: 'center',
        },
        dateBlock: { flex: 1, alignItems: 'center' },
        dateLabel: { fontSize: wp(2.8), color: c.textFaint, marginBottom: 2 },
        dateValue: { fontSize: wp(3.2), fontWeight: '600', color: c.textSub },
        dateDivider: { width: 1, height: hp(3.5), backgroundColor: c.border, marginHorizontal: wp(2) },
        receiptRow: { marginBottom: hp(1.2) },
        receiptId: { fontSize: wp(3), color: c.textFaint, fontFamily: 'monospace' },
        actions: { flexDirection: 'row', gap: wp(2.5) },
        actionPrimary: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0fdfa',
            borderRadius: wp(3),
            paddingVertical: hp(1.3),
            gap: wp(1.5),
            borderWidth: 1,
            borderColor: '#14B8A6',
        },
        actionPrimaryText: { fontSize: wp(3.5), fontWeight: '600', color: '#14B8A6' },
        actionSecondary: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            paddingVertical: hp(1.3),
            paddingHorizontal: wp(4),
            gap: wp(1.5),
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        actionDisabled: {
            opacity: 0.55,
        },
        actionSecondaryText: { fontSize: wp(3.5), fontWeight: '600', color: c.textMuted },

        // Empty
        empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: hp(10) },
        emptyTitle: { fontSize: wp(4.5), fontWeight: '700', color: c.textSub, marginTop: hp(2), marginBottom: hp(1) },
        emptyText: { fontSize: wp(3.8), color: c.textMuted, textAlign: 'center', paddingHorizontal: wp(10) },
    });
}
