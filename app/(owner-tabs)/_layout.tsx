import { Tabs } from 'expo-router';
import { Home, Upload, User, Search, Building } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme } from '../context/ThemeContext';

export default function OwnerTabLayout() {
    const { colors } = useTheme();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.tabBg,
                    borderTopWidth: 1,
                    borderTopColor: colors.tabBorder,
                    height: hp('10%'),
                    paddingBottom: hp('2.5%'),
                    paddingTop: hp('1.2%'),
                },
                tabBarActiveTintColor: '#3B82F6',
                tabBarInactiveTintColor: colors.textMuted,
                tabBarLabelStyle: {
                    fontSize: wp('3%'),
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => <Home size={wp('5.5%')} color={color} />,
                }}
            />
            <Tabs.Screen
                name="search"
                options={{
                    title: 'Search',
                    tabBarIcon: ({ color }) => <Search size={wp('5.5%')} color={color} />,
                }}
            />
            <Tabs.Screen
                name="upload"
                options={{
                    title: 'Add Property',
                    tabBarIcon: ({ color }) => <Upload size={wp('5.5%')} color={color} />,
                }}
            />
            <Tabs.Screen
                name="listings"
                options={{
                    title: 'My Properties',
                    tabBarIcon: ({ color }) => <Building size={wp('5.5%')} color={color} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => <User size={wp('5.5%')} color={color} />,
                }}
            />
        </Tabs>
    );
}
