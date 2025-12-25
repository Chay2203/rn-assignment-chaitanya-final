import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';
import { Colors, Spacing, FontSizes, BorderRadius, Fonts, Shadows } from '../../constants/theme';

interface CategoryData {
  _id: string;
  total: number;
  count: number;
}

interface Insight {
  category: string;
  changePercent: number;
  message: string;
  currentAmount: number;
}

export default function Stats() {
  const [period, setPeriod] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Month');
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [total, setTotal] = useState(0);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const [catRes, insightRes] = await Promise.all([
        api.getCategoryBreakdown(),
        api.getInsights()
      ]);
      setCategories(catRes.breakdown || []);
      setTotal(catRes.total || 0);
      setInsights(insightRes.insights || []);
    } catch (error) {
      console.log('Error:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  const getCategoryColor = (category: string) => {
    return Colors.categories[category as keyof typeof Colors.categories] || Colors.categories.Other;
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      Food: 'restaurant-outline',
      Transport: 'car-outline',
      Shopping: 'bag-outline',
      Entertainment: 'film-outline',
      Bills: 'receipt-outline',
      Health: 'medical-outline',
      Education: 'school-outline',
      Other: 'ellipsis-horizontal'
    };
    return icons[category] || 'ellipsis-horizontal';
  };

  const maxAmount = Math.max(...categories.map(c => c.total), 1);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Statistics</Text>
        <Text style={styles.subtitle}>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
      </View>

      <View style={styles.periodContainer}>
        {(['Day', 'Week', 'Month', 'Year'] as const).map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodTab, period === p && styles.periodTabActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Spending</Text>
        <Text style={styles.totalAmount}>${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
      </View>

      {categories.length > 0 && (
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>By Category</Text>
          <View style={styles.barChart}>
            {categories.slice(0, 6).map((cat) => {
              const catColor = getCategoryColor(cat._id);
              const barHeight = Math.max((cat.total / maxAmount) * 100, 8);
              return (
                <View key={cat._id} style={styles.barContainer}>
                  <Text style={styles.barValue}>${cat.total.toFixed(0)}</Text>
                  <View style={[styles.bar, { height: barHeight, backgroundColor: catColor.color }]} />
                  <View style={[styles.barIcon, { backgroundColor: catColor.bg }]}>
                    <Ionicons name={getCategoryIcon(cat._id) as any} size={14} color={catColor.icon} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Breakdown</Text>
        {categories.map(cat => {
          const catColor = getCategoryColor(cat._id);
          const percentage = total > 0 ? (cat.total / total) * 100 : 0;
          return (
            <View key={cat._id} style={styles.categoryCard}>
              <View style={[styles.categoryIcon, { backgroundColor: catColor.bg }]}>
                <Ionicons name={getCategoryIcon(cat._id) as any} size={20} color={catColor.icon} />
              </View>
              <View style={styles.categoryInfo}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName}>{cat._id}</Text>
                  <Text style={styles.categoryAmount}>${cat.total.toFixed(2)}</Text>
                </View>
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: catColor.color }]} />
                </View>
                <Text style={styles.categoryMeta}>{cat.count} transactions</Text>
              </View>
            </View>
          );
        })}

        {categories.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="pie-chart-outline" size={32} color={Colors.textTertiary} />
            </View>
            <Text style={styles.emptyText}>No data yet</Text>
            <Text style={styles.emptySubtext}>Start tracking to see your stats</Text>
          </View>
        )}
      </View>

      {insights.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Insights</Text>
          {insights.map((insight, index) => (
            <View key={index} style={styles.insightCard}>
              <View style={[styles.insightIcon, { backgroundColor: insight.changePercent > 0 ? '#FEF2F2' : '#ECFDF5' }]}>
                <Ionicons
                  name={insight.changePercent > 0 ? 'trending-up' : 'trending-down'}
                  size={20}
                  color={insight.changePercent > 0 ? Colors.error : Colors.success}
                />
              </View>
              <View style={styles.insightInfo}>
                <Text style={styles.insightText}>{insight.message}</Text>
                <Text style={styles.insightAmount}>
                  ${insight.currentAmount.toFixed(2)} this month
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.sm
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.xl,
    color: Colors.text
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2
  },
  periodContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.lg,
    ...Shadows.sm
  },
  periodTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.sm
  },
  periodTabActive: {
    backgroundColor: Colors.primary
  },
  periodText: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary
  },
  periodTextActive: {
    color: Colors.white
  },
  totalCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md
  },
  totalLabel: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs
  },
  totalAmount: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.display,
    color: Colors.text,
    letterSpacing: -1
  },
  chartSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg
  },
  sectionTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.md
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    height: 180,
    ...Shadows.sm
  },
  barContainer: {
    alignItems: 'center',
    flex: 1
  },
  barValue: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 4
  },
  bar: {
    width: 20,
    borderRadius: 10,
    marginBottom: 8
  },
  barIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg
  },
  categoryCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  categoryInfo: {
    flex: 1,
    marginLeft: Spacing.md
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  categoryName: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.md,
    color: Colors.text
  },
  categoryAmount: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text
  },
  progressContainer: {
    height: 4,
    backgroundColor: Colors.grayLight,
    borderRadius: 2,
    marginBottom: 4
  },
  progressBar: {
    height: 4,
    borderRadius: 2
  },
  categoryMeta: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
    color: Colors.textTertiary
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm
  },
  insightIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  insightInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center'
  },
  insightText: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.text
  },
  insightAmount: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
    color: Colors.textTertiary,
    marginTop: 2
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.grayLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md
  },
  emptyText: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.md,
    color: Colors.textSecondary
  },
  emptySubtext: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textTertiary,
    marginTop: 4
  }
});
