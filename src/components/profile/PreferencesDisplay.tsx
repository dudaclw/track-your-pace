import { Calendar, Clock, Bell, BellOff } from 'lucide-react';
import { UserPreferences, weekDayLabels } from '@/types/profile';
import { sessionTypeLabels } from '@/types/hobby';

interface PreferencesDisplayProps {
  preferences: UserPreferences;
}

export function PreferencesDisplay({ preferences }: PreferencesDisplayProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 py-2">
        <Calendar className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium">Início da semana</p>
          <p className="text-sm text-muted-foreground">
            {weekDayLabels[preferences.weekStartDay]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 py-2">
        <Clock className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium">Tipo de sessão padrão</p>
          <p className="text-sm text-muted-foreground">
            {sessionTypeLabels[preferences.defaultSessionType]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 py-2">
        {preferences.notificationsEnabled ? (
          <Bell className="h-5 w-5 text-muted-foreground" />
        ) : (
          <BellOff className="h-5 w-5 text-muted-foreground" />
        )}
        <div>
          <p className="text-sm font-medium">Notificações</p>
          <p className="text-sm text-muted-foreground">
            {preferences.notificationsEnabled ? 'Ativadas' : 'Desativadas'}
          </p>
        </div>
      </div>
    </div>
  );
}
