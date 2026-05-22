// app/profile/payments.tsx

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Modal,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Switch,
} from 'react-native';
import { ArrowLeft, CreditCard, Plus, Trash2, Smartphone, Building2, X, Pencil } from 'lucide-react-native';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useTheme, ThemeColors } from '../context/ThemeContext';

// ─── asset maps ─────────────────────────────────────────────────────────────
const cardImages: Record<string, any> = {
    Visa: require('../../assets/images/visa.jpeg'),
    Mastercard: require('../../assets/images/mastercard.jpeg'),
};
const mobileImages: Record<string, any> = {
    'MTN Mobile Money': require('../../assets/images/MTN.png'),
    'Airtel Money': require('../../assets/images/airtelmoney.png'),
    'Telcel Cash': require('../../assets/images/Telcash.png'),
};
const bankImages: Record<string, any> = {
    'GCB Bank': require('../../assets/images/GCB.png'),
    'Ecobank Bank': require('../../assets/images/Ecobank.png'),
};

// ─── types ───────────────────────────────────────────────────────────────────
type CardType = 'Visa' | 'Mastercard';
type MobileProvider = 'MTN Mobile Money' | 'Airtel Money' | 'Telcel Cash';
type BankName = 'GCB Bank' | 'Ecobank Bank';
type AccountType = 'Savings' | 'Current';
type PaymentTab = 'cards' | 'mobile' | 'bank';

interface CardMethod   { id: number; type: CardType;        last4: string;         expiryDate: string;    isDefault: boolean; }
interface MobileMethod { id: number; provider: MobileProvider; number: string;     isDefault: boolean; }
interface BankMethod   { id: number; bankName: BankName;    accountNumber: string; accountType: AccountType; isDefault: boolean; }

interface PaymentStore {
    cards:  CardMethod[];
    mobile: MobileMethod[];
    bank:   BankMethod[];
}

// ─── helpers ─────────────────────────────────────────────────────────────────
function nextId(list: { id: number }[]) {
    return list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
}

