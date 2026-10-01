import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { COLORS } from '../../theme/glassmorphism';

interface HeaderSectionProps {
  userName?: string;
  streakCount?: number;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  userName = 'Gabriel',
  streakCount = 12,
  onNotificationPress,
  onProfilePress,
}) => {
  // Saudação contextual baseada no horário do dia
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    };
    const formatted = new Intl.DateTimeFormat('pt-BR', options).format(new Date());
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  return (
    <View style={styles.container}>
      {/* Informações do Usuário & Saudação */}
      <View style={styles.userRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onProfilePress}
          style={styles.avatarWrapper}
        >
          {/* Anel luminoso em gradiente ao redor do avatar */}
          <LinearGradient
            colors={[COLORS.cyanNeon, COLORS.violetNeon, COLORS.magentaNeon]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarBorder}
          >
            <View style={styles.avatarInner}>
              <Text style={styles.avatarInitials}>
                {userName.substring(0, 2).toUpperCase()}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.textContainer}>
          <Text style={styles.greetingText}>
            {getGreeting()}, <Text style={styles.userNameHighlight}>{userName}</Text> 👋
          </Text>
          <Text style={styles.dateText}>{getFormattedDate()}</Text>
        </View>

        <View style={styles.actionsRight}>
          {/* Badge de Streak / Dias de Foco */}
          <View style={styles.streakBadge}>
            <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakNumber}>{streakCount}d</Text>
          </View>

          {/* Botão de Notificações em Vidro */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onNotificationPress}
            style={styles.iconButton}
          >
            <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
            <Ionicons name="notifications-outline" size={20} color={COLORS.textPrimary} />
            {/* Ponto indicador de novas notificações */}
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarWrapper: {
    marginRight: 12,
  },
  avatarBorder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    backgroundColor: COLORS.bgDarkElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  textContainer: {
    flex: 1,
  },
  greetingText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  userNameHighlight: {
    color: COLORS.cyanNeon,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    overflow: 'hidden',
  },
  streakFire: {
    fontSize: 13,
    marginRight: 4,
  },
  streakNumber: {
    color: COLORS.amberNeon,
    fontSize: 12,
    fontWeight: '700',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glassSurface,
    overflow: 'hidden',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.roseNeon,
    borderWidth: 1.5,
    borderColor: COLORS.bgDark,
  },
});
