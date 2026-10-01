import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Habit } from '../../types';
import { COLORS } from '../../theme/glassmorphism';

interface HabitCardProps {
  habits: Habit[];
  onIncrementHabit: (habitId: string) => void;
}

export const HabitCarousel: React.FC<HabitCardProps> = ({
  habits,
  onIncrementHabit,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Hábitos & Rotina</Text>
        <TouchableOpacity activeOpacity={0.7} style={styles.seeAllBtn}>
          <Text style={styles.seeAllText}>Ver todos</Text>
          <Ionicons name="chevron-forward" size={14} color={COLORS.cyanNeon} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {habits.map((habit) => {
          const progress = Math.min(
            Math.round((habit.current / habit.target) * 100),
            100
          );
          const isDone = habit.current >= habit.target;

          return (
            <TouchableOpacity
              key={habit.id}
              activeOpacity={0.8}
              onPress={() => onIncrementHabit(habit.id)}
              style={styles.card}
            >
              <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />

              {/* Destaque sutil no topo */}
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.08)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.topCardRow}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      borderColor: `${habit.accentColor}50`,
                      backgroundColor: `${habit.accentColor}18`,
                    },
                  ]}
                >
                  <Text style={styles.iconEmoji}>{habit.icon}</Text>
                </View>

                {/* Badge de Streak */}
                <View style={styles.streakBadge}>
                  <Text style={styles.streakText}>🔥 {habit.streakDays}d</Text>
                </View>
              </View>

              <Text style={styles.habitTitle} numberOfLines={1}>
                {habit.title}
              </Text>

              <View style={styles.progressRow}>
                <Text style={styles.progressFraction}>
                  {habit.current}/{habit.target} {habit.unit}
                </Text>
                <Text
                  style={[
                    styles.progressPercent,
                    isDone && { color: COLORS.emeraldNeon },
                  ]}
                >
                  {isDone ? 'Feito ✓' : `${progress}%`}
                </Text>
              </View>

              {/* Barra de progresso com a cor de acento do hábito */}
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${progress}%`,
                      backgroundColor: habit.accentColor,
                    },
                  ]}
                />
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
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 13,
    color: COLORS.cyanNeon,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  card: {
    width: 148,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glassSurface,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  topCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconEmoji: {
    fontSize: 16,
  },
  streakBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.glassBorderSubtle,
  },
  streakText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.amberNeon,
  },
  habitTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressFraction: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2.5,
  },
});
