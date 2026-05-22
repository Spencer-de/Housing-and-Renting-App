import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserType = 'renter' | 'owner' | null;

interface UserTypeContextType {
    userType: UserType;
    setUserType: (type: UserType) => void;
    isLoading: boolean;
}

const UserTypeContext = createContext<UserTypeContextType | undefined>(undefined);

export const useUserType = () => {
    const context = useContext(UserTypeContext);
    if (context === undefined) {
        throw new Error('useUserType must be used within a UserTypeProvider');
    }
    return context;
};

export const UserTypeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [userType, setUserTypeState] = useState<UserType>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadUserType();
    }, []);

    const loadUserType = async () => {
        try {
            const storedUserType = await AsyncStorage.getItem('userType');
            if (storedUserType) {
                setUserTypeState(storedUserType as UserType);
            }
        } catch (error) {
            console.error('Error loading user type:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const setUserType = async (type: UserType) => {
        try {
            setUserTypeState(type);
            if (type) {
                await AsyncStorage.setItem('userType', type);
            } else {
                await AsyncStorage.removeItem('userType');
            }
        } catch (error) {
            console.error('Error saving user type:', error);
        }
    };

    return (
        <UserTypeContext.Provider value={{ userType, setUserType, isLoading }}>
            {children}
        </UserTypeContext.Provider>
    );
};