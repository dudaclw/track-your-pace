import { useState } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight, Target, TrendingUp } from 'lucide-react';
import { Hobby, ActivitySession } from '@/types/hobby';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface WeeklyPlanningViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
}

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const WEEKDAYS_FULL = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function WeeklyPlanningView({ hobbies, sessions, onToggleDay }: WeeklyPlanningViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  
  const today = new Date();
  const currentWeekStart = startOfWeek(addDays(today, weekOffset * 7), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  
  const activeHobbies = hobbies.filter((h) => h.isActive);
  
  const hasSessionOnDay = (hobbyId: string, date: Date) => {
    return sessions.some((s) => {
      const sessionDate = new Date(s.date);
      return s.hobbyId === hobbyId && isSameDay(sessionDate, date);
    });
  };

  const isPlannedDay = (hobby: Hobby, date: Date) => {
    const dayOfWeek = date.getDay(); // 0=Sunday, 1=Monday, etc.
    return hobby.routineDays?.includes(dayOfWeek) || false;
  };

  const handleToggle = (hobbyId: string, date: Date) => {
    const completed = hasSessionOnDay(hobbyId, date);
    onToggleDay(hobbyId, date, !completed);
  };

  const isToday = (date: Date) => isSameDay(date, today);
  const isFuture = (date: Date) => date > today;

  const getWeekLabel = () => {
    if (weekOffset === 0) return 'Esta semana';
    if (weekOffset === -1) return 'Semana passada';
    if (weekOffset === 1) return 'Próxima semana';
    return format(currentWeekStart, "'Semana de' d MMM", { locale: ptBR });
  };

  // Calculate weekly stats
  const getWeeklyStats = () => {
    let totalPlanned = 0;
    let totalCompleted = 0;
    let extraActivities = 0;

    activeHobbies.forEach((hobby) => {
      weekDays.forEach((day) => {
        const isPlanned = isPlannedDay(hobby, day);
        const isCompleted = hasSessionOnDay(hobby.id, day);
        const isPast = day <= today;
        
        if (isPlanned && isPast) totalPlanned++;
        if (isCompleted) {
          if (isPlanned) {
            totalCompleted++;
          } else {
            extraActivities++;
          }
        }
      });
    });

    const percentage = totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0;
    return { totalPlanned, totalCompleted, extraActivities, percentage };
  };

  const stats = getWeeklyStats();

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-lg font-medium text-foreground">Planejamento Semanal</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setWeekOffset((prev) => prev - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground min-w-[100px] text-center">
            {getWeekLabel()}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setWeekOffset((prev) => prev + 1)}
            disabled={weekOffset >= 0}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats summary */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Planejado vs Realizado</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {stats.totalCompleted}/{stats.totalPlanned} atividades
            </span>
          </div>
          <Progress value={stats.percentage} className="h-2 mb-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{stats.percentage}% concluído</span>
            {stats.extraActivities > 0 && (
              <span className="text-primary flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +{stats.extraActivities} extra
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Checklist with planned indicators */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-3 sm:p-6">
          {activeHobbies.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              Nenhum hobby ativo. Adicione hobbies para começar a planejar.
            </p>
          ) : (
            <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left text-xs sm:text-sm font-medium text-muted-foreground pb-2 pr-2 sm:pr-4">
                      Hobby
                    </th>
                    {weekDays.map((day, i) => (
                      <th
                        key={i}
                        className={cn(
                          'text-center text-[10px] sm:text-xs font-medium pb-2 px-0.5 sm:px-1',
                          isToday(day) ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="sm:hidden">{WEEKDAYS[i]}</span>
                          <span className="hidden sm:inline">{WEEKDAYS_FULL[i]}</span>
                          <span
                            className={cn(
                              'w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px]',
                              isToday(day) && 'bg-primary text-primary-foreground font-semibold'
                            )}
                          >
                            {format(day, 'd')}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeHobbies.map((hobby) => (
                    <tr key={hobby.id} className="border-t border-border/30">
                      <td className="py-2 sm:py-3 pr-2 sm:pr-4">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {hobby.icon && <span className="text-sm sm:text-lg hidden sm:inline">{hobby.icon}</span>}
                          <span className="text-xs sm:text-sm font-medium truncate max-w-[80px] sm:max-w-[120px]">
                            {hobby.name}
                          </span>
                          {hobby.routineDays && hobby.routineDays.length > 0 && (
                            <span className="text-[10px] text-muted-foreground hidden sm:inline">
                              ({hobby.routineDays.length}x/sem)
                            </span>
                          )}
                        </div>
                      </td>
                      {weekDays.map((day, i) => {
                        const completed = hasSessionOnDay(hobby.id, day);
                        const planned = isPlannedDay(hobby, day);
                        const future = isFuture(day);
                        
                        return (
                          <td key={i} className="py-2 sm:py-3 px-0.5 sm:px-1">
                            <button
                              onClick={() => !future && handleToggle(hobby.id, day)}
                              disabled={future}
                              className={cn(
                                'w-7 h-7 sm:w-9 sm:h-9 rounded-md sm:rounded-lg flex items-center justify-center transition-all duration-200 mx-auto relative',
                                future && 'bg-muted/30 border border-border/30 cursor-not-allowed',
                                !completed && !future && !planned && 'bg-muted/50 border border-border/50 hover:border-primary/50 hover:bg-primary/5 cursor-pointer',
                                isToday(day) && !completed && !future && 'ring-2 ring-offset-1 ring-offset-background'
                              )}
                              style={{
                                ...(completed ? {
                                  backgroundColor: `${hobby.color}20`,
                                  borderColor: hobby.color,
                                  borderWidth: '2px',
                                  color: hobby.color,
                                } : planned && !future ? {
                                  backgroundColor: `${hobby.color}10`,
                                  borderColor: `${hobby.color}80`,
                                  borderWidth: '2px',
                                  borderStyle: 'dashed',
                                } : {}),
                                ...(isToday(day) && !completed && !future ? {
                                  '--tw-ring-color': `${hobby.color}50`,
                                } as React.CSSProperties : {})
                              }}
                            >
                              {completed && <Check className="h-3 w-3 sm:h-4 sm:w-4 stroke-[3]" style={{ color: hobby.color }} />}
                              {planned && !completed && !future && (
                                <span 
                                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                                  style={{ backgroundColor: hobby.color }}
                                />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-border/30 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 bg-primary/20 border-2 border-primary rounded flex items-center justify-center">
                <Check className="h-2.5 w-2.5 text-primary" />
              </div>
              <span>Concluído</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 bg-primary/5 border-2 border-dashed border-primary/50 rounded relative">
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-primary rounded-full"></span>
              </div>
              <span>Planejado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 bg-muted/50 border border-border/50 rounded"></div>
              <span>Não planejado</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}