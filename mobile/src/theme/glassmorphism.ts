import { ViewStyle } from 'react-native';

export const COLORS = {
  // Cores de base escura cósmica
  bgDark: '#0A0C1A',
  bgDarkSecondary: '#11152C',
  bgDarkElevated: '#171B38',

  // Acentos vibrantes / Neon
  cyanNeon: '#06B6D4',
  violetNeon: '#8B5CF6',
  magentaNeon: '#EC4899',
  emeraldNeon: '#10B981',
  amberNeon: '#F59E0B',
  roseNeon: '#F43F5E',

  // Vidro & Translúcidos
  glassSurface: 'rgba(255, 255, 255, 0.08)',
  glassSurfaceHeavy: 'rgba(255, 255, 255, 0.14)',
  glassSurfaceActive: 'rgba(255, 255, 255, 0.18)',
  glassSurfaceSubtle: 'rgba(255, 255, 255, 0.04)',

  // Bordas de Vidro (simulam a refração de borda chanfrada)
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  glassBorderBright: 'rgba(255, 255, 255, 0.35)',
  glassBorderSubtle: 'rgba(255, 255, 255, 0.09)',

  // Tipografia
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.76)',
  textMuted: 'rgba(255, 255, 255, 0.45)',
  textDim: 'rgba(255, 255, 255, 0.3)',

  // Prioridades
  priorityHigh: '#F87171',
  priorityHighBg: 'rgba(248, 113, 113, 0.16)',
  priorityHighBorder: 'rgba(248, 113, 113, 0.32)',

  priorityMedium: '#FBBF24',
  priorityMediumBg: 'rgba(251, 191, 36, 0.16)',
  priorityMediumBorder: 'rgba(251, 191, 36, 0.32)',

  priorityLow: '#34D399',
  priorityLowBg: 'rgba(52, 211, 153, 0.16)',
  priorityLowBorder: 'rgba(52, 211, 153, 0.32)',
};

export const GLASS_STYLES: { [key: string]: ViewStyle } = {
  card: {
    backgroundColor: COLORS.glassSurface,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
  cardSubtle: {
    backgroundColor: COLORS.glassSurfaceSubtle,
    borderColor: COLORS.glassBorderSubtle,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  pill: {
    backgroundColor: COLORS.glassSurface,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 999,
    overflow: 'hidden',
  },
  pillActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.28)',
    borderColor: 'rgba(139, 92, 246, 0.65)',
    borderWidth: 1,
    borderRadius: 999,
    shadowColor: COLORS.violetNeon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 4,
  },
};
