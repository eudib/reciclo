import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Text,
  Alert,
  StatusBar,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../theme/glassmorphism';
import { Task, Habit, Category } from '../types';
import { HeaderSection } from '../components/home/HeaderSection';
import { ProgressHeroCard } from '../components/home/ProgressHeroCard';
import { QuickActions } from '../components/home/QuickActions';
import { CategoryTabs } from '../components/home/CategoryTabs';
import { TaskCard } from '../components/home/TaskCard';
import { HabitCarousel } from '../components/home/HabitCard';
import { GlassBottomDock, NavTab } from '../components/navigation/GlassBottomDock';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';

const { width } = Dimensions.get('window');

// Dados iniciais representativos e contextualizados para UPX / Produtividade
const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Finalizar protótipo da tela inicial do app no React Native & Expo',
    time: 'Hoje, 11:30',
    priority: 'alta',
    category: 'facens',
    completed: true,
    project: 'UPX Facens',
  },
  {
    id: '2',
    title: 'Revisão das rotas e contratos da API com a equipe de backend',
    time: 'Hoje, 14:00',
    priority: 'alta',
    category: 'facens',
    completed: false,
    project: 'UPX • Engenharia',
  },
  {
    id: '3',
    title: 'Elaborar relatório de métricas de usabilidade e testes de UI',
    time: 'Hoje, 16:30',
    priority: 'media',
    category: 'trabalho',
    completed: false,
    project: 'Pesquisa UX',
  },
  {
    id: '4',
    title: 'Ajustar tokens de cores e desfoque do Glassmorphism no tema',
    time: 'Hoje, 18:00',
    priority: 'media',
    category: 'facens',
    completed: false,
    project: 'Design System',
  },
  {
    id: '5',
    title: 'Treino funcional & 30 min de caminhada ao ar livre',
    time: 'Hoje, 19:30',
    priority: 'baixa',
    category: 'pessoal',
    completed: false,
    project: 'Saúde & Bem-Estar',
  },
];

