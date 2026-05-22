import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Eye, EyeOff, Mail, Lock, Home, Key } from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { useUserType } from '../context/UserTypeContext';

export default function SignInScreen() {
    const { role } = useLocalSearchParams<{ role: 'renter' | 'owner' }>();
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);
    const { setUserType } = useUserType();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const isRenter = role !== 'owner';
    const themeColor = isRenter ? '#14B8A6' : '#3B82F6';
    const gradientColors: [string, string] = isRenter
        ? ['#14B8A6', '#10B981']
        : ['#3B82F6', '#2563EB'];
    const roleLabel = isRenter ? 'Renter' : 'Property Owner';

    const validate = (): boolean => {
        const next: { email?: string; password?: string } = {};
        if (!email.trim()) {
            next.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            next.email = 'Enter a valid email address';
        }
        if (!password) {
            next.password = 'Password is required';
        } else if (password.length < 6) {
            next.password = 'Password must be at least 6 characters';
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSignIn = () => {
        if (!validate()) return;
        const resolvedRole = role ?? 'renter';
        setUserType(resolvedRole);
        router.replace(resolvedRole === 'owner' ? '/(owner-tabs)' : '/(renter-tabs)');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.flex}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header row */}
                    <View style={styles.headerRow}>
                        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                            <ArrowLeft size={wp(6)} color={colors.textSub} />
                        </TouchableOpacity>
                        <View style={[styles.roleBadge, { backgroundColor: themeColor }]}>
                            {isRenter
                                ? <Home size={wp(3.5)} color="#fff" />
                                : <Key size={wp(3.5)} color="#fff" />
                            }
                            <Text style={styles.roleBadgeText}>{roleLabel}</Text>
                        </View>
                    </View>

                    {/* Icon + titles */}
                    <View style={styles.logoArea}>
                        <LinearGradient colors={gradientColors} style={styles.logoCircle}>
                            {isRenter
                                ? <Home size={wp(10)} color="#fff" />
                                : <Key size={wp(10)} color="#fff" />
                            }
                        </LinearGradient>
                        <Text style={styles.title}>Welcome Back</Text>
                        <Text style={styles.subtitle}>
                            Sign in to your <Text style={{ color: themeColor, fontWeight: '700' }}>{roleLabel}</Text> account
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        {/* Email */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <View style={[styles.inputRow, errors.email ? styles.inputError : null]}>
                                <Mail size={wp(4.5)} color={errors.email ? '#ef4444' : colors.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your email"
                                    placeholderTextColor={colors.textFaint}
                                    value={email}
                                    onChangeText={(t) => {
                                        setEmail(t);
                                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                                    }}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                        </View>

                        {/* Password */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={[styles.inputRow, errors.password ? styles.inputError : null]}>
                                <Lock size={wp(4.5)} color={errors.password ? '#ef4444' : colors.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor={colors.textFaint}
                                    value={password}
                                    onChangeText={(t) => {
                                        setPassword(t);
                                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                                    }}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                                    {showPassword
                                        ? <EyeOff size={wp(4.5)} color={colors.textMuted} />
                                        : <Eye size={wp(4.5)} color={colors.textMuted} />
                                    }
                                </TouchableOpacity>
                            </View>
                            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                        </View>

                        {/* Forgot password */}
                        <TouchableOpacity style={styles.forgotRow}>
                            <Text style={[styles.forgotText, { color: themeColor }]}>Forgot Password?</Text>
                        </TouchableOpacity>

                        {/* Sign In button */}
                        <TouchableOpacity style={styles.submitButton} onPress={handleSignIn} activeOpacity={0.85}>
                            <LinearGradient colors={gradientColors} style={styles.submitGradient}>
                                <Text style={styles.submitText}>Sign In</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Create account */}
                        <View style={styles.switchRow}>
                            <Text style={styles.switchText}>Don't have an account?</Text>
                            <TouchableOpacity onPress={() => router.push(`/auth/sign-up?role=${role ?? 'renter'}`)}>
                                <Text style={[styles.switchLink, { color: themeColor }]}> Create Account</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Switch role */}
                        <TouchableOpacity
                            style={styles.switchRoleButton}
                            onPress={() => router.replace('/user-type-selection')}
                        >
                            <Text style={styles.switchRoleText}>
                                Not a {roleLabel}?{' '}
                                <Text style={{ color: themeColor, fontWeight: '600' }}>Switch Role</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        flex: { flex: 1 },
        container: {
            flex: 1,
            backgroundColor: c.bg,
        },
        scrollContent: {
            flexGrow: 1,
            paddingBottom: hp(4),
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(5),
            paddingTop: hp(1),
            paddingBottom: hp(2),
        },
        backButton: {
            padding: wp(2),
        },
        roleBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(1.5),
            paddingHorizontal: wp(3.5),
            paddingVertical: hp(0.8),
            borderRadius: wp(5),
        },
        roleBadgeText: {
            fontSize: wp(3),
            fontWeight: '700',
            color: '#fff',
        },
        logoArea: {
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingTop: hp(2),
            paddingBottom: hp(4),
        },
        logoCircle: {
            width: wp(22),
            height: wp(22),
            borderRadius: wp(11),
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp(2.5),
        },
        title: {
            fontSize: wp(7),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(1),
        },
        subtitle: {
            fontSize: wp(4),
            color: c.textMuted,
            textAlign: 'center',
            lineHeight: wp(6),
        },
        form: {
            paddingHorizontal: wp(5),
        },
        fieldGroup: {
            marginBottom: hp(2),
        },
        label: {
            fontSize: wp(3.8),
            fontWeight: '600',
            color: c.textSub,
            marginBottom: hp(0.8),
        },
        inputRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.inputBg,
            borderRadius: wp(3),
            paddingHorizontal: wp(4),
            paddingVertical: hp(1.6),
            gap: wp(3),
            borderWidth: 1.5,
            borderColor: c.border,
        },
        inputError: {
            borderColor: '#ef4444',
        },
        input: {
            flex: 1,
            fontSize: wp(4),
            color: c.textSub,
        },
        errorText: {
            fontSize: wp(3.2),
            color: '#ef4444',
            marginTop: hp(0.5),
            marginLeft: wp(1),
        },
        forgotRow: {
            alignItems: 'flex-end',
            marginBottom: hp(3),
            marginTop: hp(0.5),
        },
        forgotText: {
            fontSize: wp(3.5),
            fontWeight: '600',
        },
        submitButton: {
            borderRadius: wp(3),
            overflow: 'hidden',
            marginBottom: hp(3),
        },
        submitGradient: {
            paddingVertical: hp(2),
            alignItems: 'center',
        },
        submitText: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#fff',
        },
        divider: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: wp(3),
            marginBottom: hp(3),
        },
        dividerLine: {
            flex: 1,
            height: 1,
            backgroundColor: c.borderMid,
        },
        dividerText: {
            fontSize: wp(3.5),
            color: c.textMuted,
            fontWeight: '500',
        },
        switchRow: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: hp(2),
        },
        switchText: {
            fontSize: wp(3.8),
            color: c.textMuted,
        },
        switchLink: {
            fontSize: wp(3.8),
            fontWeight: '700',
        },
        switchRoleButton: {
            alignItems: 'center',
            paddingVertical: hp(1.5),
        },
        switchRoleText: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
    });
}
