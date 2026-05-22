// app/profile/sold-properties.tsx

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
    TrendingUp,
    MapPin,
    Calendar,
    DollarSign,
    CheckCircle,
    Eye,
    Home,
    User,
    Tag,
    Download,
} from 'lucide-react-native';
import { router } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Asset } from 'expo-asset';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface SoldProperty {
    id: string;
    title: string;
    location: string;
    image: string;
    monthlyPrice: number;
    totalEarned: number;
    soldDate: string;
    leaseStart: string;
    leaseEnd: string;
    leaseDuration: string;
    tenantName: string;
    tenantEmail: string;
    bedrooms: number;
    bathrooms: number;
    daysOnMarket: number;
}

const mockSold: SoldProperty[] = [
    {
        id: '1',
        title: 'Modern Apartment in Downtown',
        location: 'Downtown, City Center',
        image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        monthlyPrice: 1200,
        totalEarned: 14400,
        soldDate: '2024-01-15',
        leaseStart: '2024-01-15',
        leaseEnd: '2025-01-14',
        leaseDuration: '12 months',
        tenantName: 'Sarah Johnson',
        tenantEmail: 'sarah.johnson@email.com',
        bedrooms: 2,
        bathrooms: 2,
        daysOnMarket: 8,
    },
    {
        id: '2',
        title: 'Sunny 3-Bedroom in East Legon',
        location: 'East Legon, Accra',
        image: 'https://images.pexels.com/photos/164522/pexels-photo-164522.jpeg?auto=compress&cs=tinysrgb&w=800',
        monthlyPrice: 2100,
        totalEarned: 25200,
        soldDate: '2023-09-01',
        leaseStart: '2023-09-01',
        leaseEnd: '2024-08-31',
        leaseDuration: '12 months',
        tenantName: 'Michael Ofori',
        tenantEmail: 'michael.ofori@email.com',
        bedrooms: 3,
        bathrooms: 2,
        daysOnMarket: 5,
    },
    {
        id: '3',
        title: 'Cozy Studio near Airport',
        location: 'Airport Residential, Accra',
        image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        monthlyPrice: 750,
        totalEarned: 4500,
        soldDate: '2023-06-20',
        leaseStart: '2023-06-20',
        leaseEnd: '2023-12-19',
        leaseDuration: '6 months',
        tenantName: 'Ama Asante',
        tenantEmail: 'ama.asante@email.com',
        bedrooms: 1,
        bathrooms: 1,
        daysOnMarket: 3,
    },
    {
        id: '4',
        title: 'Executive Suite at Ridge',
        location: 'Ridge, Accra',
        image: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
        monthlyPrice: 3200,
        totalEarned: 38400,
        soldDate: '2022-11-10',
        leaseStart: '2022-11-10',
        leaseEnd: '2023-11-09',
        leaseDuration: '12 months',
        tenantName: 'James Mensah',
        tenantEmail: 'james.mensah@email.com',
        bedrooms: 4,
        bathrooms: 3,
        daysOnMarket: 12,
    },
];

