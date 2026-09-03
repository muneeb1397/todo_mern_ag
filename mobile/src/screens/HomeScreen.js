// ============================================================
// mobile/src/screens/HomeScreen.js — Main Mobile Dashboard Screen
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTodos } from '../context/TodoContext';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import FilterBar from '../components/FilterBar';
import TodoCard from '../components/TodoCard';
import TodoModal from '../components/TodoModal';
import Loader from '../components/Loader';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  priority: 'all',
};

const HomeScreen = () => {
  const { todos, loading, error, fetchTodos } = useTodos();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.priority !== 'all') params.priority = filters.priority;
    if (filters.status === 'active') params.completed = false;
    if (filters.status === 'completed') params.completed = true;

    await fetchTodos(params);
  }, [filters, fetchTodos]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleOpenCreate = () => {
    setEditingTodo(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (todo) => {
    setEditingTodo(todo);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingTodo(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Navigation */}
      <Navbar />

      {/* Main FlatList combining Progress, Filters, List, and Pull-to-refresh */}
      <FlatList
        data={todos}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TodoCard todo={item} onEdit={handleOpenEdit} />
        )}
        ListHeaderComponent={
          <>
            <ProgressBar todos={todos} />
            <FilterBar filters={filters} onFilterChange={setFilters} />
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          loading ? (
            <Loader message="Fetching tasks..." />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📥</Text>
              <Text style={styles.emptyTitle}>
                {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                  ? 'No matching tasks'
                  : 'No tasks yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                  ? 'Try clearing your search or filter options.'
                  : 'Tap the glowing "+ New Task" button below to add one!'}
              </Text>
            </View>
          )
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.accentLime}
            colors={[COLORS.accentLime, COLORS.accentYellow]}
          />
        }
      />

      {/* Floating Action Button (FAB) for Creating Tasks */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleOpenCreate}
        activeOpacity={0.85}
        accessibilityLabel="Create New Task"
      >
        <Text style={styles.fabIcon}>➕</Text>
        <Text style={styles.fabText}>New Task</Text>
      </TouchableOpacity>

      {/* Create / Edit Modal Dialog */}
      <TodoModal
        visible={modalVisible}
        todo={editingTodo}
        onClose={handleCloseModal}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  listContent: {
    paddingBottom: 90,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
    opacity: 0.8,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
    marginBottom: 6,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: SIZES.xs,
    textAlign: 'center',
    fontFamily: FONTS.regular,
    lineHeight: 18,
    maxWidth: 260,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    backgroundColor: COLORS.accentYellow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.goldYellow,
    ...SHADOWS.yellowGlow,
  },
  fabIcon: {
    fontSize: 16,
  },
  fabText: {
    color: COLORS.textDark,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
});

export default HomeScreen;
