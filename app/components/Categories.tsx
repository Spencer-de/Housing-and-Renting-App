// app/components/Categories.tsx

import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const categories = [
    { id: 1, name: 'Apartments', icon: '🏢', count: 45 },
    { id: 2, name: 'Houses', icon: '🏠', count: 32 },
    { id: 3, name: 'Studios', icon: '🏡', count: 28 },
    { id: 4, name: 'Condos', icon: '🏢', count: 19 },
    { id: 5, name: 'Villas', icon: '🏖️', count: 12 },
];

export default function Categories() {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const handleCategoryPress = (categoryName: string) => {
        router.push({
            pathname: '/category-view',
            params: { category: categoryName }
        });
    };

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category.id}
                        style={styles.categoryCard}
                        onPress={() => handleCategoryPress(category.name)}
                    >
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                        <Text style={styles.categoryName}>{category.name}</Text>
                        <Text style={styles.categoryCount}>{category.count} properties</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        section: {
            paddingHorizontal: wp('5%'),
            marginTop: hp('3%'),
        },
        sectionTitle: {
            fontSize: wp('5%'),
            fontWeight: 'bold',
            color: c.textSub,
        },
        categoriesContainer: {
            marginTop: hp('2%'),
        },
        categoryCard: {
            backgroundColor: c.surface,
            padding: wp('4%'),
            borderRadius: wp('3%'),
            marginRight: wp('3%'),
            alignItems: 'center',
            minWidth: wp('30%'),
            shadowColor: c.text,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        categoryIcon: {
            fontSize: wp('6%'),
            marginBottom: hp('1%'),
        },
        categoryName: {
            fontSize: wp('3.5%'),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp('0.5%'),
        },
        categoryCount: {
            fontSize: wp('3%'),
            color: c.textMuted,
        },
    });
}
