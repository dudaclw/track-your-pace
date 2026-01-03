import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserGoals } from '@/types/profile';

interface GoalsSectionProps {
  goals: UserGoals;
  onUpdate: (updates: Partial<UserGoals>) => void;
}

export function GoalsSection({ goals, onUpdate }: GoalsSectionProps) {
  const handleMinutesChange = (value: string) => {
    const num = value === '' ? null : Math.max(0, Math.min(10080, Number(value))); // Max 1 week in minutes
    onUpdate({ weeklyMinutesGoal: num });
  };

  const handleSessionsChange = (value: string) => {
    const num = value === '' ? null : Math.max(0, Math.min(100, Number(value)));
    onUpdate({ weeklySessionsGoal: num });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Defina metas pessoais para se manter motivado. Essas metas são opcionais e não obrigatórias.
      </p>

      <div className="space-y-2">
        <Label htmlFor="weeklyMinutes">Meta semanal de minutos</Label>
        <div className="relative">
          <Input
            id="weeklyMinutes"
            type="number"
            value={goals.weeklyMinutesGoal ?? ''}
            onChange={(e) => handleMinutesChange(e.target.value)}
            placeholder="Ex: 300"
            min={0}
            max={10080}
            className="pr-16"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            min
          </span>
        </div>
        {goals.weeklyMinutesGoal && (
          <p className="text-xs text-muted-foreground">
            ≈ {Math.round(goals.weeklyMinutesGoal / 60 * 10) / 10}h por semana
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="weeklySessions">Meta semanal de sessões</Label>
        <div className="relative">
          <Input
            id="weeklySessions"
            type="number"
            value={goals.weeklySessionsGoal ?? ''}
            onChange={(e) => handleSessionsChange(e.target.value)}
            placeholder="Ex: 7"
            min={0}
            max={100}
            className="pr-20"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            sessões
          </span>
        </div>
      </div>
    </div>
  );
}
