import { useState } from 'react';
import { Clock, Target, Flame, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Hobby, ActivitySession } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { cn, plural } from '@/lib/utils';
import { isCompletedSession } from '@/lib/stats';

interface StatsViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  getStreak: (hobbyId: string) => number;
}

type Period = 'week' | 'month' | 'year';

export function StatsView({ hobbies, sessions, getStreak }: StatsViewProps) {
  const [period, setPeriod] = useState<Period>('week');
  
  const getPeriodDays = () => {
    switch (period) {
      case 'week': return 7;
      case 'month': return 30;
      case 'year': return 365;
    }
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'week': return 'esta semana';
      case 'month': return 'este mês';
      case 'year': return 'este ano';
    }
  };

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - getPeriodDays());
  
  const completedSessions = sessions.filter(isCompletedSession);
  const periodSessions = completedSessions.filter(s => new Date(s.date) >= startDate);
  const totalMinutes = periodSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const totalSessions = periodSessions.length;
  
  const maxStreak = hobbies.reduce((max, h) => Math.max(max, getStreak(h.id)), 0);
  const activeHobbies = hobbies.filter(h => h.isActive).length;

  // Calculate activity calendar (last 35 days for 5 weeks)
  const calendarDays = Array.from({ length: 35 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (34 - i));
    date.setHours(0, 0, 0, 0);
    return date;
  });

  const getActivityLevel = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const daySessions = completedSessions.filter(s => {
      const sd = new Date(s.date);
      sd.setHours(0, 0, 0, 0);
      return sd.getTime() === d.getTime();
    });
    const minutes = daySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    if (minutes === 0) return 0;
    if (minutes < 30) return 1;
    if (minutes < 60) return 2;
    if (minutes < 120) return 3;
    return 4;
  };

  // Per hobby stats
  const hobbyStats = hobbies
    .filter(h => h.isActive)
    .map(h => {
      const hobbySessions = periodSessions.filter(s => s.hobbyId === h.id);
      const minutes = hobbySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
      return { hobby: h, minutes, sessions: hobbySessions.length, streak: getStreak(h.id) };
    })
    .sort((a, b) => b.minutes - a.minutes);

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Period Selector */}
      <div className="flex gap-2">
        {(['week', 'month', 'year'] as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={cn(
              "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
              period === p
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            {p === 'week' ? 'Semana' : p === 'month' ? 'Mês' : 'Ano'}
          </button>
        ))}
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">Tempo Total</span>
          </div>
          <p className="text-2xl font-bold">{formatTime(totalMinutes)}</p>
          <p className="text-xs text-muted-foreground">{getPeriodLabel()}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Target className="h-4 w-4" />
            <span className="text-xs font-medium">Sessões</span>
          </div>
          <p className="text-2xl font-bold">{totalSessions}</p>
          <p className="text-xs text-muted-foreground">{getPeriodLabel()}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Flame className="h-4 w-4" />
            <span className="text-xs font-medium">Maior Streak</span>
          </div>
          <p className="text-2xl font-bold">{maxStreak}</p>
          <p className="text-xs text-muted-foreground">{maxStreak === 1 ? 'dia seguido' : 'dias seguidos'}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-medium">Hobbies Ativos</span>
          </div>
          <p className="text-2xl font-bold">{activeHobbies}</p>
          <p className="text-xs text-muted-foreground">de {hobbies.length} total</p>
        </Card>
      </div>

      {/* Activity Calendar */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Calendário de Atividades
        </h2>
        <Card className="p-4">
          <div className="grid grid-cols-7 gap-1">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <div key={i} className="text-[10px] text-center text-muted-foreground font-medium pb-1">
                {d}
              </div>
            ))}
            {calendarDays.map((day, i) => {
              const level = getActivityLevel(day);
              return (
                <div
                  key={i}
                  className={cn(
                    "aspect-square rounded-sm",
                    level === 0 && "bg-muted/50",
                    level === 1 && "bg-success/20",
                    level === 2 && "bg-success/40",
                    level === 3 && "bg-success/60",
                    level === 4 && "bg-success"
                  )}
                  title={`${day.toLocaleDateString('pt-BR')}`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-end gap-1 mt-3 text-[10px] text-muted-foreground">
            <span>Menos</span>
            {[0, 1, 2, 3, 4].map(level => (
              <div
                key={level}
                className={cn(
                  "h-3 w-3 rounded-sm",
                  level === 0 && "bg-muted/50",
                  level === 1 && "bg-success/20",
                  level === 2 && "bg-success/40",
                  level === 3 && "bg-success/60",
                  level === 4 && "bg-success"
                )}
              />
            ))}
            <span>Mais</span>
          </div>
        </Card>
      </section>

      {/* Per Hobby Stats */}
      {hobbyStats.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">
            Por Hobby
          </h2>
          <div className="space-y-2">
            {hobbyStats.map(({ hobby, minutes, sessions, streak }) => (
              <Card key={hobby.id} className="p-4">
                <div className="flex items-center gap-3">
                  <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{hobby.name}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatTime(minutes)}</span>
                      <span>•</span>
                      <span>{plural(sessions, 'sessão', 'sessões')}</span>
                      {streak > 0 && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Flame className="h-3 w-3 text-orange-500" />
                            {streak}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {hobby.goalMinutesPerWeek && period === 'week' && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Meta semanal</span>
                      <span>{Math.round((minutes / hobby.goalMinutesPerWeek) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min(100, (minutes / hobby.goalMinutesPerWeek) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