const INITIAL_HABITS: Habit[] = [
  {
    id: 'h1',
    title: 'Hidratação',
    icon: '💧',
    current: 5,
    target: 8,
    unit: 'copos',
    streakDays: 14,
    accentColor: COLORS.cyanNeon,
  },
  {
    id: 'h2',
    title: 'Estudo Diário',
    icon: '📚',
    current: 45,
    target: 60,
    unit: 'min',
    streakDays: 9,
    accentColor: COLORS.violetNeon,
  },
  {
    id: 'h3',
    title: 'Código Limpo',
    icon: '💻',
    current: 1,
    target: 1,
    unit: 'PR',
    streakDays: 21,
    accentColor: COLORS.emeraldNeon,
  },
  {
    id: 'h4',
    title: 'Mindfulness',
    icon: '🧘',
    current: 10,
    target: 15,
    unit: 'min',
    streakDays: 5,
    accentColor: COLORS.amberNeon,
  },
];

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();

  // Estados
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [selectedCategory, setSelectedCategory] = useState<Category>('todas');
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // Timer Pomodoro
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);

  // Efeito do Timer Pomodoro
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      Alert.alert('Sessão Concluída! 🎉', 'Excelente foco! Hora de um descanso merecido de 5 minutos.');
      setTimerSeconds(25 * 60);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  // Ações de Tarefa
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleIncrementHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId) {
          const next = habit.current + 1;
          return { ...habit, current: next > habit.target ? habit.target : next };
        }
        return habit;
      })
    );
  };

  const handleToggleTimer = () => {
    setIsTimerRunning((prev) => !prev);
  };

  // Contadores por categoria
  const taskCounts = tasks.reduce(
    (acc, task) => {
      acc.todas += 1;
      if (task.category in acc) {
        acc[task.category as Category] += 1;
      }
      return acc;
    },
    { todas: 0, facens: 0, trabalho: 0, pessoal: 0, habitos: 0 } as Record<Category, number>
  );

  // Tarefas filtradas
  const filteredTasks = tasks.filter((task) => {
    if (selectedCategory === 'todas') return true;
    if (selectedCategory === 'habitos') return false;
    return task.category === selectedCategory;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ======================================================== */}
      {/* BACKGROUND MESH GRADIENTS (Orbes Luminosos sob o Vidro) */}
      {/* ======================================================== */}
      <View style={styles.backgroundMeshContainer} pointerEvents="none">
        {/* Orbe 1: Ciano/Azul no canto superior esquerdo */}
        <LinearGradient
          colors={['rgba(6, 182, 212, 0.35)', 'rgba(6, 182, 212, 0.05)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.orbTopLeft}
        />

        {/* Orbe 2: Violeta/Magenta no centro direito */}
        <LinearGradient
          colors={['rgba(139, 92, 246, 0.32)', 'rgba(236, 72, 153, 0.1)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.orbCenterRight}
        />

        {/* Orbe 3: Esmeralda no canto inferior */}
        <LinearGradient
          colors={['rgba(16, 185, 129, 0.2)', 'rgba(6, 182, 212, 0.05)', 'transparent']}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.orbBottomLeft}
        />
      </View>

      {/* Conteúdo Principal com ScrollView */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top, 16), paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* 1. Cabeçalho */}
        <HeaderSection
          userName="Gabriel"
          streakCount={12}
          onNotificationPress={() =>
            Alert.alert('Notificações 🔔', 'Você concluiu 3 tarefas esta manhã e manteve sua sequência de 12 dias!')
          }
          onProfilePress={() =>
            Alert.alert('Perfil 👤', 'Gabriel Martins\nEngenharia de Computação • Facens')
          }
        />

        {/* 2. Hero Widget com Métricas & Pomodoro */}
        <ProgressHeroCard
          completedTasks={completedCount}
          totalTasks={tasks.length}
          isTimerRunning={isTimerRunning}
          timerSeconds={timerSeconds}
          onToggleTimer={handleToggleTimer}
          onTimerSettingsPress={() =>
            Alert.alert('Configurações do Pomodoro ⏱️', 'Duração: 25 min\nPausa Curta: 5 min\nPausa Longa: 15 min')
          }
        />

        {/* 3. Ações Rápidas */}
        <QuickActions
          onNewTaskPress={() =>
            Alert.alert('Nova Tarefa ✍️', 'Formulário de criação com título, prioridade, horário e tags de projeto.')
          }
          onStartFocusPress={handleToggleTimer}
          onNewNotePress={() =>
            Alert.alert('Nova Anotação 📝', 'Anotação rápida com sincronização local em andamento.')
          }
          onAnalyticsPress={() =>
            Alert.alert('Métricas de Produtividade 📊', 'Tempo focado hoje: 2h 45m\nTaxa de conclusão: 75%\nPico de foco: 09:30 - 11:30')
          }
        />

        {/* 4. Carrossel de Hábitos Diários */}
        <HabitCarousel habits={habits} onIncrementHabit={handleIncrementHabit} />

        {/* 5. Seção de Tarefas & Abas */}
        <View style={styles.tasksSectionHeader}>
          <View style={styles.tasksTitleRow}>
            <Text style={styles.tasksTitle}>Tarefas de Hoje</Text>
            <View style={styles.tasksBadge}>
              <Text style={styles.tasksBadgeText}>
                {completedCount}/{tasks.length}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert('Filtros', 'Opções de ordenação por prioridade, prazo e status.')
            }
            style={styles.filterBtn}
          >
            <Ionicons name="filter-outline" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Abas de Categoria */}
        <CategoryTabs
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          taskCounts={taskCounts}
        />

        {/* Lista de Tarefas Filtradas */}
        <View style={styles.tasksListContainer}>
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggleTask}
                onPress={(item) =>
                  Alert.alert(
                    item.title,
                    `Projeto: ${item.project}\nHorário: ${item.time}\nPrioridade: ${item.priority.toUpperCase()}`
                  )
                }
              />
            ))
          ) : (
            <GlassCard style={styles.emptyStateCard}>
              <Ionicons name="checkmark-done-circle" size={40} color={COLORS.emeraldNeon} />
              <Text style={styles.emptyStateTitle}>Nenhuma tarefa pendente!</Text>
              <Text style={styles.emptyStateSubtitle}>
                Todas as tarefas desta categoria foram concluídas com sucesso.
              </Text>
              <GlassButton
                label="Adicionar Nova Tarefa"
                variant="accent"
                size="sm"
                onPress={() =>
                  Alert.alert('Nova Tarefa', 'Abrir modal de inclusão de tarefa.')
                }
                style={{ marginTop: 12 }}
              />
            </GlassCard>
          )}
        </View>
      </ScrollView>

      {/* 6. Barra de Navegação Flutuante em Vidro (Bottom Dock) */}
      <GlassBottomDock activeTab={activeTab} onSelectTab={setActiveTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  backgroundMeshContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orbTopLeft: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: (width * 0.75) / 2,
    opacity: 0.85,
  },
  orbCenterRight: {
    position: 'absolute',
    top: '32%',
    right: -80,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: (width * 0.8) / 2,
    opacity: 0.7,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: 50,
    left: -60,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: (width * 0.7) / 2,
    opacity: 0.65,
  },
  scrollContent: {
    flexGrow: 1,
  },
  tasksSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  tasksTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tasksTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  tasksBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.glassBorderSubtle,
  },
  tasksBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.cyanNeon,
  },
  filterBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: COLORS.glassBorderSubtle,
  },
  tasksListContainer: {
    paddingHorizontal: 20,
  },
  emptyStateCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 10,
  },
  emptyStateSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
