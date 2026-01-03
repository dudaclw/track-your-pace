import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserPreferences, weekDayLabels } from '@/types/profile';
import { sessionTypeLabels, SessionType } from '@/types/hobby';

interface PreferencesSectionProps {
  preferences: UserPreferences;
  onUpdate: (updates: Partial<UserPreferences>) => void;
}

export function PreferencesSection({ preferences, onUpdate }: PreferencesSectionProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Início da semana</Label>
        <Select
          value={String(preferences.weekStartDay)}
          onValueChange={(value) => onUpdate({ weekStartDay: Number(value) })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(weekDayLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Tipo de sessão padrão</Label>
        <Select
          value={preferences.defaultSessionType}
          onValueChange={(value) => onUpdate({ defaultSessionType: value as SessionType })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(sessionTypeLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between py-2">
        <div className="space-y-0.5">
          <Label htmlFor="notifications">Notificações</Label>
          <p className="text-xs text-muted-foreground">
            Receber lembretes de atividades
          </p>
        </div>
        <Switch
          id="notifications"
          checked={preferences.notificationsEnabled}
          onCheckedChange={(checked) => onUpdate({ notificationsEnabled: checked })}
        />
      </div>
    </div>
  );
}
