import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { COLORS } from '../../theme/glassmorphism';

interface QuickActionsProps {
  onNewTaskPress: () => void;
  onStartFocusPress: () => void;
  onNewNotePress: () => void;
  onAnalyticsPress: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onNewTaskPress,
  onStartFocusPress,
  onNewNotePress,
  onAnalyticsPress,
}) => {
  const actions = [
    {
      id: 'task',
      label: 'Nova Tarefa',
      icon: 'add-circle-outline' as const,
      color: COLORS.cyanNeon,
      onPress: onNewTaskPress,
    },
    {
      id: 'focus',
      label: 'Modo Foco',
      icon: 'hourglass-outline' as const,
      color: COLORS.violetNeon,
      onPress: onStartFocusPress,
    },
    {
      id: 'note',
      label: 'Anotação',
      icon: 'document-text-outline' as const,
      color: COLORS.emeraldNeon,
      onPress: onNewNotePress,
    },
    {
      id: 'stats',
      label: 'Métricas',
      icon: 'stats-chart-outline' as const,
      color: COLORS.amberNeon,
      onPress: onAnalyticsPress,
    },
  ];

  return (
    <View style={styles.container}>
      {actions.map((action) => (
        <TouchableOpacity
          key={action.id}
          activeOpacity={0.75}
          onPress={action.onPress}
          style={styles.actionCard}
        >
          <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
          
          <View style={[styles.iconContainer, { borderColor: `${action.color}40` }]}>
            <Ionicons name={action.icon} size={20} color={action.color} />
          </View>
          
          <Text style={styles.actionLabel} numberOfLines={1}>
            {action.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glassSurface,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
