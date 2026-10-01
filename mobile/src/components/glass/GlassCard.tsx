import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GLASS_STYLES } from '../../theme/glassmorphism';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: 'dark' | 'light' | 'default';
  borderRadius?: number;
  highlightGlow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  intensity = 60,
  tint = 'dark',
  borderRadius = 24,
  highlightGlow = false,
}) => {
  return (
    <View
      style={[
        GLASS_STYLES.card,
        { borderRadius },
        highlightGlow && styles.highlightGlow,
        style,
      ]}
    >
      {/* Camada nativa de Blur do Expo */}
      <BlurView
        intensity={intensity}
        tint={tint}
        style={StyleSheet.absoluteFill}
      />

      {/* Camada sutil de gradiente de refração óptica do vidro */}
      <LinearGradient
        colors={[
          'rgba(255, 255, 255, 0.12)',
          'rgba(255, 255, 255, 0.03)',
          'rgba(255, 255, 255, 0.01)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Conteúdo interno com padding customizável */}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 16,
    zIndex: 2,
  },
  highlightGlow: {
    borderColor: 'rgba(139, 92, 246, 0.45)',
    shadowColor: COLORS.violetNeon,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
});
