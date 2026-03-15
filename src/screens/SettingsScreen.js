import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useApp } from '../context/AppContext';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
];

export default function SettingsScreen() {
  const { profile, settings, updateProfile, updateSettings } = useApp();
  const [activeSection, setActiveSection] = useState('profile'); // 'profile' | 'security'
  const [profileForm, setProfileForm] = useState({ ...profile });
  const [currencyModal, setCurrencyModal] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Face ID');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileForm({ ...profile });
  }, [profile]);

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(compatible && enrolled);

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType('Face ID');
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType('Fingerprint');
      } else {
        setBiometricType('Biometrics');
      }
    } catch {
      setBiometricAvailable(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profileForm.name.trim()) {
      Alert.alert('Validation', 'Name is required');
      return;
    }
    await updateProfile(profileForm);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleFaceIdToggle = async (value) => {
    if (value) {
      // Authenticate before enabling
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: `Enable ${biometricType} for Spend Tracker`,
          fallbackLabel: 'Use Passcode',
        });
        if (result.success) {
          await updateSettings({ ...settings, faceIdEnabled: true });
        } else {
          Alert.alert('Authentication Failed', `Could not enable ${biometricType}`);
        }
      } catch {
        Alert.alert('Error', 'Biometric authentication is not available on this device/simulator.');
      }
    } else {
      await updateSettings({ ...settings, faceIdEnabled: false });
    }
  };

  const selectedCurrency = CURRENCIES.find((c) => c.code === profileForm.currency) || CURRENCIES[0];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Section Toggle */}
      <View style={styles.segmentControl}>
        <TouchableOpacity
          style={[styles.segment, activeSection === 'profile' && styles.segmentActive]}
          onPress={() => setActiveSection('profile')}
        >
          <Ionicons name="person-outline" size={16} color={activeSection === 'profile' ? '#FFF' : '#888'} />
          <Text style={[styles.segmentText, activeSection === 'profile' && styles.segmentTextActive]}>Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segment, activeSection === 'security' && styles.segmentActive]}
          onPress={() => setActiveSection('security')}
        >
          <Ionicons name="shield-outline" size={16} color={activeSection === 'security' ? '#FFF' : '#888'} />
          <Text style={[styles.segmentText, activeSection === 'security' && styles.segmentTextActive]}>Security</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Section */}
      {activeSection === 'profile' && (
        <View style={styles.card}>
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {profileForm.name ? profileForm.name[0].toUpperCase() : '?'}
              </Text>
            </View>
            <Text style={styles.avatarName}>{profileForm.name || 'Your Name'}</Text>
            <Text style={styles.avatarEmail}>{profileForm.email || 'your@email.com'}</Text>
          </View>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Full Name <Text style={styles.req}>*</Text></Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color="#AAA" style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={profileForm.name}
                onChangeText={(t) => setProfileForm((f) => ({ ...f, name: t }))}
                placeholder="Enter your name"
                placeholderTextColor="#CCC"
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={18} color="#AAA" style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={profileForm.email}
                onChangeText={(t) => setProfileForm((f) => ({ ...f, email: t }))}
                placeholder="Enter your email"
                placeholderTextColor="#CCC"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Currency */}
          <View style={styles.field}>
            <Text style={styles.label}>Currency</Text>
            <TouchableOpacity style={styles.selector} onPress={() => setCurrencyModal(true)}>
              <View style={styles.currencyPreview}>
                <View style={styles.currencySymbolBadge}>
                  <Text style={styles.currencySymbolText}>{selectedCurrency.symbol}</Text>
                </View>
                <View>
                  <Text style={styles.currencyCode}>{selectedCurrency.code}</Text>
                  <Text style={styles.currencyName}>{selectedCurrency.name}</Text>
                </View>
              </View>
              <Ionicons name="chevron-down" size={18} color="#AAA" />
            </TouchableOpacity>
          </View>

          {/* Monthly Budget */}
          <View style={styles.field}>
            <Text style={styles.label}>Monthly Budget</Text>
            <View style={styles.inputRow}>
              <Text style={styles.currencySymbolInline}>{selectedCurrency.symbol}</Text>
              <TextInput
                style={styles.inputField}
                value={profileForm.monthlyBudget}
                onChangeText={(t) => setProfileForm((f) => ({ ...f, monthlyBudget: t }))}
                placeholder="0.00"
                placeholderTextColor="#CCC"
                keyboardType="decimal-pad"
              />
            </View>
            <Text style={styles.helperText}>Set a monthly budget to track your spending progress</Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, profileSaved && styles.saveBtnSuccess]}
            onPress={handleSaveProfile}
          >
            <Ionicons name={profileSaved ? 'checkmark-circle' : 'save-outline'} size={20} color="#FFF" />
            <Text style={styles.saveBtnText}>{profileSaved ? 'Saved!' : 'Save Profile'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Security Section */}
      {activeSection === 'security' && (
        <View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Biometric Authentication</Text>
            <Text style={styles.cardDesc}>
              Secure your app with {biometricType} to prevent unauthorized access.
            </Text>

            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Ionicons
                  name={biometricType === 'Face ID' ? 'scan-outline' : 'finger-print-outline'}
                  size={22}
                  color="#6C63FF"
                />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>{biometricType}</Text>
                <Text style={styles.settingDesc}>
                  {biometricAvailable
                    ? settings.faceIdEnabled
                      ? 'Enabled — App is secured'
                      : 'Disabled — Tap to enable'
                    : 'Not available on this device'}
                </Text>
              </View>
              <Switch
                value={settings.faceIdEnabled}
                onValueChange={handleFaceIdToggle}
                disabled={!biometricAvailable}
                trackColor={{ false: '#E0E0E0', true: '#A29BFE' }}
                thumbColor={settings.faceIdEnabled ? '#6C63FF' : '#FFF'}
              />
            </View>

            {!biometricAvailable && (
              <View style={styles.warningBox}>
                <Ionicons name="information-circle-outline" size={18} color="#FFB347" />
                <Text style={styles.warningText}>
                  Biometric authentication is not available or not enrolled on this device.
                </Text>
              </View>
            )}
          </View>

          {/* App Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>App Information</Text>
            <View style={styles.infoRow}>
              <Ionicons name="phone-portrait-outline" size={18} color="#AAA" />
              <Text style={styles.infoLabel}>App Name</Text>
              <Text style={styles.infoValue}>Spend Tracker</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="code-slash-outline" size={18} color="#AAA" />
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="construct-outline" size={18} color="#AAA" />
              <Text style={styles.infoLabel}>Built with</Text>
              <Text style={styles.infoValue}>React Native + Expo</Text>
            </View>
          </View>
        </View>
      )}

      <View style={{ height: 30 }} />

      {/* Currency Modal */}
      <Modal visible={currencyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Currency</Text>
              <TouchableOpacity onPress={() => setCurrencyModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={CURRENCIES}
              keyExtractor={(i) => i.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.currencyOption, profileForm.currency === item.code && styles.currencyOptionActive]}
                  onPress={() => {
                    setProfileForm((f) => ({ ...f, currency: item.code }));
                    setCurrencyModal(false);
                  }}
                >
                  <View style={styles.currencySymbolBadge}>
                    <Text style={styles.currencySymbolText}>{item.symbol}</Text>
                  </View>
                  <View style={styles.currencyOptionInfo}>
                    <Text style={styles.currencyOptionCode}>{item.code}</Text>
                    <Text style={styles.currencyOptionName}>{item.name}</Text>
                  </View>
                  {profileForm.currency === item.code && (
                    <Ionicons name="checkmark-circle" size={22} color="#6C63FF" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  segmentControl: {
    flexDirection: 'row',
    margin: 20,
    backgroundColor: '#E8E8E8',
    borderRadius: 14,
    padding: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  segmentActive: { backgroundColor: '#6C63FF' },
  segmentText: { fontSize: 14, color: '#888', fontWeight: '600' },
  segmentTextActive: { color: '#FFF' },
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '700' },
  avatarName: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
  avatarEmail: { fontSize: 13, color: '#AAA', marginTop: 2 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  req: { color: '#FF6B6B' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FAFAFA',
  },
  inputIcon: { marginRight: 8 },
  inputField: { flex: 1, paddingVertical: 12, fontSize: 14, color: '#333' },
  currencySymbolInline: { fontSize: 16, fontWeight: '700', color: '#6C63FF', marginRight: 6 },
  helperText: { fontSize: 11, color: '#AAA', marginTop: 4 },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FAFAFA',
  },
  currencyPreview: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  currencySymbolBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencySymbolText: { fontSize: 16, fontWeight: '700', color: '#6C63FF' },
  currencyCode: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  currencyName: { fontSize: 11, color: '#AAA' },
  saveBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveBtnSuccess: { backgroundColor: '#4CAF50' },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: '#888', marginBottom: 16, lineHeight: 18 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600', color: '#1A1A2E' },
  settingDesc: { fontSize: 12, color: '#AAA', marginTop: 2 },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF8EE',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    gap: 8,
  },
  warningText: { flex: 1, fontSize: 12, color: '#CC8800', lineHeight: 18 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  infoLabel: { flex: 1, fontSize: 14, color: '#555' },
  infoValue: { fontSize: 14, fontWeight: '500', color: '#1A1A2E' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '75%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
  currencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  currencyOptionActive: { backgroundColor: '#F0EEFF' },
  currencyOptionInfo: { flex: 1 },
  currencyOptionCode: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  currencyOptionName: { fontSize: 12, color: '#AAA' },
});
