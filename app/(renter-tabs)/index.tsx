import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import Header from '../components/Greetings';
import Categories from '../components/Categories';
import FeaturedProperties from '../components/FeaturedProperties';
import RecentProperties from '../components/RecentProperties';
import { featuredProperties } from '../data/Properties';
import { useTheme } from '../context/ThemeContext';

export default function RenterHomeScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [favorites, setFavorites] = useState<number[]>([]);
    const { colors } = useTheme();

    const toggleFavorite = (propertyId: number) => {
        setFavorites(prev =>
            prev.includes(propertyId)
                ? prev.filter(id => id !== propertyId)
                : [...prev, propertyId]
        );
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} showsVerticalScrollIndicator={false}>
            <Header
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                userType="renter"
            />
            <Categories />
            <FeaturedProperties
                properties={featuredProperties}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
            />
            <RecentProperties
                properties={featuredProperties}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
            />
        </ScrollView>
    );
}
