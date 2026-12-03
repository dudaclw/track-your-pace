export type HobbyType = 'study' | 'leisure' | 'health' | 'creative' | 'social' | 'other';
export type Priority = 'low' | 'medium' | 'high';
export type SessionType = 'light' | 'deep-focus' | 'leisure';

export interface Hobby {
  id: string;
  name: string;
  type: HobbyType;
  priority: Priority;
  isActive: boolean;
  icon?: string; // Optional - user can add emoji as customization
  color: string;
  goalMinutesPerWeek?: number;
  goalSessionsPerWeek?: number;
  routineDays?: number[]; // 0-6 for Sunday-Saturday
  createdAt: Date;
}

export interface ActivitySession {
  id: string;
  hobbyId: string;
  date: Date;
  durationMinutes?: number; // Optional - can be added later by user
  sessionType?: SessionType; // Optional - can be added later by user
  notes?: string;
  isPlanned?: boolean; // True if just marked as planned (no time yet)
  createdAt: Date;
}

export interface WeeklyPlan {
  id: string;
  weekStart: Date;
  plannedActivities: PlannedActivity[];
}

export interface PlannedActivity {
  id: string;
  hobbyId: string;
  dayOfWeek: number;
  completed: boolean;
}

export const hobbyTypeLabels: Record<HobbyType, string> = {
  study: 'Estudo',
  leisure: 'Lazer',
  health: 'Saúde',
  creative: 'Criativo',
  social: 'Social',
  other: 'Outro',
};

export const priorityLabels: Record<Priority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

export const sessionTypeLabels: Record<SessionType, string> = {
  light: 'Leve',
  'deep-focus': 'Foco Profundo',
  leisure: 'Lazer',
};

export const hobbyTypeIcons: Record<HobbyType, string> = {
  study: '📚',
  leisure: '🎮',
  health: '💪',
  creative: '🎨',
  social: '👥',
  other: '✨',
};

export const hobbyColorNames: Record<string, string> = {
  '#F97316': 'laranja',
  '#EF4444': 'vermelho',
  '#EC4899': 'rosa',
  '#8B5CF6': 'violeta',
  '#3B82F6': 'azul',
  '#06B6D4': 'ciano',
  '#10B981': 'verde-esmeralda',
  '#84CC16': 'verde-limão',
  '#FBBF24': 'âmbar',
  '#F472B6': 'rosa-claro',
};

export const hobbyColors = [
  '#F97316', // orange
  '#EF4444', // red
  '#EC4899', // pink
  '#8B5CF6', // violet
  '#3B82F6', // blue
  '#06B6D4', // cyan
  '#10B981', // emerald
  '#84CC16', // lime
  '#FBBF24', // amber
  '#F472B6', // pink light
];
