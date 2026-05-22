//paynmentMethod.tsx

import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    X,
    CreditCard,
    Smartphone,
} from 'lucide-react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

interface PaymentMethod {
    id: string;
    name: string;
    description: string;
    icon: any;
    color: string;
}

interface PaymentModalProps {
    visible: boolean;
    onClose: () => void;
    propertyPrice: number;
    selectedPaymentMethod: string;
    onSelectPaymentMethod: (methodId: string) => void;
    onPaymentComplete: () => void;
}

const paymentMethods: PaymentMethod[] = [
    {
        id: 'card',
        name: 'Credit/Debit Card',
        description: 'Visa, Mastercard',
        icon: CreditCard,
        color: '#3B82F6',
    },
    {
        id: 'momo',
        name: 'Mobile Money',
        description: 'MTN, Vodafone, AirtelTigo',
        icon: Smartphone,
        color: '#14B8A6',
    },
];

export default function PaymentModal({
    visible,
    onClose,
    propertyPrice,
    selectedPaymentMethod,
    onSelectPaymentMethod,
    onPaymentComplete,
}: PaymentModalProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);
    const totalAmount = propertyPrice * 2 + 50;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Select Payment Method</Text>
                    <TouchableOpacity onPress={onClose}>
                        <X size={wp(6)} color={colors.textMuted} />
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalContent}>
                    <View style={styles.paymentSummary}>
                        <Text style={styles.paymentSummaryTitle}>Payment Summary</Text>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Monthly Rent</Text>
                            <Text style={styles.summaryValue}>GH₵{propertyPrice}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Security Deposit</Text>
                            <Text style={styles.summaryValue}>GH₵{propertyPrice}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Application Fee</Text>
                            <Text style={styles.summaryValue}>GH₵50</Text>
                        </View>
                        <View style={[styles.summaryRow, styles.summaryTotal]}>
                            <Text style={styles.summaryTotalLabel}>Total Due</Text>
                            <Text style={styles.summaryTotalValue}>GH₵{totalAmount}</Text>
                        </View>
                    </View>

                    <View style={styles.paymentMethods}>
                        <Text style={styles.paymentMethodsTitle}>Payment Methods</Text>
                        {paymentMethods.map((method) => (
                            <TouchableOpacity
                                key={method.id}
                                style={[
                                    styles.paymentMethod,
                                    selectedPaymentMethod === method.id && styles.selectedPaymentMethod,
                                ]}
                                onPress={() => onSelectPaymentMethod(method.id)}
                            >
                                <View style={[styles.paymentMethodIcon, { backgroundColor: method.color }]}>
                                    <method.icon size={wp(6)} color="#fff" />
                                </View>
                                <View style={styles.paymentMethodInfo}>
                                    <Text style={styles.paymentMethodName}>{method.name}</Text>
                                    <Text style={styles.paymentMethodDescription}>{method.description}</Text>
                                </View>
                                <View style={[
                                    styles.radioButton,
                                    selectedPaymentMethod === method.id && styles.selectedRadioButton,
                                ]} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>

                <View style={styles.modalFooter}>
                    <TouchableOpacity
                        style={[
                            styles.payButton,
                            !selectedPaymentMethod && styles.disabledPayButton,
                        ]}
                        disabled={!selectedPaymentMethod}
                        onPress={() => {
                            onClose();
                            onPaymentComplete();
                        }}
                    >
                        <LinearGradient
                            colors={
                                selectedPaymentMethod
                                    ? ['#14B8A6', '#10B981']
                                    : ['#e2e8f0', '#cbd5e1']
                            }
                            style={styles.payButtonGradient}
                        >
                            <Text
                                style={[
                                    styles.payButtonText,
                                    !selectedPaymentMethod && styles.disabledPayButtonText,
                                ]}
                            >
                                Pay GH₵{totalAmount}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        modalContainer: {
            flex: 1,
            backgroundColor: c.surface,
        },
        modalHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(5),
            paddingTop: hp(3),
            paddingBottom: hp(2),
            borderBottomWidth: 1,
            borderBottomColor: c.border,
        },
        modalTitle: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        modalContent: {
            flex: 1,
            paddingHorizontal: wp(5),
        },
        paymentSummary: {
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(4),
            padding: wp(5),
            marginVertical: hp(2.5),
        },
        paymentSummaryTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        summaryRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: hp(1),
        },
        summaryLabel: {
            fontSize: wp(4),
            color: c.textMuted,
        },
        summaryValue: {
            fontSize: wp(4),
            fontWeight: '600',
            color: c.textSub,
        },
        summaryTotal: {
            borderTopWidth: 1,
            borderTopColor: c.borderMid,
            marginTop: hp(1),
            paddingTop: hp(2),
        },
        summaryTotalLabel: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
        },
        summaryTotalValue: {
            fontSize: wp(5),
            fontWeight: 'bold',
            color: '#14B8A6',
        },
        paymentMethods: {
            marginBottom: hp(2.5),
        },
        paymentMethodsTitle: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(2),
        },
        paymentMethod: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surfaceAlt,
            borderRadius: wp(3),
            padding: wp(4),
            marginBottom: hp(1.5),
            borderWidth: 2,
            borderColor: 'transparent',
        },
        selectedPaymentMethod: {
            backgroundColor: '#f0fdfa',
            borderColor: '#14B8A6',
        },
        paymentMethodIcon: {
            width: wp(12),
            height: wp(12),
            borderRadius: wp(6),
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: wp(4),
        },
        paymentMethodInfo: {
            flex: 1,
        },
        paymentMethodName: {
            fontSize: wp(4),
            fontWeight: 'bold',
            color: c.textSub,
            marginBottom: hp(0.5),
        },
        paymentMethodDescription: {
            fontSize: wp(3.5),
            color: c.textMuted,
        },
        radioButton: {
            width: wp(5),
            height: wp(5),
            borderRadius: wp(2.5),
            borderWidth: 2,
            borderColor: c.borderMid,
        },
        selectedRadioButton: {
            backgroundColor: '#14B8A6',
            borderColor: '#14B8A6',
        },
        modalFooter: {
            paddingHorizontal: wp(5),
            paddingVertical: hp(2.5),
            borderTopWidth: 1,
            borderTopColor: c.border,
        },
        payButton: {
            width: '100%',
        },
        disabledPayButton: {
            opacity: 0.6,
        },
        payButtonGradient: {
            paddingVertical: hp(2),
            borderRadius: wp(3),
            alignItems: 'center',
        },
        payButtonText: {
            fontSize: wp(4.5),
            fontWeight: 'bold',
            color: '#fff',
        },
        disabledPayButtonText: {
            color: c.textMuted,
        },
    });
}
