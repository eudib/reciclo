export type Priority = 'alta' | 'media' | 'baixa';

export type Category = 'todas' | 'facens' | 'trabalho' | 'pessoal' | 'habitos';

export interface Task {
  id: string;
  title: string;
  time: string;
  priority: Priority;
  category: Category;
  completed: boolean;
  project: string;
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  current: number;
  target: number;
  unit: string;
  streakDays: number;
  accentColor: string;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  accentColor: string;
  onPress: () => void;
}
