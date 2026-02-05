import { useEffect } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { useCustomColors } from '@/hooks/useCustomColors';
import { useTheme } from '@/hooks/useTheme';

interface CustomColorsProviderProps {
  children: React.ReactNode;
}

export function CustomColorsProvider({ children }: CustomColorsProviderProps) {
  const { preferences } = useProfile();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  // Apply custom colors when preferences load
  useCustomColors(preferences?.customColors, isDark);

  return <>{children}</>;
}
