import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
  Modal,
  PanResponder,
  Animated,
  Share as RNShare,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Heart,
  Share as ShareIcon,
  Star,
  MapPin,
  Bed,
  Bath,
  Square,
  Car,
  Wifi,
  Shield,
  Calendar,
  DollarSign,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import PaymentModal from '../components/paynmentMethod';
import OwnerInfo from '../components/OwnerInfo';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const propertyImages = [
  'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/164522/pexels-photo-164522.jpeg?auto=compress&cs=tinysrgb&w=800',
];

// ─── Full-screen image viewer with pinch/pan/double-tap zoom ─────────────────

const ImageViewerModal = ({
  visible,
  images,
  initialIndex,
  onClose,
}: {
  visible: boolean;
  images: string[];
  initialIndex: number;
  onClose: () => void;
}) => {
  const [index, setIndex] = useState(initialIndex);

  // Animated values (RN built-in, no worklets)
  const scale      = useRef(new Animated.Value(1)).current;
  const offsetX    = useRef(new Animated.Value(0)).current;
  const offsetY    = useRef(new Animated.Value(0)).current;

  // Refs track "committed" values between gestures
  const baseScale  = useRef(1);
  const baseTx     = useRef(0);
  const baseTy     = useRef(0);
  const liveScale  = useRef(1);   // mirrors scale animated value
  const lastDist   = useRef(0);
  const lastTap    = useRef(0);
  const isPinching = useRef(false);

  const getDist = (t0: any, t1: any) => {
    const dx = t0.pageX - t1.pageX;
    const dy = t0.pageY - t1.pageY;
    return Math.hypot(dx, dy);
  };

  const resetZoom = () => {
    baseScale.current = 1;
    baseTx.current    = 0;
    baseTy.current    = 0;
    liveScale.current = 1;
    Animated.parallel([
      Animated.timing(scale,   { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.timing(offsetX, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(offsetY, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  const navigateTo = (next: number) => {
    baseScale.current = 1;
    baseTx.current    = 0;
    baseTy.current    = 0;
    liveScale.current = 1;
    scale.setValue(1);
    offsetX.setValue(0);
    offsetY.setValue(0);
    setIndex(next);
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,

      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length >= 2) {
          isPinching.current = true;
          lastDist.current   = getDist(touches[0], touches[1]);
        } else {
          // Double-tap detection
          const now = Date.now();
          if (now - lastTap.current < 300 && lastTap.current > 0) {
            lastTap.current = 0;
            if (liveScale.current > 1) {
              resetZoom();
            } else {
              liveScale.current = 2.5;
              baseScale.current = 2.5;
              Animated.timing(scale, { toValue: 2.5, duration: 200, useNativeDriver: true }).start();
            }
          } else {
            lastTap.current = now;
          }
        }
      },

      onPanResponderMove: (evt, gs) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length >= 2) {
          isPinching.current = true;
          const d = getDist(touches[0], touches[1]);
          if (lastDist.current > 0) {
            const newScale = Math.max(1, Math.min(5, liveScale.current * (d / lastDist.current)));
            liveScale.current = newScale;
            scale.setValue(newScale);
          }
          lastDist.current = d;
        } else if (liveScale.current > 1) {
          offsetX.setValue(baseTx.current + gs.dx);
          offsetY.setValue(baseTy.current + gs.dy);
        }
      },

      onPanResponderRelease: (_, gs) => {
        baseScale.current = liveScale.current;
        if (baseScale.current <= 1) {
          resetZoom();
        } else {
          if (!isPinching.current) {
            baseTx.current = baseTx.current + gs.dx;
            baseTy.current = baseTy.current + gs.dy;
          }
        }
        isPinching.current = false;
        lastDist.current   = 0;
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      navigateTo(initialIndex);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, initialIndex]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={viewerStyles.root}>

        {/* Header bar */}
        <View style={viewerStyles.header}>
          <TouchableOpacity style={viewerStyles.headerBtn} onPress={onClose}>
            <X size={wp(6)} color="#fff" />
          </TouchableOpacity>
          <View style={{ width: wp(10) }} />
        </View>

        {/* Zoomable image */}
        <Animated.View
          style={[
            viewerStyles.imageWrap,
            { transform: [{ scale }, { translateX: offsetX }, { translateY: offsetY }] },
          ]}
          {...responder.panHandlers}
        >
          <Image
            source={{ uri: images[index] }}
            style={viewerStyles.fullImage}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Bottom nav */}
        <View style={viewerStyles.footer}>
          <TouchableOpacity
            style={[viewerStyles.navBtn, index === 0 && viewerStyles.navBtnDisabled]}
            onPress={() => index > 0 && navigateTo(index - 1)}
            disabled={index === 0}
          >
            <ChevronLeft size={wp(6)} color="#fff" />
          </TouchableOpacity>

          <Text style={viewerStyles.counterLabel}>{index + 1} / {images.length}</Text>

          <TouchableOpacity
            style={[viewerStyles.navBtn, index === images.length - 1 && viewerStyles.navBtnDisabled]}
            onPress={() => index < images.length - 1 && navigateTo(index + 1)}
            disabled={index === images.length - 1}
          >
            <ChevronRight size={wp(6)} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={viewerStyles.hint}>Pinch or double-tap to zoom</Text>

      </View>
    </Modal>
  );
};

const viewerStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: hp(6),
    paddingHorizontal: wp(4),
    paddingBottom: hp(2),
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  headerBtn: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCounter: {
    color: '#fff',
    fontSize: wp(4),
    fontWeight: '600',
  },
  imageWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(10),
    marginBottom: hp(15),
  },
  fullImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.65,
  },
  footer: {
    position: 'absolute',
    bottom: hp(6),
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
  },
  navBtn: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  counterLabel: {
    color: '#fff',
    fontSize: wp(4),
    fontWeight: '600',
  },
  hint: {
    position: 'absolute',
    bottom: hp(2.5),
    alignSelf: 'center',
    color: 'rgba(255,255,255,0.5)',
    fontSize: wp(3),
  },
});

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite]               = useState(false);
  const [showPaymentModal, setShowPaymentModal]   = useState(false);

  const FAVORITES_KEY = '@meotech/favorites';
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [showViewer, setShowViewer]               = useState(false);
  const [viewerIndex, setViewerIndex]             = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const property = {
    id: parseInt(id as string),
    title: 'Modern Apartment in Downtown',
    location: 'Downtown, City Center',
    price: 1200,
    rating: 4.8,
    reviews: 24,
    bedrooms: 2,
    bathrooms: 2,
    area: 850,
    parking: 1,
    description: 'Beautiful modern apartment with stunning city views. This spacious 2-bedroom, 2-bathroom unit features high-end finishes, an open floor plan, and floor-to-ceiling windows. Located in the heart of downtown with easy access to restaurants, shopping, and public transportation.',
    amenities: ['WiFi', 'Parking', 'Pool', 'Gym', 'Security', 'AC'],
    owner: {
      name: 'John Smith',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
      responseTime: '1 hour',
      phoneNumber: '+233 550303575',
      whatsappNumber: '+233 550303575',
    },
  };

  // Load saved favorite state on mount
  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
      if (!raw) return;
      const list: { id: number }[] = JSON.parse(raw);
      setIsFavorite(list.some((p) => p.id === property.id));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleFavorite = async () => {
    const next = !isFavorite;
    setIsFavorite(next);
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    const list: object[] = raw ? JSON.parse(raw) : [];
    if (next) {
      const entry = {
        id: property.id,
        title: property.title,
        location: property.location,
        price: property.price,
        rating: property.rating,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        area: property.area,
        image: propertyImages[0],
        savedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...list.filter((p: any) => p.id !== property.id), entry]));
    } else {
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(list.filter((p: any) => p.id !== property.id)));
    }
  };

  const handleShare = async () => {
    try {
      await RNShare.share({
        title: property.title,
        message: `Check out this property on MeoTech!\n\n${property.title}\n📍 ${property.location}\n💰 GH₵${property.price}/mo\n⭐ ${property.rating} rating\n\nFind your perfect home on MeoTech Renting.`,
      });
    } catch {
      Alert.alert('Error', 'Could not open share sheet.');
    }
  };

  const handlePaymentComplete = () => {
    console.log('Payment completed');
  };

  const handleScheduleVisit = () => {
    router.push({
      pathname: '/schedule-visit',
      params: {
        propertyId: property.id.toString(),
        propertyTitle: property.title,
        propertyLocation: property.location,
      },
    });
  };

  const openViewer = (index: number) => {
    setViewerIndex(index);
    setShowViewer(true);
  };

  // Auto-scroll every 3.5 s; resets whenever the index changes
  useEffect(() => {
    if (showViewer) return;
    const timer = setInterval(() => {
      const next = (currentImageIndex + 1) % propertyImages.length;
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrentImageIndex(next);
    }, 3500);
    return () => clearInterval(timer);
  }, [currentImageIndex, showViewer]);

  const ImageGallery = () => (
    <View style={styles.imageGallery}>
      <FlatList
        ref={flatListRef}
        data={propertyImages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => {
          // currentImageIndex state is managed via onMomentumScrollEnd;
          // the useEffect above will restart cleanly after each scroll
        }}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
          setCurrentImageIndex(index);
        }}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => openViewer(index)}
          >
            <Image source={{ uri: item }} style={styles.propertyImage} />
          </TouchableOpacity>
        )}
        keyExtractor={(_, index) => index.toString()}
      />

      {/* Overlay controls */}
      <View style={styles.imageOverlay}>
        <View style={styles.imageHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={wp(6)} color="#fff" />
          </TouchableOpacity>

          <View style={styles.imageActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
              <ShareIcon size={wp(5)} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleToggleFavorite}
            >
              <Heart
                size={wp(5)}
                color={isFavorite ? '#ef4444' : '#fff'}
                fill={isFavorite ? '#ef4444' : 'transparent'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Zoom hint badge */}
        <View style={styles.zoomHintBadge}>
          <Text style={styles.zoomHintText}>Tap to zoom</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ImageGallery />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Property Header */}
        <View style={styles.propertyHeader}>
          <View style={styles.titleSection}>
            <Text style={styles.propertyTitle}>{property.title}</Text>
            <View style={styles.locationRow}>
              <MapPin size={wp(4)} color={colors.textMuted} />
              <Text style={styles.locationText}>{property.location}</Text>
            </View>
          </View>

          <View style={styles.ratingSection}>
            <View style={styles.ratingContainer}>
              <Star size={wp(4)} color="#fbbf24" fill="#fbbf24" />
              <Text style={styles.rating}>{property.rating}</Text>
              <Text style={styles.reviewCount}>({property.reviews})</Text>
            </View>
            <Text style={styles.price}>GH₵{property.price}/mo</Text>
          </View>
        </View>

        {/* Property Features */}
        <View style={styles.featuresSection}>
          <View style={styles.feature}>
            <Bed size={wp(5)} color="#14B8A6" />
            <Text style={styles.featureText}>{property.bedrooms} Beds</Text>
          </View>
          <View style={styles.feature}>
            <Bath size={wp(5)} color="#14B8A6" />
            <Text style={styles.featureText}>{property.bathrooms} Baths</Text>
          </View>
          <View style={styles.feature}>
            <Square size={wp(5)} color="#14B8A6" />
            <Text style={styles.featureText}>{property.area} sq ft</Text>
          </View>
          <View style={styles.feature}>
            <Car size={wp(5)} color="#14B8A6" />
            <Text style={styles.featureText}>{property.parking} Parking</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>

        {/* Amenities */}
        <View style={styles.amenitiesSection}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {property.amenities.map((amenity, index) => (
              <View key={index} style={styles.amenityItem}>
                <View style={styles.amenityIcon}>
                  {amenity === 'WiFi'     && <Wifi    size={wp(4)} color="#14B8A6" />}
                  {amenity === 'Parking'  && <Car     size={wp(4)} color="#14B8A6" />}
                  {amenity === 'Security' && <Shield  size={wp(4)} color="#14B8A6" />}
                  {!['WiFi', 'Parking', 'Security'].includes(amenity) &&
                    <View style={styles.defaultAmenityIcon} />
                  }
                </View>
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Owner Info */}
        <OwnerInfo owner={property.owner} />
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.scheduleButton} onPress={handleScheduleVisit}>
          <Calendar size={wp(5)} color="#14B8A6" />
          <Text style={styles.scheduleButtonText}>Schedule Visit</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.rentButton} onPress={() => setShowPaymentModal(true)}>
          <LinearGradient colors={['#14B8A6', '#10B981']} style={styles.rentButtonGradient}>
            <DollarSign size={wp(5)} color="#fff" />
            <Text style={styles.rentButtonText}>Rent Now</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        propertyPrice={property.price}
        selectedPaymentMethod={selectedPaymentMethod}
        onSelectPaymentMethod={setSelectedPaymentMethod}
        onPaymentComplete={handlePaymentComplete}
      />

      <ImageViewerModal
        visible={showViewer}
        images={propertyImages}
        initialIndex={viewerIndex}
        onClose={() => setShowViewer(false)}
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
    imageGallery: {
      height: hp(40),
      position: 'relative',
    },
    propertyImage: {
      width: SCREEN_WIDTH,
      height: hp(40),
      resizeMode: 'cover',
    },
    imageOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    imageHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: hp(8),
      paddingHorizontal: wp(5),
    },
    backButton: {
      width: wp(10),
      height: wp(10),
      borderRadius: wp(5),
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    imageActions: {
      flexDirection: 'row',
      gap: wp(3),
    },
    actionButton: {
      width: wp(10),
      height: wp(10),
      borderRadius: wp(5),
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    zoomHintBadge: {
      position: 'absolute',
      bottom: hp(2.5),
      right: wp(4),
      backgroundColor: 'rgba(0,0,0,0.5)',
      paddingHorizontal: wp(3),
      paddingVertical: hp(0.6),
      borderRadius: wp(4),
    },
    zoomHintText: {
      color: '#fff',
      fontSize: wp(2.8),
      fontWeight: '500',
    },
    content: {
      flex: 1,
      backgroundColor: c.bg,
    },
    propertyHeader: {
      backgroundColor: c.surface,
      padding: wp(5),
      borderBottomLeftRadius: wp(5),
      borderBottomRightRadius: wp(5),
    },
    titleSection: {
      marginBottom: hp(1.5),
    },
    propertyTitle: {
      fontSize: wp(6),
      fontWeight: 'bold',
      color: c.textSub,
      marginBottom: hp(1),
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: wp(1.5),
    },
    locationText: {
      fontSize: wp(4),
      color: c.textMuted,
    },
    ratingSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: wp(1),
    },
    rating: {
      fontSize: wp(4),
      fontWeight: '600',
      color: c.textSub,
    },
    reviewCount: {
      fontSize: wp(3.5),
      color: c.textMuted,
    },
    price: {
      fontSize: wp(6),
      fontWeight: 'bold',
      color: '#14B8A6',
    },
    featuresSection: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: c.surface,
      marginTop: hp(1.5),
      paddingVertical: hp(2.5),
      marginHorizontal: wp(5),
      borderRadius: wp(4),
      shadowColor: c.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    feature: {
      alignItems: 'center',
      gap: hp(1),
    },
    featureText: {
      fontSize: wp(3),
      fontWeight: '600',
      color: c.textMuted,
    },
    descriptionSection: {
      backgroundColor: c.surface,
      marginTop: hp(1.5),
      marginHorizontal: wp(5),
      borderRadius: wp(4),
      padding: wp(5),
      shadowColor: c.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    sectionTitle: {
      fontSize: wp(4.5),
      fontWeight: 'bold',
      color: c.textSub,
      marginBottom: hp(1.5),
    },
    description: {
      fontSize: wp(4),
      color: c.textMuted,
      lineHeight: wp(6),
    },
    amenitiesSection: {
      backgroundColor: c.surface,
      marginTop: hp(1.5),
      marginHorizontal: wp(5),
      borderRadius: wp(4),
      padding: wp(5),
      shadowColor: c.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    amenitiesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: wp(4),
    },
    amenityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f0fdfa',
      paddingHorizontal: wp(3),
      paddingVertical: hp(1),
      borderRadius: wp(5),
      gap: wp(2),
    },
    amenityIcon: {
      width: wp(5),
      height: wp(5),
      justifyContent: 'center',
      alignItems: 'center',
    },
    defaultAmenityIcon: {
      width: wp(4),
      height: wp(4),
      borderRadius: wp(2),
      backgroundColor: '#14B8A6',
    },
    amenityText: {
      fontSize: wp(3.5),
      fontWeight: '500',
      color: '#14B8A6',
    },
    bottomActions: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      backgroundColor: c.surface,
      paddingHorizontal: wp(5),
      paddingVertical: hp(2.5),
      paddingBottom: hp(5),
      gap: wp(3),
      borderTopWidth: 1,
      borderTopColor: c.border,
    },
    scheduleButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f0fdfa',
      borderRadius: wp(3),
      paddingVertical: hp(2),
      gap: wp(2),
      borderWidth: 1,
      borderColor: '#14B8A6',
    },
    scheduleButtonText: {
      fontSize: wp(4),
      fontWeight: 'bold',
      color: '#14B8A6',
    },
    rentButton: {
      flex: 1,
    },
    rentButtonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: hp(2),
      borderRadius: wp(3),
      gap: wp(2),
    },
    rentButtonText: {
      fontSize: wp(4),
      fontWeight: 'bold',
      color: '#fff',
    },
  });
}
