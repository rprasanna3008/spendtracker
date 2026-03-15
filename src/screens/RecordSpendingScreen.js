import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY'];
const CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥' };

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: 'cash-outline' },
  { id: 'card', label: 'Card', icon: 'card-outline' },
  { id: 'upi', label: 'UPI', icon: 'phone-portrait-outline' },
  { id: 'netbanking', label: 'Net Banking', icon: 'globe-outline' },
];

export default function RecordSpendingScreen() {
  const { addSpending, categories, profile, spendings, removeSpending } = useApp();
  const symbol = CURRENCY_SYMBOLS[profile.currency] || '$';

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState('cash');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [categoryModal, setCategoryModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      e.amount = 'Enter a valid amount';
    }
    if (!selectedCategory) {
      e.category = 'Select a category';
    }
    if (!date) {
      e.date = 'Select a date';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const spending = {
      id: uuidv4(),
      amount: parseFloat(amount).toFixed(2),
      description: description.trim(),
      categoryId: selectedCategory.id,
      paymentMethod: selectedPayment,
      date: new Date(date).toISOString(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    await addSpending(spending);
    Alert.alert('Success', 'Spending recorded successfully!', [{ text: 'OK' }]);
    // Reset form
    setAmount('');
    setDescription('');
    setSelectedCategory(null);
    setSelectedPayment('cash');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setErrors({});
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Remove this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => removeSpending(id),
      },
    ]);
  };

  const recent = spendings.slice(0, 20);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Record Expense</Text>

          {/* Amount */}
          <View style={styles.field}>
            <Text style={styles.label}>Amount <Text style={styles.req}>*</Text></Text>
            <View style={[styles.amountRow, errors.amount && styles.inputError]}>
              <Text style={styles.currencySymbol}>{symbol}</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={(t) => { setAmount(t); setErrors((e) => ({ ...e, amount: null })); }}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#CCC"
              />
            </View>
            {errors.amount && <Text style={styles.errorText}>{errors.amount}</Text>}
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="What did you spend on?"
              placeholderTextColor="#CCC"
            />
          </View>

          {/* Category */}
          <View style={styles.field}>
            <Text style={styles.label}>Category <Text style={styles.req}>*</Text></Text>
            <TouchableOpacity
              style={[styles.selector, errors.category && styles.inputError]}
              onPress={() => setCategoryModal(true)}
            >
              {selectedCategory ? (
                <View style={styles.selectedCat}>
                  <View style={[styles.catDot, { backgroundColor: selectedCategory.color }]} />
                  <Ionicons name={selectedCategory.icon} size={18} color={selectedCategory.color} style={{ marginRight: 8 }} />
                  <Text style={styles.selectedText}>{selectedCategory.name}</Text>
                </View>
              ) : (
                <Text style={styles.placeholderText}>Select category</Text>
              )}
              <Ionicons name="chevron-down" size={18} color="#AAA" />
            </TouchableOpacity>
            {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
          </View>

          {/* Payment Method */}
          <View style={styles.field}>
            <Text style={styles.label}>Payment Method</Text>
            <View style={styles.paymentRow}>
              {PAYMENT_METHODS.map((m) => (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.paymentBtn, selectedPayment === m.id && styles.paymentBtnActive]}
                  onPress={() => setSelectedPayment(m.id)}
                >
                  <Ionicons
                    name={m.icon}
                    size={16}
                    color={selectedPayment === m.id ? '#FFF' : '#888'}
                  />
                  <Text style={[styles.paymentText, selectedPayment === m.id && styles.paymentTextActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date */}
          <View style={styles.field}>
            <Text style={styles.label}>Date <Text style={styles.req}>*</Text></Text>
            <TextInput
              style={[styles.input, errors.date && styles.inputError]}
              value={date}
              onChangeText={(t) => { setDate(t); setErrors((e) => ({ ...e, date: null })); }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#CCC"
            />
            {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
          </View>

          {/* Notes */}
          <View style={styles.field}>
            <Text style={styles.label}>Notes (optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Any additional notes..."
              placeholderTextColor="#CCC"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
            <Text style={styles.submitText}>Save Expense</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            {spendings.length > 5 && (
              <TouchableOpacity onPress={() => setHistoryModal(true)}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            )}
          </View>
          {recent.slice(0, 5).length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet</Text>
          ) : (
            recent.slice(0, 5).map((item) => {
              const cat = categories.find((c) => c.id === item.categoryId);
              return (
                <View key={item.id} style={styles.txnRow}>
                  <View style={[styles.txnIcon, { backgroundColor: cat ? cat.color + '22' : '#F0F0F0' }]}>
                    <Ionicons name={cat ? cat.icon : 'ellipsis-horizontal'} size={18} color={cat ? cat.color : '#888'} />
                  </View>
                  <View style={styles.txnInfo}>
                    <Text style={styles.txnTitle} numberOfLines={1}>{item.description || 'No description'}</Text>
                    <Text style={styles.txnMeta}>{cat ? cat.name : 'Uncategorized'} • {new Date(item.date).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.txnRight}>
                    <Text style={styles.txnAmount}>-{symbol}{parseFloat(item.amount).toFixed(2)}</Text>
                    <TouchableOpacity onPress={() => handleDelete(item.id)}>
                      <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Category Modal */}
      <Modal visible={categoryModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setCategoryModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              keyExtractor={(i) => i.id}
              numColumns={2}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.catGridItem,
                    selectedCategory?.id === item.id && styles.catGridItemActive,
                  ]}
                  onPress={() => {
                    setSelectedCategory(item);
                    setErrors((e) => ({ ...e, category: null }));
                    setCategoryModal(false);
                  }}
                >
                  <View style={[styles.catIconBg, { backgroundColor: item.color + '22' }]}>
                    <Ionicons name={item.icon} size={24} color={item.color} />
                  </View>
                  <Text style={styles.catGridName} numberOfLines={2}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* History Modal */}
      <Modal visible={historyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>All Transactions</Text>
              <TouchableOpacity onPress={() => setHistoryModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={spendings}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => {
                const cat = categories.find((c) => c.id === item.categoryId);
                return (
                  <View style={styles.txnRow}>
                    <View style={[styles.txnIcon, { backgroundColor: cat ? cat.color + '22' : '#F0F0F0' }]}>
                      <Ionicons name={cat ? cat.icon : 'ellipsis-horizontal'} size={18} color={cat ? cat.color : '#888'} />
                    </View>
                    <View style={styles.txnInfo}>
                      <Text style={styles.txnTitle} numberOfLines={1}>{item.description || 'No description'}</Text>
                      <Text style={styles.txnMeta}>{cat ? cat.name : 'Uncategorized'} • {new Date(item.date).toLocaleDateString()}</Text>
                    </View>
                    <View style={styles.txnRight}>
                      <Text style={styles.txnAmount}>-{symbol}{parseFloat(item.amount).toFixed(2)}</Text>
                      <TouchableOpacity onPress={() => handleDelete(item.id)}>
                        <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  formCard: {
    margin: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  formTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A2E', marginBottom: 20 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  req: { color: '#FF6B6B' },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FAFAFA',
  },
  currencySymbol: { fontSize: 20, fontWeight: '700', color: '#6C63FF', marginRight: 6 },
  amountInput: { flex: 1, fontSize: 24, fontWeight: '700', color: '#1A1A2E', paddingVertical: 12 },
  input: {
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#FAFAFA',
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  inputError: { borderColor: '#FF6B6B' },
  errorText: { color: '#FF6B6B', fontSize: 11, marginTop: 4 },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
  },
  selectedCat: { flexDirection: 'row', alignItems: 'center' },
  catDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  selectedText: { fontSize: 14, color: '#333', fontWeight: '500' },
  placeholderText: { fontSize: 14, color: '#CCC' },
  paymentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  paymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
    gap: 4,
  },
  paymentBtnActive: { backgroundColor: '#6C63FF' },
  paymentText: { fontSize: 12, color: '#888', fontWeight: '500' },
  paymentTextActive: { color: '#FFF' },
  submitBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  historyCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E' },
  viewAll: { fontSize: 13, color: '#6C63FF', fontWeight: '600' },
  emptyText: { color: '#CCC', textAlign: 'center', paddingVertical: 20 },
  txnRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  txnIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txnInfo: { flex: 1 },
  txnTitle: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  txnMeta: { fontSize: 11, color: '#AAA', marginTop: 2 },
  txnRight: { alignItems: 'flex-end', gap: 4 },
  txnAmount: { fontSize: 14, fontWeight: '700', color: '#FF6B6B' },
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
  catGridItem: {
    flex: 1,
    margin: 6,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: '#F7F8FC',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  catGridItemActive: { borderColor: '#6C63FF', backgroundColor: '#F0EEFF' },
  catIconBg: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  catGridName: { fontSize: 12, color: '#333', fontWeight: '500', textAlign: 'center' },
});
