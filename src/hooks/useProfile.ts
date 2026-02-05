import { useState, useEffect, useCallback } from 'react';
import {
  ProfileState,
  UserProfile,
  UserPreferences,
  UserGoals,
  defaultProfile,
  defaultPreferences,
  defaultGoals,
  defaultColors,
} from '@/types/profile';

const STORAGE_KEY = 'hobby-tracker-profile';

function loadProfileFromStorage(): ProfileState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        profile: {
          ...defaultProfile,
          ...parsed.profile,
          createdAt: new Date(parsed.profile?.createdAt || Date.now()),
          updatedAt: new Date(parsed.profile?.updatedAt || Date.now()),
        },
        preferences: { 
          ...defaultPreferences, 
          ...parsed.preferences,
          // Ensure customColors is always defined for backwards compatibility
          customColors: {
            ...defaultColors,
            ...parsed.preferences?.customColors,
          },
        },
        goals: { ...defaultGoals, ...parsed.goals },
      };
    }
  } catch (error) {
    console.error('Failed to load profile from storage:', error);
  }
  return {
    profile: defaultProfile,
    preferences: defaultPreferences,
    goals: defaultGoals,
  };
}

function saveProfileToStorage(state: ProfileState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save profile to storage:', error);
  }
}

export function useProfile() {
  const [state, setState] = useState<ProfileState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadProfile = useCallback(() => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate async loading
      setTimeout(() => {
        const loaded = loadProfileFromStorage();
        setState(loaded);
        setIsLoading(false);
      }, 300);
    } catch {
      setError('Erro ao carregar perfil');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...updates,
          updatedAt: new Date(),
        },
      };
    });
  }, []);

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          ...updates,
        },
      };
    });
  }, []);

  const updateGoals = useCallback((updates: Partial<UserGoals>) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        goals: {
          ...prev.goals,
          ...updates,
        },
      };
    });
  }, []);

  const saveProfile = useCallback(async (): Promise<boolean> => {
    if (!state) return false;
    setIsSaving(true);
    try {
      // Simulate async save
      await new Promise((resolve) => setTimeout(resolve, 500));
      saveProfileToStorage(state);
      setIsSaving(false);
      return true;
    } catch {
      setError('Erro ao salvar perfil');
      setIsSaving(false);
      return false;
    }
  }, [state]);

  const updateAvatar = useCallback((avatarUrl: string | null) => {
    updateProfile({ avatarUrl });
  }, [updateProfile]);

  return {
    profile: state?.profile || null,
    preferences: state?.preferences || null,
    goals: state?.goals || null,
    isLoading,
    isSaving,
    error,
    updateProfile,
    updatePreferences,
    updateGoals,
    updateAvatar,
    saveProfile,
    retry: loadProfile,
  };
}
