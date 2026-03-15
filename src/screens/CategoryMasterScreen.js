import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Modal,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const AVAILABLE_ICONS = [
  'restaurant', 'car', 'cart', 'film', 'fitness', 'flash', 'book',
  'home', 'airplane', 'medkit', 'gift', 'beer', 'cafe', 'bicycle',
  'bus', 'train', 'boat', 'phone-portrait', 'laptop', 'shirt',
  'paw', 'leaf', 'musical-notes', 'game-controller', 'camera',
  'heart', 'star', 'briefcase', 'school', 'people', 'cash',
  'card', 'wallet', 'globe', 'ellipsis-horizontal',
];

const PRESET_COLORS = [
  '#FF6B6B', '#FF8E53', '#FFB347', '#FFEAA7', '#96CEB4',
  '#4ECDC4', '#45B7D1', '#6C63FF', '#A29BFE', '#DDA0DD',
  '#98D8C8', '#F8BBD0', '#B0C4DE', '#87CEEB', '#90EE90',
  '#FFD700', '#FF69B4', '#00CED1', '#20B2AA', '#B0B0B0',
];

const BLANK_FORM = { name: '', icon: 'ellipsis-horizontal', color: '#6C63FF' };

export default function CategoryMasterScreen() {
  const { categories, updateCategories, spendings } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [iconPickerVisible, setIconPickerVisible] = useState(false);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [errors, setErrors] = useState({});

  const openAddModal = () => {
    setEditingId(null);
    setForm(BLANK_FORM);
    setErrors({});
    setModalVisible(true);
  };

  const openEditModal = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, icon: cat.icon, color: cat.color });
    setErrors({});
    setModalVisible(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Category name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    let updated;
    if (editingId) {
      updated = categories.map((c) =>
        c.id === editingId ? { ...c, name: form.name.trim(), icon: form.icon, color: form.color } : c
      );
    } else {
      const newCat = { id: uuidv4(), name: form.name.trim(), icon: form.icon, color: form.color };
      updated = [...categories, newCat];
    }
    await updateCategories(updated);
    setModalVisible(false);
  };

  const handleDelete = (cat) => {
    const usageCount = spendings.filter((s) => s.categoryId === cat.id).length;
    Alert.alert(
      'Delete Category',
      usageCount > 0
        ? `"${cat.name}" is used in ${usageCount} transaction(s). Deleting it will unlink those transactions. Continue?`
        : `Delete "${cat.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updated = categories.filter((c) => c.id !== cat.id);
            await updateCategories(updated);
          },
        },
      ]
    );
  };

  const getUsageCount = (catId) => spendings.filter((s) => s.categoryId === catId).length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Categories</Text>
          <Text style={styles.headerSubtitle}>{categories.length} categories</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Ionicons name="add" size={22} color="#FFF" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const usage = getUsageCount(item.id);
          return (
            <View style={styles.catCard}>
              <View style={[styles.iconBg, { backgroundColor: item.color + '22' }]}>
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
              <View style={styles.catInfo}>
                <Text style={styles.catName}>{item.name}</Text>
                <Text style={styles.catUsage}>
                  {usage > 0 ? `Used in ${usage} transaction${usage > 1 ? 's' : ''}` : 'Not used yet'}
                </Text>
              </View>
              <View style={styles.catActions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(item)}>
                  <Ionicons name="pencil-outline" size={18} color="#6C63FF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
                  <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="pricetags-outline" size={64} color="#DDD" />
            <Text style={styles.emptyText}>No categories yet</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openAddModal}>
              <Text style={styles.emptyBtnText}>Add First Category</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? 'Edit Category' : 'New Category'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Preview */}
            <View style={styles.previewRow}>
              <View style={[styles.previewIcon, { backgroundColor: form.color + '22' }]}>
                <Ionicons name={form.icon} size={32} color={form.color} />
              </View>
              <Text style={styles.previewName}>{form.name || 'Category Name'}</Text>
            </View>

            {/* Name */}
            <View style={styles.field}>
              <Text style={styles.label}>Name <Text style={styles.req}>*</Text></Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={form.name}
                onChangeText={(t) => { setForm((f) => ({ ...f, name: t })); setErrors((e) => ({ ...e, name: null })); }}
                placeholder="e.g. Food & Dining"
                placeholderTextColor="#CCC"
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Icon Picker */}
            <View style={styles.field}>
              <Text style={styles.label}>Icon</Text>
              <TouchableOpacity style={styles.selector} onPress={() => setIconPickerVisible(true)}>
                <View style={styles.iconPreview}>
                  <Ionicons name={form.icon} size={20} color={form.color} />
                  <Text style={styles.selectorText}>{form.icon}</Text>
                </View>
                <Ionicons name="chevron-down" size={18} color="#AAA" />
              </TouchableOpacity>
            </View>

            {/* Color Picker */}
            <View style={styles.field}>
              <Text style={styles.label}>Color</Text>
              <TouchableOpacity style={styles.selector} onPress={() => setColorPickerVisible(true)}>
                <View style={styles.colorPreviewRow}>
                  <View style={[styles.colorSwatch, { backgroundColor: form.color }]} />
                  <Text style={styles.selectorText}>{form.color}</Text>
                </View>
                <Ionicons name="chevron-down" size={18} color="#AAA" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>{editingId ? 'Update Category' : 'Add Category'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Icon Picker Modal */}
      <Modal visible={iconPickerVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '70%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Icon</Text>
              <TouchableOpacity onPress={() => setIconPickerVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <View style={styles.iconGrid}>
                {AVAILABLE_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconOption, form.icon === icon && styles.iconOptionActive]}
                    onPress={() => {
                      setForm((f) => ({ ...f, icon }));
                      setIconPickerVisible(false);
                    }}
                  >
                    <Ionicons name={icon} size={24} color={form.icon === icon ? '#6C63FF' : '#555'} />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Color Picker Modal */}
      <Modal visible={colorPickerVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Color</Text>
              <TouchableOpacity onPress={() => setColorPickerVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.colorGrid}>
              {PRESET_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[styles.colorOption, { backgroundColor: color }, form.color === color && styles.colorOptionActive]}
                  onPress={() => {
                    setForm((f) => ({ ...f, color }));
                    setColorPickerVisible(false);
                  }}
                >
                  {form.color === color && <Ionicons name="checkmark" size={16} color="#FFF" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#1A1A2E' },
  headerSubtitle: { fontSize: 13, color: '#AAA', marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C63FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 4,
  },
  addBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  catCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBg: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  catInfo: { flex: 1 },
  catName: { fontSize: 15, fontWeight: '600', color: '#1A1A2E' },
  catUsage: { fontSize: 12, color: '#AAA', marginTop: 2 },
  catActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F7F8FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, color: '#CCC', marginTop: 16, marginBottom: 20 },
  emptyBtn: { backgroundColor: '#6C63FF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyBtnText: { color: '#FFF', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
  previewRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, padding: 16, backgroundColor: '#F7F8FC', borderRadius: 14 },
  previewIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  previewName: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  req: { color: '#FF6B6B' },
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
  iconPreview: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectorText: { fontSize: 14, color: '#333' },
  colorPreviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorSwatch: { width: 24, height: 24, borderRadius: 6 },
  saveBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 20 },
  iconOption: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
  },
  iconOptionActive: { backgroundColor: '#EEF0FF', borderWidth: 2, borderColor: '#6C63FF' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 20 },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionActive: { borderWidth: 3, borderColor: '#1A1A2E' },
});
