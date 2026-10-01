import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/glassmorphism';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  variant?: 'glass' | 'accent' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  label,
  onPress,
  icon,
  variant = 'glass',
  size = 'md',
  style,
  textStyle,
  disabled = false,
}) => {
  const isAccent = variant === 'accent';
  const isSubtle = variant === 'subtle';

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.container,
        styles[size],
        isAccent && styles.accentContainer,
        isSubtle && styles.subtleContainer,
        disabled && styles.disabled,
        style,
      ]}
    >
      {/* Camada para botões em vidro */}
      {!isAccent && (
        <BlurView
          intensity={50}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
      )}

      {/* Gradiente iluminado para o botão com destaque de ação */}
      {isAccent && (
        <LinearGradient
          colors={['#8B5CF6', '#6366F1', '#4F46E5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      )}

      {icon && <>{icon}</>}
      <Text
        style={[
          styles.text,
          styles[`text_${size}` as keyof typeof styles],
          isAccent && styles.accentText,
          textStyle,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.glassBorderBright,
    backgroundColor: COLORS.glassSurface,
    overflow: 'hidden',
  },
  accentContainer: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: COLORS.violetNeon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 6,
  },
  subtleContainer: {
    borderColor: COLORS.glassBorderSubtle,
    backgroundColor: COLORS.glassSurfaceSubtle,
  },
  disabled: {
    opacity: 0.45,
  },
  sm: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  md: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  lg: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    gap: 10,
  },
  text: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  text_sm: {
    fontSize: 12,
  },
  text_md: {
    fontSize: 14,
  },
  text_lg: {
    fontSize: 16,
  },
  accentText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
