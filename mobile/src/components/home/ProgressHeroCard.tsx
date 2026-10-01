import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../glass/GlassCard';
import { COLORS } from '../../theme/glassmorphism';

interface ProgressHeroCardProps {
  completedTasks: number;
  totalTasks: number;
  isTimerRunning: boolean;
  timerSeconds: number;
  onToggleTimer: () => void;
  onTimerSettingsPress?: () => void;
}

export const ProgressHeroCard: React.FC<ProgressHeroCardProps> = ({
  completedTasks,
  totalTasks,
  isTimerRunning,
  timerSeconds,
  onToggleTimer,
  onTimerSettingsPress,
}) => {
  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <GlassCard style={styles.glassCard} highlightGlow contentStyle={styles.cardContent}>
        {/* Topo do Card: Título e Score */}
        <View style={styles.topRow}>
          <View style={styles.badgeContainer}>
            <LinearGradient
              colors={['rgba(6, 182, 212, 0.25)', 'rgba(139, 92, 246, 0.25)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.scoreBadge}
            >
              <Ionicons name="sparkles" size={13} color={COLORS.cyanNeon} />
              <Text style={styles.scoreBadgeText}>Meta do Dia • 94 pts</Text>
            </LinearGradient>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onTimerSettingsPress}
            style={styles.moreButton}
          >
            <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Bloco Central: Progresso e Contador */}
        <View style={styles.statsRow}>
          <View style={styles.progressInfo}>
            <Text style={styles.percentageText}>{percentage}%</Text>
            <Text style={styles.progressSubtext}>
              {completedTasks} de {totalTasks} tarefas concluídas
            </Text>
          </View>

          {/* Barra de Progresso com Gradiente Neon */}
          <View style={styles.progressBarBackground}>
            <LinearGradient
              colors={[COLORS.cyanNeon, COLORS.violetNeon]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${Math.min(percentage, 100)}%` }]}
            />
          </View>
        </View>

        {/* Divisor em Vidro */}
        <View style={styles.divider} />

        {/* Bloco Inferior: Quick Pomodoro Focus Bar */}
        <View style={styles.pomodoroRow}>
          <View style={styles.pomodoroLeft}>
            <View style={styles.timerIconBox}>
              <Ionicons
                name="timer-outline"
                size={18}
                color={isTimerRunning ? COLORS.cyanNeon : COLORS.textMuted}
              />
            </View>
            <View>
              <Text style={styles.pomodoroLabel}>
                {isTimerRunning ? 'Sessão de Foco Ativa' : 'Pausa • Pronto para Focar'}
              </Text>
              <Text style={styles.pomodoroSubtitle}>UPX Facens • Trabalho Profundo</Text>
            </View>
          </View>

          <View style={styles.pomodoroRight}>
            <Text
              style={[
                styles.timerDisplay,
                isTimerRunning && styles.timerDisplayActive,
              ]}
            >
              {formatTimer(timerSeconds)}
            </Text>

            {/* Botão Play / Pause com Vidro Iluminado */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onToggleTimer}
              style={[
                styles.playPauseBtn,
                isTimerRunning && styles.playPauseBtnActive,
              ]}
            >
              <LinearGradient
                colors={
                  isTimerRunning
                    ? [COLORS.roseNeon, '#E11D48']
                    : [COLORS.violetNeon, COLORS.cyanNeon]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.btnGradient}
              >
                <Ionicons
                  name={isTimerRunning ? 'pause' : 'play'}
                  size={16}
                  color="#FFFFFF"
                  style={!isTimerRunning ? { marginLeft: 2 } : {}}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  glassCard: {
    borderRadius: 26,
  },
  cardContent: {
    padding: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  badgeContainer: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    gap: 6,
  },
  scoreBadgeText: {
    color: COLORS.cyanNeon,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  moreButton: {
    padding: 4,
  },
  statsRow: {
    marginBottom: 14,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  percentageText: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -1,
  },
  progressSubtext: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 12,
  },
  pomodoroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pomodoroLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  timerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.glassBorderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pomodoroLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pomodoroSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  pomodoroRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timerDisplay: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  timerDisplayActive: {
    color: COLORS.cyanNeon,
  },
  playPauseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    shadowColor: COLORS.violetNeon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  playPauseBtnActive: {
    shadowColor: COLORS.roseNeon,
  },
  btnGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
