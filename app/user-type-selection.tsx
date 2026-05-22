import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Home, Key, ArrowRight } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from './context/ThemeContext';

export default function UserTypeSelection() {
  const [selectedType, setSelectedType] = useState<'renter' | 'owner' | null>(null);
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const handleContinue = () => {
    if (selectedType) {
      router.push(`/auth/sign-in?role=${selectedType}`);
    }
  };

  const bgGradient: [string, string] = isDark
    ? ['#0f172a', '#1e293b']
    : ['#f8fafc', '#e2e8f0'];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={bgGradient}
        style={styles.background}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Welcome to MeoTech Rents</Text>
        <Text style={styles.subtitle}>Choose how you'd like to use our platform</Text>
      </View>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[
            styles.optionCard,
            selectedType === 'renter' && { borderColor: '#14B8A6' },
          ]}
          onPress={() => setSelectedType('renter')}
        >
          <Image
            source={{
              uri: 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=800'
            }}
            style={styles.cardImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.cardOverlay}
          />

          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#14B8A6' }]}>
              <Home size={wp(7)} color="#fff" />
            </View>
            <Text style={styles.cardTitle}>I'm Looking to Rent</Text>
            <Text style={styles.cardDescription}>
              Browse and rent beautiful properties in your desired location
            </Text>
          </View>

          {selectedType === 'renter' && (
            <View style={styles.selectedIndicator}>
              <LinearGradient
                colors={['#14B8A6', '#10B981']}
                style={styles.selectedBadge}
              >
                <Text style={styles.selectedText}>Selected</Text>
              </LinearGradient>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.optionCard,
            selectedType === 'owner' && { borderColor: '#3B82F6' },
          ]}
          onPress={() => setSelectedType('owner')}
        >
          <Image
            source={{
              uri: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800'
            }}
            style={styles.cardImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.cardOverlay}
          />

          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#3B82F6' }]}>
              <Key size={wp(7)} color="#fff" />
            </View>
            <Text style={styles.cardTitle}>I'm a Property Owner</Text>
            <Text style={styles.cardDescription}>
              List and manage your properties to connect with potential renters
            </Text>
          </View>

          {selectedType === 'owner' && (
            <View style={styles.selectedIndicator}>
              <LinearGradient
                colors={['#3B82F6', '#2563EB']}
                style={styles.selectedBadge}
              >
                <Text style={styles.selectedText}>Selected</Text>
              </LinearGradient>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedType && styles.disabledButton,
          ]}
          onPress={handleContinue}
          disabled={!selectedType}
        >
          <LinearGradient
            colors={
              selectedType === 'renter'
                ? ['#14B8A6', '#10B981']
                : selectedType === 'owner'
                ? ['#3B82F6', '#2563EB']
                : ['#e2e8f0', '#cbd5e1']
            }
            style={styles.continueButtonGradient}
          >
            <Text
              style={[
                styles.continueButtonText,
                !selectedType && styles.disabledButtonText,
              ]}
            >
              Continue
            </Text>
            <ArrowRight
              size={wp(5)}
              color={selectedType ? '#fff' : '#64748b'}
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function getStyles(c: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.bg,
    },
    background: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    header: {
      paddingTop: hp(10),
      paddingHorizontal: wp(5),
      alignItems: 'center',
      marginBottom: hp(5),
    },
    title: {
      fontSize: wp(8),
      fontWeight: 'bold',
      color: c.textSub,
      textAlign: 'center',
      marginBottom: hp(1.5),
    },
    subtitle: {
      fontSize: wp(4),
      color: c.textMuted,
      textAlign: 'center',
      lineHeight: wp(6),
    },
    optionsContainer: {
      flex: 1,
      paddingHorizontal: wp(5),
      gap: hp(2.5),
    },
    optionCard: {
      height: hp(25),
      borderRadius: wp(5),
      overflow: 'hidden',
      position: 'relative',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    cardImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    cardOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '100%',
    },
    cardContent: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: wp(5),
    },
    iconContainer: {
      width: wp(14),
      height: wp(14),
      borderRadius: wp(7),
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: hp(1.5),
    },
    cardTitle: {
      fontSize: wp(5),
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: hp(1),
    },
    cardDescription: {
      fontSize: wp(3.5),
      color: '#f1f5f9',
      lineHeight: wp(5),
    },
    selectedIndicator: {
      position: 'absolute',
      top: wp(3),
      right: wp(3),
    },
    selectedBadge: {
      paddingHorizontal: wp(3),
      paddingVertical: hp(0.8),
      borderRadius: wp(3),
    },
    selectedText: {
      fontSize: wp(3),
      fontWeight: '600',
      color: '#fff',
    },
    bottomContainer: {
      paddingHorizontal: wp(5),
      paddingBottom: hp(5),
    },
    continueButton: {
      width: '100%',
    },
    continueButtonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: hp(2),
      borderRadius: wp(3),
      gap: wp(2),
    },
    continueButtonText: {
      fontSize: wp(4.5),
      fontWeight: 'bold',
      color: '#fff',
    },
    disabledButton: {
      opacity: 0.6,
    },
    disabledButtonText: {
      color: c.textMuted,
    },
  });
}
