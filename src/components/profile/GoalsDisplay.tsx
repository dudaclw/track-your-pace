import { Target, Zap } from 'lucide-react';
import { UserGoals } from '@/types/profile';
import { plural } from '@/lib/utils';

interface GoalsDisplayProps {
  goals: UserGoals;
}

export function GoalsDisplay({ goals }: GoalsDisplayProps) {
  const hasGoals = goals.weeklyMinutesGoal || goals.weeklySessionsGoal;

  if (!hasGoals) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Nenhuma meta definida
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {goals.weeklyMinutesGoal && (
        <div className="flex items-center gap-3 py-2">
          <Target className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Meta semanal de tempo</p>
            <p className="text-sm text-muted-foreground">
              {goals.weeklyMinutesGoal} min ({Math.round(goals.weeklyMinutesGoal / 60 * 10) / 10}h)
            </p>
          </div>
        </div>
      )}

      {goals.weeklySessionsGoal && (
        <div className="flex items-center gap-3 py-2">
          <Zap className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Meta semanal de sessões</p>
            <p className="text-sm text-muted-foreground">
              {plural(goals.weeklySessionsGoal, 'sessão', 'sessões')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
