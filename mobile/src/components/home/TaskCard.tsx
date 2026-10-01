import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Task, Priority } from '../../types';
import { COLORS } from '../../theme/glassmorphism';

interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onPress?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onPress }) => {
  const getPriorityConfig = (priority: Priority) => {
    switch (priority) {
      case 'alta':
        return {
          label: 'Alta',
          color: COLORS.priorityHigh,
          bg: COLORS.priorityHighBg,
          border: COLORS.priorityHighBorder,
        };
      case 'media':
        return {
          label: 'Média',
          color: COLORS.priorityMedium,
          bg: COLORS.priorityMediumBg,
          border: COLORS.priorityMediumBorder,
        };
      case 'baixa':
        return {
          label: 'Baixa',
          color: COLORS.priorityLow,
          bg: COLORS.priorityLowBg,
          border: COLORS.priorityLowBorder,
        };
    }
  };

  const priorityConfig = getPriorityConfig(task.priority);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress && onPress(task)}
      style={[
        styles.cardContainer,
        task.completed && styles.cardContainerCompleted,
      ]}
    >
      {/* Camada de BlurView */}
      <BlurView
        intensity={task.completed ? 30 : 55}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />

      {/* Gradiente sutil no topo do card para efeito de luz incidente */}
      <LinearGradient
        colors={[
          'rgba(255, 255, 255, 0.08)',
          'rgba(255, 255, 255, 0.02)',
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.cardContent}>
        {/* Checkbox Interativo com Efeito de Vidro */}
        <Pressable
          onPress={() => onToggle(task.id)}
          style={[
            styles.checkbox,
            task.completed && styles.checkboxCompleted,
          ]}
          hitSlop={8}
        >
          {task.completed ? (
            <LinearGradient
              colors={[COLORS.cyanNeon, COLORS.violetNeon]}
              style={styles.checkboxGradient}
            >
              <Ionicons name="checkmark-sharp" size={14} color="#FFFFFF" />
            </LinearGradient>
          ) : (
            <View style={styles.checkboxUnchecked} />
          )}
        </Pressable>

        {/* Informações da Tarefa */}
        <View style={styles.taskInfo}>
          <Text
            style={[
              styles.taskTitle,
              task.completed && styles.taskTitleCompleted,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {/* Metadados: Projeto, Horário e Prioridade */}
          <View style={styles.metaRow}>
            {/* Tag do Projeto */}
            <View style={styles.projectPill}>
              <Text style={styles.projectPillText}>{task.project}</Text>
            </View>

            {/* Horário */}
            <View style={styles.timeTag}>
              <Ionicons
                name="time-outline"
                size={12}
                color={COLORS.textMuted}
                style={styles.timeIcon}
              />
              <Text style={styles.timeText}>{task.time}</Text>
            </View>

            {/* Badge de Prioridade */}
            <View
              style={[
                styles.priorityBadge,
                {
                  backgroundColor: priorityConfig.bg,
                  borderColor: priorityConfig.border,
                },
              ]}
            >
              <View
                style={[
                  styles.priorityDot,
                  { backgroundColor: priorityConfig.color },
                ]}
              />
              <Text
                style={[
                  styles.priorityText,
                  { color: priorityConfig.color },
                ]}
              >
                {priorityConfig.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Indicador de Ação */}
        <TouchableOpacity
          onPress={() => onToggle(task.id)}
          style={styles.chevronAction}
          hitSlop={10}
        >
          <Ionicons
            name={task.completed ? 'reload-outline' : 'ellipsis-vertical'}
            size={16}
            color={COLORS.textMuted}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glassSurface,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  cardContainerCompleted: {
    opacity: 0.65,
    borderColor: COLORS.glassBorderSubtle,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    zIndex: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  checkboxUnchecked: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  checkboxCompleted: {
    borderWidth: 0,
  },
  checkboxGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  projectPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: COLORS.glassBorderSubtle,
  },
  projectPillText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    marginRight: 3,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  priorityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  chevronAction: {
    padding: 6,
    marginLeft: 6,
  },
});
