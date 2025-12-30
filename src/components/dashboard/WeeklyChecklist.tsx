import { useState } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Hobby, ActivitySession } from '@/types/hobby';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WeeklyChecklistProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function WeeklyChecklist({ hobbies, sessions, onToggleDay }: WeeklyChecklistProps) {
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

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-lg">Acompanhamento Semanal</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setWeekOffset((prev) => prev - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[120px] text-center">
              {getWeekLabel()}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              disabled={weekOffset >= 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {activeHobbies.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Nenhum hobby ativo. Adicione hobbies para começar a acompanhar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left text-sm font-medium text-muted-foreground pb-3 pr-4 min-w-[140px]">
                    Hobby
                  </th>
                  {weekDays.map((day, i) => (
                    <th
                      key={i}
                      className={cn(
                        'text-center text-xs font-medium pb-3 px-1 min-w-[44px]',
                        isToday(day) ? 'text-primary' : 'text-muted-foreground'
                      )}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span>{WEEKDAYS[i]}</span>
                        <span
                          className={cn(
                            'w-6 h-6 rounded-full flex items-center justify-center text-[11px]',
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
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{hobby.icon}</span>
                        <span className="text-sm font-medium truncate max-w-[120px]">
                          {hobby.name}
                        </span>
                      </div>
                    </td>
                    {weekDays.map((day, i) => {
                      const completed = hasSessionOnDay(hobby.id, day);
                      const future = isFuture(day);
                      
                      return (
                        <td key={i} className="py-3 px-1">
                          <button
                            onClick={() => !future && handleToggle(hobby.id, day)}
                            disabled={future}
                            className={cn(
                              'w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 mx-auto',
                              completed
                                ? 'bg-primary/20 text-primary border-2 border-primary shadow-sm'
                                : future
                                ? 'bg-muted/30 border border-border/30 cursor-not-allowed'
                                : 'bg-muted/50 border border-border/50 hover:border-primary/50 hover:bg-primary/5 cursor-pointer',
                              isToday(day) && !completed && !future && 'ring-2 ring-primary/30 ring-offset-1 ring-offset-background'
                            )}
                          >
                            {completed && <Check className="h-4 w-4 stroke-[3]" />}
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
      </CardContent>
    </Card>
  );
}