function formatExpiry(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// ─── component ───────────────────────────────────────────────────────────────
export default function PaymentMethodsScreen() {
    const [activeTab, setActiveTab] = useState<PaymentTab>('cards');
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    // ── data as state so add/delete work ──────────────────────────────────────
    const [methods, setMethods] = useState<PaymentStore>({
        cards: [
            { id: 1, type: 'Visa',       last4: '1234', expiryDate: '12/25', isDefault: true  },
            { id: 2, type: 'Mastercard', last4: '5678', expiryDate: '08/26', isDefault: false },
        ],
        mobile: [
            { id: 1, provider: 'MTN Mobile Money', number: '+233 712 ••• 456', isDefault: true  },
            { id: 2, provider: 'Airtel Money',      number: '+233 733 ••• 789', isDefault: false },
            { id: 3, provider: 'Telcel Cash',        number: '+233 733 ••• 000', isDefault: false },
        ],
        bank: [
            { id: 1, bankName: 'GCB Bank',    accountNumber: '••• 123456', accountType: 'Savings', isDefault: true  },
            { id: 2, bankName: 'Ecobank Bank', accountNumber: '••• 789012', accountType: 'Current', isDefault: false },
        ],
    });

    // ── modal / form state ────────────────────────────────────────────────────
    const [showModal, setShowModal] = useState(false);

    // card form
    const [cardType,        setCardType]        = useState<CardType>('Visa');
    const [cardholderName,  setCardholderName]  = useState('');
    const [cardNumber,      setCardNumber]      = useState('');
    const [expiryDate,      setExpiryDate]      = useState('');
    const [cvv,             setCvv]             = useState('');

    // mobile form
    const [mobileProvider,  setMobileProvider]  = useState<MobileProvider>('MTN Mobile Money');
    const [mobileNumber,    setMobileNumber]    = useState('');

    // bank form
    const [bankName,        setBankName]        = useState<BankName>('GCB Bank');
    const [accountNumber,   setAccountNumber]   = useState('');
    const [accountType,     setAccountType]     = useState<AccountType>('Savings');

    // shared
    const [setAsDefault,    setSetAsDefault]    = useState(false);
    const [formErrors,      setFormErrors]      = useState<Record<string, string>>({});
    const [editingId,       setEditingId]       = useState<number | null>(null);

    // ── open / close modal ────────────────────────────────────────────────────
    const resetForm = () => {
        setCardType('Visa'); setCardholderName(''); setCardNumber(''); setExpiryDate(''); setCvv('');
        setMobileProvider('MTN Mobile Money'); setMobileNumber('');
        setBankName('GCB Bank'); setAccountNumber(''); setAccountType('Savings');
        setSetAsDefault(false); setFormErrors({}); setEditingId(null);
    };
    const openModal = () => { resetForm(); setShowModal(true); };
    const closeModal = () => { setShowModal(false); setEditingId(null); };

    // ── open edit modal pre-filled with existing data ─────────────────────────
    const openEditCard = (m: CardMethod) => {
        resetForm();
        setEditingId(m.id);
        setCardType(m.type);
        setExpiryDate(m.expiryDate);
        setSetAsDefault(m.isDefault);
        setShowModal(true);
    };
    const openEditMobile = (m: MobileMethod) => {
        resetForm();
        setEditingId(m.id);
        setMobileProvider(m.provider);
        setMobileNumber(m.number);
        setSetAsDefault(m.isDefault);
        setShowModal(true);
    };
    const openEditBank = (m: BankMethod) => {
        resetForm();
        setEditingId(m.id);
        setBankName(m.bankName);
        setAccountType(m.accountType);
        setSetAsDefault(m.isDefault);
        setShowModal(true);
    };

    // ── validation ────────────────────────────────────────────────────────────
    const validate = (): boolean => {
        const errs: Record<string, string> = {};
        const isEditing = editingId !== null;
        if (activeTab === 'cards') {
            // Cardholder name only required when adding
            if (!isEditing && !cardholderName.trim()) errs.cardholderName = 'Name is required';
            // Card number required when adding; optional when editing (keep existing last4)
            const cardDigits = cardNumber.replace(/\D/g, '');
            if (!isEditing && (cardDigits.length < 13 || cardDigits.length > 19))
                errs.cardNumber = 'Enter a valid card number';
            if (isEditing && cardNumber && (cardDigits.length < 13 || cardDigits.length > 19))
                errs.cardNumber = 'Enter a valid card number';
            // Expiry always required
            const [mm] = expiryDate.split('/');
            if (!/^\d{2}\/\d{2}$/.test(expiryDate) || parseInt(mm, 10) < 1 || parseInt(mm, 10) > 12)
                errs.expiryDate = 'Enter a valid expiry (MM/YY)';
            // CVV required when adding; optional when editing
            if (!isEditing && !/^\d{3,4}$/.test(cvv)) errs.cvv = 'Enter a valid CVV';
            if (isEditing && cvv && !/^\d{3,4}$/.test(cvv)) errs.cvv = 'Enter a valid CVV';
        }
        if (activeTab === 'mobile') {
            const digits = mobileNumber.replace(/\D/g, '');
            if (digits.length < 9) errs.mobileNumber = 'Enter a valid phone number';
        }
        if (activeTab === 'bank') {
            const digits = accountNumber.replace(/\D/g, '');
            // Required when adding; optional when editing (keep existing masked value)
            if (!isEditing && digits.length < 6) errs.accountNumber = 'Enter a valid account number';
            if (isEditing && accountNumber && digits.length < 6) errs.accountNumber = 'Enter a valid account number';
        }
        setFormErrors(errs);
        return Object.keys(errs).length === 0;
    };

    // ── save (handles both add and edit) ─────────────────────────────────────
    const handleSave = () => {
        if (!validate()) return;
        const isEditing = editingId !== null;

        setMethods((prev) => {
            const next = { ...prev };

            if (activeTab === 'cards') {
                if (isEditing) {
                    next.cards = prev.cards.map((c) => {
                        // clear default on others if needed
                        if (c.id !== editingId) return setAsDefault ? { ...c, isDefault: false } : c;
                        const digits = cardNumber.replace(/\D/g, '');
                        return {
                            ...c,
                            type: cardType,
                            last4: digits.length >= 4 ? digits.slice(-4) : c.last4,
                            expiryDate,
                            isDefault: setAsDefault,
                        };
                    });
                } else {
                    const digits = cardNumber.replace(/\D/g, '');
                    const cards  = setAsDefault ? prev.cards.map((c) => ({ ...c, isDefault: false })) : [...prev.cards];
                    next.cards = [...cards, { id: nextId(prev.cards), type: cardType, last4: digits.slice(-4), expiryDate, isDefault: setAsDefault }];
                }
            }

            if (activeTab === 'mobile') {
                if (isEditing) {
                    next.mobile = prev.mobile.map((m) => {
                        if (m.id !== editingId) return setAsDefault ? { ...m, isDefault: false } : m;
                        return { ...m, provider: mobileProvider, number: mobileNumber, isDefault: setAsDefault };
                    });
                } else {
                    const mobile = setAsDefault ? prev.mobile.map((m) => ({ ...m, isDefault: false })) : [...prev.mobile];
                    next.mobile = [...mobile, { id: nextId(prev.mobile), provider: mobileProvider, number: mobileNumber, isDefault: setAsDefault }];
                }
            }

            if (activeTab === 'bank') {
                if (isEditing) {
                    next.bank = prev.bank.map((b) => {
                        if (b.id !== editingId) return setAsDefault ? { ...b, isDefault: false } : b;
                        const digits = accountNumber.replace(/\D/g, '');
                        const masked = digits.length >= 6 ? `••• ${digits.slice(-6)}` : b.accountNumber;
                        return { ...b, bankName, accountNumber: masked, accountType, isDefault: setAsDefault };
                    });
                } else {
                    const digits = accountNumber.replace(/\D/g, '');
                    const masked = `••• ${digits.slice(-6)}`;
                    const bank   = setAsDefault ? prev.bank.map((b) => ({ ...b, isDefault: false })) : [...prev.bank];
                    next.bank = [...bank, { id: nextId(prev.bank), bankName, accountNumber: masked, accountType, isDefault: setAsDefault }];
                }
            }

            return next;
        });
        closeModal();
    };

    // ── delete ────────────────────────────────────────────────────────────────
    const handleDelete = (tab: PaymentTab, id: number) => {
        setMethods((prev) => ({ ...prev, [tab]: prev[tab].filter((m: { id: number }) => m.id !== id) }));
    };

    // ── tab config ────────────────────────────────────────────────────────────
    const tabs = [
        { id: 'cards',  label: 'Cards',         icon: CreditCard  },
        { id: 'mobile', label: 'Mobile Money',  icon: Smartphone  },
        { id: 'bank',   label: 'Bank Transfer', icon: Building2   },
    ] as const;

    // ── render helpers ────────────────────────────────────────────────────────
    const renderCardItem = (m: CardMethod) => (
        <View key={m.id} style={styles.paymentCard}>
            <View style={styles.cardInfo}>
                <View style={styles.cardIconContainer}>
                    {cardImages[m.type]
                        ? <Image source={cardImages[m.type]} style={styles.cardImage} resizeMode="contain" />
                        : <CreditCard size={wp('6%')} color="#fff" />}
                </View>
                <View style={styles.cardDetails}>
                    <Text style={styles.cardType}>{m.type} •••• {m.last4}</Text>
                    <Text style={styles.cardExpiry}>Expires {m.expiryDate}</Text>
                    {m.isDefault && <View style={styles.defaultBadge}><Text style={styles.defaultText}>Default</Text></View>}
                </View>
            </View>
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.editButton} onPress={() => openEditCard(m)}>
                    <Pencil size={wp('4.5%')} color="#14B8A6" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete('cards', m.id)}>
                    <Trash2 size={wp('4.5%')} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderMobileItem = (m: MobileMethod) => (
        <View key={m.id} style={styles.paymentCard}>
            <View style={styles.cardInfo}>
                <View style={styles.cardIconContainer}>
                    {mobileImages[m.provider]
                        ? <Image source={mobileImages[m.provider]} style={styles.cardImage} resizeMode="contain" />
                        : <Smartphone size={wp('6%')} color="#14B8A6" />}
                </View>
                <View style={styles.cardDetails}>
                    <Text style={styles.cardType}>{m.provider}</Text>
                    <Text style={styles.cardExpiry}>{m.number}</Text>
                    {m.isDefault && <View style={styles.defaultBadge}><Text style={styles.defaultText}>Default</Text></View>}
                </View>
            </View>
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.editButton} onPress={() => openEditMobile(m)}>
                    <Pencil size={wp('4.5%')} color="#14B8A6" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete('mobile', m.id)}>
                    <Trash2 size={wp('4.5%')} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderBankItem = (m: BankMethod) => (
        <View key={m.id} style={styles.paymentCard}>
            <View style={styles.cardInfo}>
                <View style={styles.cardIconContainer}>
                    {bankImages[m.bankName]
                        ? <Image source={bankImages[m.bankName]} style={styles.cardImage} resizeMode="contain" />
                        : <Building2 size={wp('6%')} color="#14B8A6" />}
                </View>
                <View style={styles.cardDetails}>
                    <Text style={styles.cardType}>{m.bankName}</Text>
                    <Text style={styles.cardExpiry}>{m.accountType} Account {m.accountNumber}</Text>
                    {m.isDefault && <View style={styles.defaultBadge}><Text style={styles.defaultText}>Default</Text></View>}
                </View>
            </View>
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.editButton} onPress={() => openEditBank(m)}>
                    <Pencil size={wp('4.5%')} color="#14B8A6" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete('bank', m.id)}>
                    <Trash2 size={wp('4.5%')} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    // ── modal form body ───────────────────────────────────────────────────────
    const renderForm = () => {
        if (activeTab === 'cards') {
            return (
                <>
                    {/* Card type selector */}
                    <Text style={styles.formLabel}>Card Type</Text>
                    <View style={styles.segmentRow}>
                        {(['Visa', 'Mastercard'] as CardType[]).map((t) => (
                            <TouchableOpacity
                                key={t}
                                style={[styles.segmentBtn, cardType === t && styles.segmentBtnActive]}
                                onPress={() => setCardType(t)}
                            >
                                {cardImages[t]
                                    ? <Image source={cardImages[t]} style={styles.segmentImage} resizeMode="contain" />
                                    : null}
                                <Text style={[styles.segmentText, cardType === t && styles.segmentTextActive]}>{t}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Cardholder name */}
                    <Text style={styles.formLabel}>Cardholder Name</Text>
                    <TextInput
                        style={[styles.formInput, formErrors.cardholderName ? styles.inputError : null]}
                        placeholder="Name on card"
                        placeholderTextColor={colors.textFaint}
                        value={cardholderName}
                        onChangeText={(t) => { setCardholderName(t); setFormErrors((e) => ({ ...e, cardholderName: '' })); }}
                        autoCapitalize="words"
                    />
                    {!!formErrors.cardholderName && <Text style={styles.errorText}>{formErrors.cardholderName}</Text>}

                    {/* Card number */}
                    <Text style={styles.formLabel}>Card Number</Text>
                    <TextInput
                        style={[styles.formInput, formErrors.cardNumber ? styles.inputError : null]}
                        placeholder="1234 5678 9012 3456"
                        placeholderTextColor={colors.textFaint}
                        value={cardNumber}
                        onChangeText={(t) => { setCardNumber(t); setFormErrors((e) => ({ ...e, cardNumber: '' })); }}
                        keyboardType="numeric"
                        maxLength={19}
                    />
                    {!!formErrors.cardNumber && <Text style={styles.errorText}>{formErrors.cardNumber}</Text>}

                    {/* Expiry + CVV side by side */}
                    <View style={styles.twoCol}>
                        <View style={styles.halfFormField}>
                            <Text style={styles.formLabel}>Expiry Date</Text>
                            <TextInput
                                style={[styles.formInput, formErrors.expiryDate ? styles.inputError : null]}
                                placeholder="MM/YY"
                                placeholderTextColor={colors.textFaint}
                                value={expiryDate}
                                onChangeText={(t) => { setExpiryDate(formatExpiry(t)); setFormErrors((e) => ({ ...e, expiryDate: '' })); }}
                                keyboardType="numeric"
                                maxLength={5}
                            />
                            {!!formErrors.expiryDate && <Text style={styles.errorText}>{formErrors.expiryDate}</Text>}
                        </View>
                        <View style={styles.halfFormField}>
                            <Text style={styles.formLabel}>CVV</Text>
                            <TextInput
                                style={[styles.formInput, formErrors.cvv ? styles.inputError : null]}
                                placeholder="•••"
                                placeholderTextColor={colors.textFaint}
                                value={cvv}
                                onChangeText={(t) => { setCvv(t.replace(/\D/g, '')); setFormErrors((e) => ({ ...e, cvv: '' })); }}
                                keyboardType="numeric"
                                maxLength={4}
                                secureTextEntry
                            />
                            {!!formErrors.cvv && <Text style={styles.errorText}>{formErrors.cvv}</Text>}
                        </View>
                    </View>
                </>
            );
        }

        if (activeTab === 'mobile') {
            return (
                <>
                    {/* Provider selector */}
                    <Text style={styles.formLabel}>Mobile Provider</Text>
                    <View style={styles.providerList}>
                        {(['MTN Mobile Money', 'Airtel Money', 'Telcel Cash'] as MobileProvider[]).map((p) => (
                            <TouchableOpacity
                                key={p}
                                style={[styles.providerOption, mobileProvider === p && styles.providerOptionActive]}
                                onPress={() => setMobileProvider(p)}
                            >
                                {mobileImages[p]
                                    ? <Image source={mobileImages[p]} style={styles.providerImage} resizeMode="contain" />
                                    : <Smartphone size={wp('5%')} color={mobileProvider === p ? '#14B8A6' : colors.textMuted} />}
                                <Text style={[styles.providerText, mobileProvider === p && styles.providerTextActive]}>{p}</Text>
                                <View style={[styles.radioOuter, mobileProvider === p && styles.radioOuterActive]}>
                                    {mobileProvider === p && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Phone number */}
                    <Text style={styles.formLabel}>Phone Number</Text>
                    <TextInput
                        style={[styles.formInput, formErrors.mobileNumber ? styles.inputError : null]}
                        placeholder="+233 000 000 000"
                        placeholderTextColor={colors.textFaint}
                        value={mobileNumber}
                        onChangeText={(t) => { setMobileNumber(t); setFormErrors((e) => ({ ...e, mobileNumber: '' })); }}
                        keyboardType="phone-pad"
                    />
                    {!!formErrors.mobileNumber && <Text style={styles.errorText}>{formErrors.mobileNumber}</Text>}
                </>
            );
        }

        // bank
        return (
            <>
                {/* Bank selector */}
                <Text style={styles.formLabel}>Bank</Text>
                <View style={styles.providerList}>
                    {(['GCB Bank', 'Ecobank Bank'] as BankName[]).map((b) => (
                        <TouchableOpacity
                            key={b}
                            style={[styles.providerOption, bankName === b && styles.providerOptionActive]}
                            onPress={() => setBankName(b)}
                        >
                            {bankImages[b]
                                ? <Image source={bankImages[b]} style={styles.providerImage} resizeMode="contain" />
                                : <Building2 size={wp('5%')} color={bankName === b ? '#14B8A6' : colors.textMuted} />}
                            <Text style={[styles.providerText, bankName === b && styles.providerTextActive]}>{b}</Text>
                            <View style={[styles.radioOuter, bankName === b && styles.radioOuterActive]}>
                                {bankName === b && <View style={styles.radioInner} />}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Account number */}
                <Text style={styles.formLabel}>Account Number</Text>
                <TextInput
                    style={[styles.formInput, formErrors.accountNumber ? styles.inputError : null]}
                    placeholder="Enter account number"
                    placeholderTextColor={colors.textFaint}
                    value={accountNumber}
                    onChangeText={(t) => { setAccountNumber(t.replace(/\D/g, '')); setFormErrors((e) => ({ ...e, accountNumber: '' })); }}
                    keyboardType="numeric"
                />
                {!!formErrors.accountNumber && <Text style={styles.errorText}>{formErrors.accountNumber}</Text>}

                {/* Account type */}
                <Text style={styles.formLabel}>Account Type</Text>
                <View style={styles.segmentRow}>
                    {(['Savings', 'Current'] as AccountType[]).map((t) => (
                        <TouchableOpacity
                            key={t}
                            style={[styles.segmentBtn, accountType === t && styles.segmentBtnActive]}
                            onPress={() => setAccountType(t)}
                        >
                            <Text style={[styles.segmentText, accountType === t && styles.segmentTextActive]}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </>
        );
    };

    // ── main render ───────────────────────────────────────────────────────────
    const addLabels: Record<PaymentTab, string> = {
        cards:  'Add New Card',
        mobile: 'Add Mobile Money',
        bank:   'Add Bank Account',
    };
    const isEditing = editingId !== null;
    const modalTitles: Record<PaymentTab, string> = {
        cards:  isEditing ? 'Edit Card'         : 'Add New Card',
        mobile: isEditing ? 'Edit Mobile Money' : 'Add Mobile Money',
        bank:   isEditing ? 'Edit Bank Account' : 'Add Bank Account',
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <ArrowLeft size={wp('6%')} color={colors.textSub} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Payment Methods</Text>
                <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>
                {/* Tab Navigation */}
                <View style={styles.tabContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScrollContainer}>
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;
                            return (
                                <TouchableOpacity
                                    key={tab.id}
                                    style={[styles.tab, active && styles.activeTab]}
                                    onPress={() => setActiveTab(tab.id)}
                                >
                                    <Icon size={wp('5%')} color={active ? '#14B8A6' : colors.textMuted} />
                                    <Text style={[styles.tabText, active && styles.activeTabText]}>{tab.label}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Payment method list */}
                <View style={styles.methodsContainer}>
                    {activeTab === 'cards'  && methods.cards.map(renderCardItem)}
                    {activeTab === 'mobile' && methods.mobile.map(renderMobileItem)}
                    {activeTab === 'bank'   && methods.bank.map(renderBankItem)}

                    {/* Add button */}
                    <TouchableOpacity style={styles.addCardButton} onPress={openModal}>
                        <Plus size={wp('5%')} color="#14B8A6" />
                        <Text style={styles.addCardText}>{addLabels[activeTab]}</Text>
                    </TouchableOpacity>
                </View>

                {/* Security note */}
                <View style={styles.securityInfo}>
                    <Text style={styles.securityTitle}>Security</Text>
                    <Text style={styles.securityDescription}>
                        {activeTab === 'cards'  && 'Your payment information is encrypted and stored securely. We never store your full card details.'}
                        {activeTab === 'mobile' && 'Mobile money transactions are protected with end-to-end encryption and verified through your mobile provider.'}
                        {activeTab === 'bank'   && 'Bank transfers use secure banking protocols and are processed through verified financial institutions.'}
                    </Text>
                </View>
            </View>

            {/* ── Add Modal ─────────────────────────────────────────────────── */}
            <Modal
                visible={showModal}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.modalWrapper}
                >
                    <View style={styles.modalContainer}>
                        {/* Modal header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{modalTitles[activeTab]}</Text>
                            <TouchableOpacity onPress={closeModal} style={styles.modalCloseBtn}>
                                <X size={wp('6%')} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
                            {/* Tab-specific form */}
                            {renderForm()}

                            {/* Set as Default toggle */}
                            <View style={styles.defaultRow}>
                                <View>
                                    <Text style={styles.defaultRowLabel}>Set as Default</Text>
                                    <Text style={styles.defaultRowSub}>Use this for all future payments</Text>
                                </View>
                                <Switch
                                    value={setAsDefault}
                                    onValueChange={setSetAsDefault}
                                    trackColor={{ false: colors.borderMid, true: '#14B8A6' }}
                                    thumbColor="#fff"
                                />
                            </View>

                            {/* Save button */}
                            <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.85}>
                                <Text style={styles.saveButtonText}>{editingId !== null ? 'Save Changes' : 'Save'}</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </ScrollView>
    );
}

// ─── styles ───────────────────────────────────────────────────────────────────
function getStyles(c: ThemeColors) {
    return StyleSheet.create({
        container:        { flex: 1, backgroundColor: c.bg },
        header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: hp('7%'), paddingBottom: hp('2.5%'), paddingHorizontal: wp('5%'), backgroundColor: c.surface },
        backButton:       { width: wp('10%'), height: wp('10%'), justifyContent: 'center', alignItems: 'center' },
        headerTitle:      { fontSize: wp('5%'), fontWeight: 'bold', color: c.textSub },
        placeholder:      { width: wp('10%') },
        content:          { padding: wp('5%') },
        tabContainer:     { marginBottom: hp('2.5%') },
        tabScrollContainer: { paddingRight: wp('5%') },
        tab:              { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), marginRight: wp('2%'), backgroundColor: c.surface, borderRadius: wp('8%'), borderWidth: 1, borderColor: c.borderMid, elevation: 1 },
        activeTab:        { backgroundColor: '#f0fdfa', borderColor: '#14B8A6', borderWidth: 2 },
        tabText:          { fontSize: wp('3.5%'), fontWeight: '600', color: c.textMuted, marginLeft: wp('2%') },
        activeTabText:    { color: '#14B8A6' },
        methodsContainer: { marginBottom: hp('2%') },
        paymentCard:      { backgroundColor: c.surface, borderRadius: wp('3%'), padding: wp('4%'), marginBottom: hp('1.5%'), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: c.text, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2 },
        cardInfo:         { flexDirection: 'row', alignItems: 'center', flex: 1 },
        cardIconContainer:{ width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), backgroundColor: '#f0fdfa', justifyContent: 'center', alignItems: 'center', marginRight: wp('3%'), overflow: 'hidden' },
        cardImage:        { width: wp('10%'), height: wp('10%') },
        cardDetails:      { flex: 1 },
        cardType:         { fontSize: wp('4%'), fontWeight: '600', color: c.textSub, marginBottom: hp('0.5%') },
        cardExpiry:       { fontSize: wp('3.5%'), color: c.textMuted, marginBottom: hp('0.5%') },
        defaultBadge:     { backgroundColor: '#14B8A6', paddingHorizontal: wp('2%'), paddingVertical: hp('0.3%'), borderRadius: wp('1%'), alignSelf: 'flex-start' },
        defaultText:      { fontSize: wp('3%'), fontWeight: '600', color: '#fff' },
        actionButtons:    { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
        editButton:       { width: wp('9%'), height: wp('9%'), justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0fdfa', borderRadius: wp('2%') },
        deleteButton:     { width: wp('9%'), height: wp('9%'), justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff1f2', borderRadius: wp('2%') },
        addCardButton:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderRadius: wp('3%'), paddingVertical: hp('2%'), gap: wp('2%'), borderWidth: 2, borderColor: '#14B8A6', borderStyle: 'dashed', marginTop: hp('1%'), marginBottom: hp('3%') },
        addCardText:      { fontSize: wp('4%'), fontWeight: '600', color: '#14B8A6' },
        securityInfo:     { backgroundColor: c.surfaceAlt, borderRadius: wp('3%'), padding: wp('4%') },
        securityTitle:    { fontSize: wp('4%'), fontWeight: 'bold', color: c.textSub, marginBottom: hp('1%') },
        securityDescription: { fontSize: wp('3.5%'), color: c.textMuted, lineHeight: wp('5%') },

        // modal
        modalWrapper:     { flex: 1 },
        modalContainer:   { flex: 1, backgroundColor: c.bg },
        modalHeader:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: wp('5%'), paddingTop: hp('6%'), paddingBottom: hp('2%'), backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.borderMid },
        modalTitle:       { fontSize: wp('5%'), fontWeight: 'bold', color: c.textSub },
        modalCloseBtn:    { padding: wp('2%') },
        modalScroll:      { padding: wp('5%'), paddingBottom: hp('6%') },

        // form fields
        formLabel:        { fontSize: wp('3.8%'), fontWeight: '600', color: c.textSub, marginBottom: hp('0.8%'), marginTop: hp('2%') },
        formInput:        { backgroundColor: c.inputBg, borderWidth: 1.5, borderColor: c.border, borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), fontSize: wp('4%'), color: c.textSub },
        inputError:       { borderColor: '#ef4444' },
        errorText:        { fontSize: wp('3.2%'), color: '#ef4444', marginTop: hp('0.4%') },
        twoCol:           { flexDirection: 'row', gap: wp('3%') },
        halfFormField:    { flex: 1 },

        // segment selector (card type, account type)
        segmentRow:       { flexDirection: 'row', gap: wp('3%'), marginBottom: hp('0.5%') },
        segmentBtn:       { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'), paddingVertical: hp('1.5%'), borderRadius: wp('3%'), borderWidth: 1.5, borderColor: c.borderMid, backgroundColor: c.surface },
        segmentBtnActive: { borderColor: '#14B8A6', backgroundColor: '#f0fdfa' },
        segmentText:      { fontSize: wp('3.8%'), fontWeight: '600', color: c.textMuted },
        segmentTextActive:{ color: '#14B8A6' },
        segmentImage:     { width: wp('8%'), height: wp('5%') },

        // provider / bank list
        providerList:     { gap: hp('1%'), marginBottom: hp('0.5%') },
        providerOption:   { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), padding: wp('4%'), borderRadius: wp('3%'), borderWidth: 1.5, borderColor: c.borderMid, backgroundColor: c.surface },
        providerOptionActive: { borderColor: '#14B8A6', backgroundColor: '#f0fdfa' },
        providerImage:    { width: wp('8%'), height: wp('8%'), borderRadius: wp('2%') },
        providerText:     { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: c.textMuted },
        providerTextActive: { color: '#14B8A6' },
        radioOuter:       { width: wp('5%'), height: wp('5%'), borderRadius: wp('2.5%'), borderWidth: 2, borderColor: c.borderMid, justifyContent: 'center', alignItems: 'center' },
        radioOuterActive: { borderColor: '#14B8A6' },
        radioInner:       { width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'), backgroundColor: '#14B8A6' },

        // default toggle row
        defaultRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: hp('2%'), borderTopWidth: 1, borderTopColor: c.borderMid, marginTop: hp('2%') },
        defaultRowLabel:  { fontSize: wp('4%'), fontWeight: '600', color: c.textSub },
        defaultRowSub:    { fontSize: wp('3.2%'), color: c.textMuted, marginTop: hp('0.3%') },

        // save button
        saveButton:       { backgroundColor: '#14B8A6', borderRadius: wp('3%'), paddingVertical: hp('2%'), alignItems: 'center', marginTop: hp('2%') },
        saveButtonText:   { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#fff' },
    });
}
