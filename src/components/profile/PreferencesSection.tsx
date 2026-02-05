import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { UserPreferences, weekDayLabels, CustomColors } from '@/types/profile';
import { sessionTypeLabels, SessionType } from '@/types/hobby';
import { ColorPicker } from './ColorPicker';
import { useCustomColors } from '@/hooks/useCustomColors';
import { useTheme } from '@/hooks/useTheme';

interface PreferencesSectionProps {
  preferences: UserPreferences;
  onUpdate: (updates: Partial<UserPreferences>) => void;
}

export function PreferencesSection({ preferences, onUpdate }: PreferencesSectionProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { previewColors } = useCustomColors(preferences.customColors, isDark);

  const handleColorChange = (key: keyof CustomColors, value: string | null) => {
    const newColors = {
      ...preferences.customColors,
      [key]: value,
    };
    onUpdate({ customColors: newColors });
    // Apply preview immediately (RF04)
    previewColors(newColors);
  };

  const contrastBackground = isDark ? '#1A1614' : '#FDFCFB';

  return (
    <div className="space-y-6">
      {/* Existing preferences */}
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

      {/* Color customization section */}
      <Separator />
      
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium">Personalização de cores</h4>
          <p className="text-xs text-muted-foreground mt-1">
            Customize as cores dos botões e ícones do sistema
          </p>
        </div>

        <ColorPicker
          label="Cor dos botões"
          description="Cor principal de botões e elementos de ação"
          value={preferences.customColors?.buttonColor || null}
          onChange={(color) => handleColorChange('buttonColor', color)}
          checkContrast={true}
          contrastBackground={contrastBackground}
        />

        <ColorPicker
          label="Cor dos ícones"
          description="Cor padrão dos ícones do sistema"
          value={preferences.customColors?.iconColor || null}
          onChange={(color) => handleColorChange('iconColor', color)}
        />
      </div>
    </div>
  );
}