export default function SoldPropertiesScreen() {
    const [sortBy, setSortBy] = useState<'recent' | 'price'>('recent');
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const sorted = useMemo(() => {
        return [...mockSold].sort((a, b) =>
            sortBy === 'recent'
                ? new Date(b.soldDate).getTime() - new Date(a.soldDate).getTime()
                : b.totalEarned - a.totalEarned
        );
    }, [sortBy]);

    const totalRevenue = mockSold.reduce((s, p) => s + p.totalEarned, 0);
    const avgDays = Math.round(mockSold.reduce((s, p) => s + p.daysOnMarket, 0) / mockSold.length);

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const receiptId = (item: SoldProperty) =>
        `OWN-${item.soldDate.replace(/-/g, '')}-${item.id.padStart(3, '0')}`;

    const buildReceiptHTML = (item: SoldProperty, logoUri: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; background: #fff; padding: 40px; }

    /* Header */
    .header { background: linear-gradient(135deg, #1d4ed8, #3B82F6); border-radius: 12px; padding: 28px 32px; margin-bottom: 28px; display: flex; align-items: center; justify-content: space-between; }
    .header-left { display: flex; align-items: center; gap: 18px; }
    .logo { width: 56px; height: 56px; border-radius: 12px; background: #fff; padding: 6px; object-fit: contain; }
    .header-text h1 { font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 3px; }
    .header-text p  { font-size: 12px; color: rgba(255,255,255,0.85); }
    .badge { background: rgba(255,255,255,0.25); border-radius: 20px; padding: 5px 14px; font-size: 12px; font-weight: 600; color: #fff; white-space: nowrap; }

    /* Confirmation banner */
    .confirm-banner { display: flex; align-items: center; gap: 12px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 10px; padding: 14px 20px; margin-bottom: 24px; }
    .confirm-icon { font-size: 22px; }
    .confirm-title { font-size: 14px; font-weight: 700; color: #15803d; margin-bottom: 2px; }
    .confirm-sub   { font-size: 12px; color: #166534; }

    /* Sections */
    .section { background: #f8fafc; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .row:last-child { border-bottom: none; }
    .row-label { font-size: 13px; color: #64748b; }
    .row-value { font-size: 13px; font-weight: 600; color: #1e293b; }
    .row-value.highlight { color: #1d4ed8; }

    /* Tenant badge */
    .tenant-badge { display: inline-flex; align-items: center; gap: 6px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; color: #1d4ed8; }

    /* Earnings */
    .earnings { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
    .earnings-label { font-size: 13px; color: #3B82F6; margin-bottom: 4px; }
    .earnings-value { font-size: 28px; font-weight: 800; color: #1d4ed8; }
    .earnings-meta { text-align: right; }
    .earnings-meta p { font-size: 12px; color: #3B82F6; margin-bottom: 4px; }
    .earnings-meta strong { font-size: 14px; color: #1d4ed8; }

    /* Footer */
    .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 32px; padding-top: 20px; border-top: 1px dashed #e2e8f0; }
    .footer-logo { width: 32px; height: 32px; object-fit: contain; opacity: 0.5; margin-bottom: 8px; }
    .seal { display: inline-block; border: 2px solid #3B82F6; border-radius: 50%; width: 72px; height: 72px; line-height: 68px; text-align: center; color: #3B82F6; font-size: 10px; font-weight: 700; text-transform: uppercase; margin-bottom: 12px; letter-spacing: 0.5px; }
  </style>
</head>
<body>

  <!-- Header with logo -->
  <div class="header">
    <div class="header-left">
      <img class="logo" src="${logoUri}" alt="MeoTech logo" />
      <div class="header-text">
        <h1>Sale Confirmation</h1>
        <p>MeoTechRent — Owner Proof of Lease</p>
      </div>
    </div>
    <div class="badge">${receiptId(item)}</div>
  </div>

  <!-- Confirmation banner -->
  <div class="confirm-banner">
    <span class="confirm-icon">✅</span>
    <div>
      <div class="confirm-title">Property Successfully Leased</div>
      <div class="confirm-sub">This document confirms the lease agreement between you and the tenant below.</div>
    </div>
  </div>

  <!-- Property details -->
  <div class="section">
    <div class="section-title">Property Details</div>
    <div class="row"><span class="row-label">Property Name</span><span class="row-value">${item.title}</span></div>
    <div class="row"><span class="row-label">Location</span><span class="row-value">${item.location}</span></div>
    <div class="row"><span class="row-label">Configuration</span><span class="row-value">${item.bedrooms} Bedroom · ${item.bathrooms} Bathroom</span></div>
    <div class="row"><span class="row-label">Days on Market</span><span class="row-value">${item.daysOnMarket} days</span></div>
  </div>

  <!-- Tenant details -->
  <div class="section">
    <div class="section-title">Tenant Details</div>
    <div class="row">
      <span class="row-label">Full Name</span>
      <span class="row-value"><span class="tenant-badge">👤 ${item.tenantName}</span></span>
    </div>
    <div class="row"><span class="row-label">Email</span><span class="row-value highlight">${item.tenantEmail}</span></div>
  </div>

  <!-- Lease details -->
  <div class="section">
    <div class="section-title">Lease Agreement</div>
    <div class="row"><span class="row-label">Agreement Date</span><span class="row-value">${formatDate(item.soldDate)}</span></div>
    <div class="row"><span class="row-label">Lease Start</span><span class="row-value">${formatDate(item.leaseStart)}</span></div>
    <div class="row"><span class="row-label">Lease End</span><span class="row-value">${formatDate(item.leaseEnd)}</span></div>
    <div class="row"><span class="row-label">Duration</span><span class="row-value">${item.leaseDuration}</span></div>
    <div class="row"><span class="row-label">Monthly Rent</span><span class="row-value highlight">GH₵${item.monthlyPrice.toLocaleString()}</span></div>
    <div class="row"><span class="row-label">Receipt ID</span><span class="row-value">${receiptId(item)}</span></div>
    <div class="row"><span class="row-label">Issued On</span><span class="row-value">${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
  </div>

  <!-- Total earnings -->
  <div class="earnings">
    <div>
      <div class="earnings-label">Total Revenue Earned</div>
      <div class="earnings-value">GH₵${item.totalEarned.toLocaleString()}</div>
    </div>
    <div class="earnings-meta">
      <p>Lease Duration</p>
      <strong>${item.leaseDuration}</strong>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <img class="footer-logo" src="${logoUri}" alt="MeoTech" />
    <p>This is an official sale confirmation issued by MeoTechRent.</p>
    <p>This document serves as proof that <strong>${item.tenantName}</strong> has leased the above property.</p>
    <p style="margin-top:8px">For queries contact support@meotechrent.com · © ${new Date().getFullYear()} MeoTechRent</p>
  </div>

</body>
</html>`;

    const handleDownloadReceipt = async (item: SoldProperty) => {
        setDownloadingId(item.id);
        try {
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
                    dialogTitle: `Sale Confirmation ${receiptId(item)}`,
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

    const PropertyCard = ({ item }: { item: SoldProperty }) => {
        const isDownloading = downloadingId === item.id;
        return (
            <View style={styles.card}>
                {/* Image + overlay badges */}
                <View>
                    <Image source={{ uri: item.image }} style={styles.cardImage} />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.55)']}
                        style={styles.cardGradient}
                    />
                    <View style={styles.soldBadge}>
                        <CheckCircle size={wp(3.5)} color="#fff" />
                        <Text style={styles.soldBadgeText}>Sold</Text>
                    </View>
                    <View style={styles.daysChip}>
                        <Tag size={wp(3)} color="#3B82F6" />
                        <Text style={styles.daysChipText}>{item.daysOnMarket}d on market</Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    {/* Title + price */}
                    <View style={styles.cardTop}>
                        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                        <View style={styles.priceTag}>
                            <Text style={styles.priceTagText}>GH₵{item.monthlyPrice.toLocaleString()}/mo</Text>
                        </View>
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

                    {/* Tenant */}
                    <View style={styles.cardRow}>
                        <User size={wp(3.5)} color={colors.textMuted} />
                        <Text style={styles.cardMeta}>Rented by <Text style={styles.tenantName}>{item.tenantName}</Text></Text>
                    </View>

                    {/* Earnings box */}
                    <View style={styles.earningsBox}>
                        <View style={styles.earningsLeft}>
                            <DollarSign size={wp(5)} color="#3B82F6" />
                            <View>
                                <Text style={styles.earningsLabel}>Total Earned</Text>
                                <Text style={styles.earningsValue}>GH₵{item.totalEarned.toLocaleString()}</Text>
                            </View>
                        </View>
                        <View style={styles.earningsMeta}>
                            <View style={styles.cardRow}>
                                <Calendar size={wp(3.5)} color={colors.textMuted} />
                                <Text style={styles.cardMeta}>{formatDate(item.soldDate)}</Text>
                            </View>
                            <Text style={styles.leaseDuration}>{item.leaseDuration} lease</Text>
                        </View>
                    </View>

                    {/* Receipt ID */}
                    <View style={styles.receiptRow}>
                        <Text style={styles.receiptId}>{receiptId(item)}</Text>
                    </View>

                    {/* Actions */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.viewBtn}
                            onPress={() => router.push({ pathname: '/property/productdetails', params: { id: item.id } })}
                        >
                            <Eye size={wp(4)} color="#fff" />
                            <Text style={styles.viewBtnText}>View Property</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.receiptBtn, isDownloading && styles.receiptBtnDisabled]}
                            onPress={() => !isDownloading && handleDownloadReceipt(item)}
                            disabled={isDownloading}
                        >
                            {isDownloading
                                ? <ActivityIndicator size="small" color="#3B82F6" />
                                : <Download size={wp(4)} color="#3B82F6" />
                            }
                            <Text style={styles.receiptBtnText}>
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
            <LinearGradient colors={['#1d4ed8', '#3B82F6', '#60a5fa']} style={styles.hero}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ArrowLeft size={wp(5.5)} color="#fff" />
                </TouchableOpacity>
                <View style={styles.heroIcon}>
                    <TrendingUp size={wp(8)} color="#3B82F6" />
                </View>
                <Text style={styles.heroTitle}>Sold Properties</Text>
                <Text style={styles.heroSubtitle}>Your completed rental transactions</Text>

                <View style={styles.heroPills}>
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{mockSold.length}</Text>
                        <Text style={styles.pillLabel}>Properties</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>GH₵{(totalRevenue / 1000).toFixed(0)}k</Text>
                        <Text style={styles.pillLabel}>Revenue</Text>
                    </View>
                    <View style={styles.pillDivider} />
                    <View style={styles.pill}>
                        <Text style={styles.pillValue}>{avgDays}d</Text>
                        <Text style={styles.pillLabel}>Avg. Days</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Sort bar */}
            <View style={styles.sortBar}>
                <Text style={styles.sortLabel}>Sort by:</Text>
                <TouchableOpacity
                    style={[styles.sortChip, sortBy === 'recent' && styles.sortChipActive]}
                    onPress={() => setSortBy('recent')}
                >
                    <Text style={[styles.sortChipText, sortBy === 'recent' && styles.sortChipTextActive]}>Most Recent</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.sortChip, sortBy === 'price' && styles.sortChipActive]}
                    onPress={() => setSortBy('price')}
                >
                    <Text style={[styles.sortChipText, sortBy === 'price' && styles.sortChipTextActive]}>Highest Earned</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={sorted}
                keyExtractor={item => item.id}
                renderItem={({ item }) => <PropertyCard item={item} />}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
            />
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
        heroTitle: { fontSize: wp(5.5), fontWeight: '700', color: '#fff', marginBottom: hp(0.5) },
        heroSubtitle: { fontSize: wp(3.5), color: 'rgba(255,255,255,0.85)', marginBottom: hp(2.5) },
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

        // Sort bar
        sortBar: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(2),
            paddingHorizontal: wp(5),
            paddingVertical: hp(1.8),
            backgroundColor: c.surface,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        sortLabel: { fontSize: wp(3.5), color: c.textMuted, marginRight: wp(1) },
        sortChip: {
            paddingHorizontal: wp(3),
            paddingVertical: hp(0.7),
            borderRadius: wp(3),
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: c.borderMid,
        },
        sortChipActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
        sortChipText: { fontSize: wp(3.2), fontWeight: '600', color: c.textMuted },
        sortChipTextActive: { color: '#fff' },

        // List
        list: { padding: wp(5), gap: hp(2.5), paddingBottom: hp(5) },

        // Card
        card: {
            backgroundColor: c.surface,
            borderRadius: wp(4),
            overflow: 'hidden',
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.09,
            shadowRadius: 12,
            elevation: 4,
        },
        cardImage: { width: '100%', height: hp(22), resizeMode: 'cover' },
        cardGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: hp(10) },
        soldBadge: {
            position: 'absolute',
            top: hp(1.5),
            left: wp(3),
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            backgroundColor: '#10b981',
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.6),
            borderRadius: wp(4),
        },
        soldBadgeText: { fontSize: wp(3), fontWeight: '700', color: '#fff' },
        daysChip: {
            position: 'absolute',
            top: hp(1.5),
            right: wp(3),
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1),
            backgroundColor: '#fff',
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.6),
            borderRadius: wp(4),
        },
        daysChipText: { fontSize: wp(3), fontWeight: '600', color: '#3B82F6' },
        cardBody: { padding: wp(4) },
        cardTop: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: hp(1),
            gap: wp(2),
        },
        cardTitle: { fontSize: wp(4.2), fontWeight: '700', color: c.textSub, flex: 1 },
        priceTag: {
            backgroundColor: '#eff6ff',
            paddingHorizontal: wp(2.5),
            paddingVertical: hp(0.5),
            borderRadius: wp(2),
            borderWidth: 1,
            borderColor: '#bfdbfe',
        },
        priceTagText: { fontSize: wp(3), fontWeight: '700', color: '#3B82F6' },
        cardRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1.5),
            marginBottom: hp(0.6),
        },
        cardMeta: { fontSize: wp(3.5), color: c.textMuted },
        tenantName: { fontWeight: '600', color: c.textSub },
        earningsBox: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#eff6ff',
            borderRadius: wp(3),
            padding: wp(3.5),
            marginTop: hp(1.2),
            marginBottom: hp(1),
            borderWidth: 1,
            borderColor: '#bfdbfe',
        },
        earningsLeft: { flexDirection: 'row', alignItems: 'center', gap: wp(2) },
        earningsLabel: { fontSize: wp(3), color: '#3B82F6', marginBottom: 2 },
        earningsValue: { fontSize: wp(4.5), fontWeight: '700', color: '#1d4ed8' },
        earningsMeta: { alignItems: 'flex-end' },
        leaseDuration: { fontSize: wp(3.2), color: '#3B82F6', fontWeight: '600', marginTop: hp(0.3) },
        receiptRow: { marginBottom: hp(1.2) },
        receiptId: { fontSize: wp(3), color: c.textFaint, fontFamily: 'monospace' },
        actions: { flexDirection: 'row', gap: wp(2.5) },
        viewBtn: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#3B82F6',
            borderRadius: wp(3),
            paddingVertical: hp(1.5),
            gap: wp(2),
        },
        viewBtnText: { fontSize: wp(3.8), fontWeight: '700', color: '#fff' },
        receiptBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#eff6ff',
            borderRadius: wp(3),
            paddingVertical: hp(1.5),
            paddingHorizontal: wp(4),
            gap: wp(1.5),
            borderWidth: 1,
            borderColor: '#bfdbfe',
        },
        receiptBtnDisabled: { opacity: 0.55 },
        receiptBtnText: { fontSize: wp(3.5), fontWeight: '600', color: '#3B82F6' },
    });
}
