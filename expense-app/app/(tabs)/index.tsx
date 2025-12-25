import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Colors, Spacing, FontSizes, BorderRadius, Fonts, Shadows } from '../../constants/theme';

interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMethod: string;
}

export default function Home() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [monthlyRes, dailyRes, expensesRes] = await Promise.all([
        api.getMonthlyStats(),
        api.getDailyStats(),
        api.getExpenses({ page: 1 })
      ]);
      setMonthlyTotal(monthlyRes.total || 0);
      setTodayTotal(dailyRes.total || 0);
      setExpenses(expensesRes.expenses || []);
    } catch (error) {
      console.log('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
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

  const getCategoryColor = (category: string) => {
    return Colors.categories[category as keyof typeof Colors.categories] || Colors.categories.Other;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.name}>{user?.name || 'User'}</Text>
        </View>
        <TouchableOpacity style={styles.avatarButton}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceContent}>
          <Text style={styles.balanceLabel}>This Month</Text>
          <Text style={styles.balanceAmount}>${monthlyTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
          <View style={styles.todayBadge}>
            <Text style={styles.todayLabel}>Today</Text>
            <Text style={styles.todayAmount}>${todayTotal.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.quickStats}>
        {['Food', 'Transport', 'Shopping'].map((cat) => {
          const catColor = getCategoryColor(cat);
          const total = expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
          return (
            <View key={cat} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: catColor.bg }]}>
                <Ionicons name={getCategoryIcon(cat) as any} size={18} color={catColor.icon} />
              </View>
              <Text style={styles.statLabel}>{cat}</Text>
              <Text style={styles.statValue}>${total.toFixed(0)}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {expenses.slice(0, 5).map((expense) => {
          const catColor = getCategoryColor(expense.category);
          return (
            <View key={expense._id} style={styles.transactionCard}>
              <View style={[styles.transactionIcon, { backgroundColor: catColor.bg }]}>
                <Ionicons name={getCategoryIcon(expense.category) as any} size={20} color={catColor.icon} />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionTitle}>{expense.description || expense.category}</Text>
                <Text style={styles.transactionDate}>{formatDate(expense.date)}</Text>
              </View>
              <Text style={styles.transactionAmount}>-${expense.amount.toFixed(2)}</Text>
            </View>
          );
        })}

        {expenses.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={32} color={Colors.textTertiary} />
            </View>
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first expense</Text>
          </View>
        )}
      </View>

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.md
  },
  greeting: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary
  },
  name: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.xl,
    color: Colors.text,
    marginTop: 2
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  avatarText: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.white
  },
  balanceCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.md
  },
  balanceContent: {
    alignItems: 'center'
  },
  balanceLabel: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs
  },
  balanceAmount: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.display,
    color: Colors.text,
    letterSpacing: -1
  },
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.md,
    gap: Spacing.sm
  },
  todayLabel: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.xs,
    color: Colors.primary
  },
  todayAmount: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.primary
  },
  quickStats: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs
  },
  statLabel: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 2
  },
  statValue: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text
  },
  section: {
    paddingHorizontal: Spacing.lg
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md
  },
  sectionTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text
  },
  seeAll: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.primary
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  transactionInfo: {
    flex: 1,
    marginLeft: Spacing.md
  },
  transactionTitle: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.md,
    color: Colors.text
  },
  transactionDate: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
    color: Colors.textTertiary,
    marginTop: 2
  },
  transactionAmount: {
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
    color: Colors.error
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
