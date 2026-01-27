import { useMemo } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Hobby, ActivitySession } from '@/types/hobby';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Check, X, Flame, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoutineProgressProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  getStreak: (hobbyId: string) => number;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function RoutineProgress({ hobbies, sessions, getStreak }: RoutineProgressProps) {
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  
  const hobbiesWithRoutine = hobbies.filter(h => h.isActive && h.routineDays && h.routineDays.length > 0);
  
  const getRoutineStats = (hobby: Hobby) => {
    if (!hobby.routineDays) return { planned: 0, completed: 0, missed: 0, percentage: 0 };
    
    const planned = hobby.routineDays.length;
    let completed = 0;
    let missed = 0;
    
    weekDays.forEach((day) => {
      const dayOfWeek = day.getDay();
      const isPlanned = hobby.routineDays!.includes(dayOfWeek);
      const isCompleted = sessions.some(s => s.hobbyId === hobby.id && isSameDay(new Date(s.date), day));
      const isPast = day <= today;
      
      if (isPlanned && isCompleted) {
        completed++;
      } else if (isPlanned && isPast && !isCompleted) {
        missed++;
      }
    });
    
    const percentage = planned > 0 ? Math.round((completed / planned) * 100) : 0;
    
    return { planned, completed, missed, percentage };
  };
  
  const getDayStatus = (hobby: Hobby, day: Date) => {
    const dayOfWeek = day.getDay();
    const isPlanned = hobby.routineDays?.includes(dayOfWeek);
    const isCompleted = sessions.some(s => s.hobbyId === hobby.id && isSameDay(new Date(s.date), day));
    const isPast = day < today && !isSameDay(day, today);
    const isToday = isSameDay(day, today);
    const isFuture = day > today;
    
    return { isPlanned, isCompleted, isPast, isToday, isFuture };
  };
  
  if (hobbiesWithRoutine.length === 0) {
    return null;
  }
  
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Flame className="h-5 w-5 text-primary" />
          Rotinas e Consistência
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {hobbiesWithRoutine.map((hobby) => {
          const stats = getRoutineStats(hobby);
          const streak = getStreak(hobby.id);
          
          return (
            <div key={hobby.id} className="space-y-2 pb-4 border-b border-border/30 last:border-0 last:pb-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {hobby.icon && <span className="text-lg">{hobby.icon}</span>}
                  <span className="font-medium text-sm">{hobby.name}</span>
                  {streak > 0 && (
                    <span className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      <Flame className="h-3 w-3" />
                      {streak} dias
                    </span>
                  )}
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {stats.completed}/{stats.planned} esta semana
                </div>
              </div>
              
              {/* Progress bar */}
              <Progress value={stats.percentage} className="h-2" />
              
              {/* Weekly routine visualization */}
              <div className="flex justify-between gap-1">
                {weekDays.map((day, i) => {
                  const status = getDayStatus(hobby, day);
                  
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span className={cn(
                        'text-[10px]',
                        status.isToday ? 'text-primary font-semibold' : 'text-muted-foreground'
                      )}>
                        {WEEKDAYS[day.getDay()]}
                      </span>
                      <div
                        className={cn(
                          'w-6 h-6 rounded-md flex items-center justify-center text-[10px]',
                          !status.isPlanned && 'bg-muted/20 border border-border/20',
                          status.isPlanned && status.isCompleted && 'bg-primary text-primary-foreground',
                          status.isPlanned && !status.isCompleted && status.isPast && 'bg-destructive/20 text-destructive border border-destructive/30',
                          status.isPlanned && !status.isCompleted && status.isToday && 'bg-primary/20 border-2 border-primary',
                          status.isPlanned && status.isFuture && 'bg-muted/50 border border-border/50'
                        )}
                      >
                        {status.isPlanned && status.isCompleted && <Check className="h-3 w-3" />}
                        {status.isPlanned && !status.isCompleted && status.isPast && <X className="h-3 w-3" />}
                        {status.isPlanned && !status.isCompleted && status.isToday && '•'}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Warning for missed days */}
              {stats.missed > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-destructive">
                  <AlertTriangle className="h-3 w-3" />
                  {stats.missed} {stats.missed === 1 ? 'dia perdido' : 'dias perdidos'} esta semana
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}