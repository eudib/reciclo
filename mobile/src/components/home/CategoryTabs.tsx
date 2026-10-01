import React from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Category } from '../../types';
import { COLORS } from '../../theme/glassmorphism';

interface CategoryTabsProps {
  selectedCategory: Category;
  onSelectCategory: (cat: Category) => void;
  taskCounts: Record<Category, number>;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  selectedCategory,
  onSelectCategory,
  taskCounts,
}) => {
  const tabs: { id: Category; label: string }[] = [
    { id: 'todas', label: 'Todas' },
    { id: 'facens', label: 'Facens / UPX' },
    { id: 'trabalho', label: 'Trabalho' },
    { id: 'pessoal', label: 'Pessoal' },
    { id: 'habitos', label: 'Hábitos' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab) => {
          const isActive = selectedCategory === tab.id;
          const count = taskCounts[tab.id] ?? 0;

          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.75}
              onPress={() => onSelectCategory(tab.id)}
              style={[
                styles.tabPill,
                isActive ? styles.tabPillActive : styles.tabPillInactive,
              ]}
            >
              {/* BlurView de fundo */}
              <BlurView
                intensity={isActive ? 60 : 35}
                tint="dark"
                style={StyleSheet.absoluteFill}
              />

              {/* Destaque sutil de gradiente quando ativo */}
              {isActive && (
                <LinearGradient
                  colors={['rgba(139, 92, 246, 0.35)', 'rgba(6, 182, 212, 0.2)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              )}

              <Text
                style={[
                  styles.tabLabel,
                  isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                ]}
              >
                {tab.label}
              </Text>

              {/* Contador de tarefas na categoria */}
              <View
                style={[
                  styles.badgeCount,
                  isActive ? styles.badgeCountActive : styles.badgeCountInactive,
                ]}
              >
                <Text
                  style={[
                    styles.badgeCountText,
                    isActive ? styles.badgeCountTextActive : styles.badgeCountTextInactive,
                  ]}
                >
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tabPillActive: {
    borderColor: 'rgba(139, 92, 246, 0.65)',
    shadowColor: COLORS.violetNeon,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  tabPillInactive: {
    borderColor: COLORS.glassBorderSubtle,
    backgroundColor: COLORS.glassSurfaceSubtle,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginRight: 6,
  },
  tabLabelActive: {
    color: COLORS.textPrimary,
  },
  tabLabelInactive: {
    color: COLORS.textMuted,
  },
  badgeCount: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeCountActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  badgeCountInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  badgeCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeCountTextActive: {
    color: '#FFFFFF',
  },
  badgeCountTextInactive: {
    color: COLORS.textMuted,
  },
});
