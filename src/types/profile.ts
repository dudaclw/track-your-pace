import { SessionType } from './hobby';

export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomColors {
  buttonColor: string | null; // HEX color or null for default
  iconColor: string | null;   // HEX color or null for default
}

export interface UserPreferences {
  weekStartDay: number; // 0-6 (Sunday-Saturday)
  defaultSessionType: SessionType;
  notificationsEnabled: boolean;
  customColors: CustomColors;
}

export interface UserGoals {
  weeklyMinutesGoal: number | null;
  weeklySessionsGoal: number | null;
}

export interface ProfileState {
  profile: UserProfile;
  preferences: UserPreferences;
  goals: UserGoals;
}

export const weekDayLabels: Record<number, string> = {
  0: 'Domingo',
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
};

export const defaultColors: CustomColors = {
  buttonColor: null,
  iconColor: null,
};

export const defaultProfile: UserProfile = {
  id: 'local-user',
  displayName: '',
  username: '',
  bio: '',
  avatarUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const defaultPreferences: UserPreferences = {
  weekStartDay: 1, // Monday
  defaultSessionType: 'light',
  notificationsEnabled: true,
  customColors: defaultColors,
};

export const defaultGoals: UserGoals = {
  weeklyMinutesGoal: null,
  weeklySessionsGoal: null,
};

// Default system colors (HSL values from index.css)
export const systemDefaultColors = {
  light: {
    primary: '24 95% 53%',
    icon: '20 10% 45%',
  },
  dark: {
    primary: '24 95% 58%',
    icon: '40 10% 60%',
  },
};
