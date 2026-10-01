import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../theme/glassmorphism';

export type NavTab = 'home' | 'calendar' | 'focus' | 'projects' | 'profile';

interface GlassBottomDockProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const GlassBottomDock: React.FC<GlassBottomDockProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 12);

  const navItems: { id: NavTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { id: 'home', label: 'Início', icon: 'home' },
    { id: 'calendar', label: 'Agenda', icon: 'calendar-outline' },
    { id: 'focus', label: 'Foco', icon: 'hourglass-outline' },
    { id: 'projects', label: 'Projetos', icon: 'folder-outline' },
    { id: 'profile', label: 'Perfil', icon: 'person-outline' },
  ];

  return (
    <View style={[styles.wrapper, { bottom: bottomPadding }]}>
      <View style={styles.dockContainer}>
        {/* Camada nativa de BlurView fosca */}
        <BlurView intensity={75} tint="dark" style={StyleSheet.absoluteFill} />

        {/* Gradiente sutil de borda e reflexo superior */}
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0.15)',
            'rgba(255, 255, 255, 0.02)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.itemsRow}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.7}
                onPress={() => onSelectTab(item.id)}
                style={[
                  styles.tabItem,
                  isActive && styles.tabItemActive,
                ]}
              >
                {isActive && (
                  <LinearGradient
                    colors={['rgba(139, 92, 246, 0.35)', 'rgba(6, 182, 212, 0.25)']}
                    style={StyleSheet.absoluteFill}
                  />
                )}

                <Ionicons
                  name={item.icon}
                  size={20}
                  color={isActive ? COLORS.cyanNeon : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 100,
  },
  dockContainer: {
    width: '100%',
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'rgba(11, 13, 27, 0.65)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 10,
  },
  itemsRow: {
    flexDirection: 'row',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  tabItemActive: {
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.5)',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: COLORS.textMuted,
  },
});
