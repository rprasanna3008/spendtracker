import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥' };

const FILTER_OPTIONS = ['Today', 'This Week', 'This Month', 'All Time'];

export default function DashboardScreen({ navigation }) {
  const { spendings, categories, profile } = useApp();
  const [activeFilter, setActiveFilter] = useState('This Month');

  const symbol = CURRENCY_SYMBOLS[profile.currency] || '$';

  const filtered = useMemo(() => {
    const now = new Date();
    return spendings.filter((s) => {
      const d = new Date(s.date);
      if (activeFilter === 'Today') {
        return d.toDateString() === now.toDateString();
      }
      if (activeFilter === 'This Week') {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return d >= weekStart;
      }
      if (activeFilter === 'This Month') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [spendings, activeFilter]);

  const total = useMemo(() => filtered.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0), [filtered]);

  const budget = parseFloat(profile.monthlyBudget || 0);
  const budgetProgress = budget > 0 ? Math.min(total / budget, 1) : 0;
  const budgetColor = budgetProgress > 0.9 ? '#FF6B6B' : budgetProgress > 0.7 ? '#FFB347' : '#4CAF50';

  const categoryTotals = useMemo(() => {
    const map = {};
    filtered.forEach((s) => {
      const cat = categories.find((c) => c.id === s.categoryId);
      const name = cat ? cat.name : 'Others';
      const color = cat ? cat.color : '#B0B0B0';
      if (!map[name]) map[name] = { name, total: 0, color };
      map[name].total += parseFloat(s.amount || 0);
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filtered, categories]);

  const pieData = categoryTotals.slice(0, 6).map((c) => ({
    name: c.name.length > 10 ? c.name.slice(0, 10) + '…' : c.name,
    population: c.total,
    color: c.color,
    legendFontColor: '#555',
    legendFontSize: 11,
  }));

  const recent = filtered.slice(0, 10);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello{profile.name ? `, ${profile.name}` : ''} 👋</Text>
          <Text style={styles.subtitle}>Here's your spending overview</Text>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{profile.name ? profile.name[0].toUpperCase() : 'U'}</Text>
        </View>
      </View>

      {/* Total Card */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Spent</Text>
        <Text style={styles.totalAmount}>
          {symbol}{total.toFixed(2)}
        </Text>
        {budget > 0 && (
          <View style={styles.budgetSection}>
            <View style={styles.budgetRow}>
              <Text style={styles.budgetText}>Budget: {symbol}{budget.toFixed(2)}</Text>
              <Text style={[styles.budgetText, { color: budgetColor }]}>
                {(budgetProgress * 100).toFixed(0)}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${budgetProgress * 100}%`, backgroundColor: budgetColor }]} />
            </View>
            {budgetProgress > 0.9 && (
              <Text style={styles.budgetWarning}>⚠️ You're close to your budget limit!</Text>
            )}
          </View>
        )}
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {FILTER_OPTIONS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, activeFilter === f && styles.filterBtnActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="receipt-outline" size={22} color="#6C63FF" />
          <Text style={styles.statValue}>{filtered.length}</Text>
          <Text style={styles.statLabel}>Transactions</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="trending-up-outline" size={22} color="#FF6B6B" />
          <Text style={styles.statValue}>
            {symbol}{filtered.length > 0 ? (total / filtered.length).toFixed(2) : '0.00'}
          </Text>
          <Text style={styles.statLabel}>Avg / txn</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="pricetag-outline" size={22} color="#4CAF50" />
          <Text style={styles.statValue}>{categoryTotals.length}</Text>
          <Text style={styles.statLabel}>Categories</Text>
        </View>
      </View>

      {/* Pie Chart */}
      {pieData.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <PieChart
            data={pieData}
            width={width - 40}
            height={180}
            chartConfig={{ color: () => '#333' }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="10"
            center={[0, 0]}
            absolute={false}
          />
        </View>
      )}

      {/* Category Breakdown */}
      {categoryTotals.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Category Breakdown</Text>
          {categoryTotals.map((c) => (
            <View key={c.name} style={styles.catRow}>
              <View style={[styles.catDot, { backgroundColor: c.color }]} />
              <Text style={styles.catName}>{c.name}</Text>
              <Text style={styles.catAmount}>
                {symbol}{c.total.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent Transactions */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
        </View>
        {recent.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubText}>Tap "Record" to add your first expense</Text>
          </View>
        ) : (
          recent.map((item) => {
            const cat = categories.find((c) => c.id === item.categoryId);
            return (
              <View key={item.id} style={styles.txnRow}>
                <View style={[styles.txnIcon, { backgroundColor: cat ? cat.color + '22' : '#F0F0F0' }]}>
                  <Ionicons name={cat ? cat.icon : 'ellipsis-horizontal'} size={20} color={cat ? cat.color : '#888'} />
                </View>
                <View style={styles.txnInfo}>
                  <Text style={styles.txnTitle} numberOfLines={1}>{item.description || 'No description'}</Text>
                  <Text style={styles.txnMeta}>{cat ? cat.name : 'Uncategorized'} • {new Date(item.date).toLocaleDateString()}</Text>
                </View>
                <Text style={styles.txnAmount}>-{symbol}{parseFloat(item.amount).toFixed(2)}</Text>
              </View>
            );
          })
        )}
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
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
    paddingBottom: 10,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1A1A2E' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  totalCard: {
    margin: 20,
    borderRadius: 20,
    padding: 24,
    backgroundColor: '#6C63FF',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '500' },
  totalAmount: { color: '#FFF', fontSize: 38, fontWeight: '800', marginTop: 4 },
  budgetSection: { marginTop: 16 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  budgetText: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },
  budgetWarning: { color: '#FFE082', fontSize: 11, marginTop: 6 },
  filterRow: { paddingHorizontal: 16, marginBottom: 10 },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EEF0F8',
    marginRight: 8,
  },
  filterBtnActive: { backgroundColor: '#6C63FF' },
  filterText: { fontSize: 13, color: '#888', fontWeight: '500' },
  filterTextActive: { color: '#FFF', fontWeight: '600' },
  statsRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginTop: 6 },
  statLabel: { fontSize: 11, color: '#AAA', marginTop: 2 },
  chartCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 12 },
  catRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  catName: { flex: 1, fontSize: 14, color: '#444' },
  catAmount: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  txnRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  txnIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txnInfo: { flex: 1 },
  txnTitle: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  txnMeta: { fontSize: 12, color: '#AAA', marginTop: 2 },
  txnAmount: { fontSize: 14, fontWeight: '700', color: '#FF6B6B' },
  emptyState: { alignItems: 'center', paddingVertical: 30 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#CCC', marginTop: 12 },
  emptySubText: { fontSize: 13, color: '#DDD', marginTop: 4 },
});
