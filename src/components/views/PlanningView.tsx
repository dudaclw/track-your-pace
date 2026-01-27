import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Circle, Plus, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Hobby, ActivitySession } from '@/types/hobby';
import { cn } from '@/lib/utils';

interface PlanningViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
  onEditSession: (session: { id: string; hobbyId: string; date: Date }) => void;
  onAddHobby: () => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_FULL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function PlanningView({ hobbies, sessions, onToggleDay, onEditSession, onAddHobby }: PlanningViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + (weekOffset * 7));
  startOfWeek.setHours(0, 0, 0, 0);
  
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    return date;
  });

  const activeHobbies = hobbies.filter(h => h.isActive);

  const isToday = (date: Date) => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return t.getTime() === d.getTime();
  };

  const isFuture = (date: Date) => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() > t.getTime();
  };

  const getSessionForDay = (hobbyId: string, date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return sessions.find(s => {
      const sd = new Date(s.date);
      sd.setHours(0, 0, 0, 0);
      return s.hobbyId === hobbyId && sd.getTime() === d.getTime();
    });
  };

  const hasSession = (hobbyId: string, date: Date) => {
    return !!getSessionForDay(hobbyId, date);
  };

  const isPlannedOnly = (hobbyId: string, date: Date) => {
    const session = getSessionForDay(hobbyId, date);
    return session?.isPlanned === true || (session && !session.durationMinutes);
  };

  const isPlannedForDay = (hobby: Hobby, dayOfWeek: number) => {
    return hobby.routineDays?.includes(dayOfWeek) || false;
  };

  const getWeekLabel = () => {
    if (weekOffset === 0) return 'Esta semana';
    if (weekOffset === -1) return 'Semana passada';
    if (weekOffset === 1) return 'Próxima semana';
    
    const start = weekDays[0];
    const end = weekDays[6];
    return `${start.getDate()}/${start.getMonth() + 1} - ${end.getDate()}/${end.getMonth() + 1}`;
  };

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Week Selector */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setWeekOffset(prev => prev - 1)}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="font-medium">{getWeekLabel()}</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setWeekOffset(prev => prev + 1)}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Week Overview */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day, i) => (
          <div 
            key={i}
            className={cn(
              "text-center py-2 rounded-lg",
              isToday(day) && "bg-primary/10"
            )}
          >
            <p className="text-[10px] text-muted-foreground font-medium">
              {WEEKDAYS[i]}
            </p>
            <p className={cn(
              "text-sm font-bold",
              isToday(day) && "text-primary"
            )}>
              {day.getDate()}
            </p>
          </div>
        ))}
      </div>

      {/* Hobbies by day */}
      {activeHobbies.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-muted-foreground text-sm mb-3">
            Nenhum hobby ativo
          </p>
          <Button variant="outline" size="sm" onClick={onAddHobby}>
            <Plus className="h-4 w-4 mr-1" />
            Criar hobby
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {activeHobbies.map(hobby => (
            <Card key={hobby.id} className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div 
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-base"
                  style={{ backgroundColor: `${hobby.color}20` }}
                >
                  {hobby.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{hobby.name}</p>
                  {hobby.routineDays && hobby.routineDays.length > 0 && (
                    <p className="text-[10px] text-muted-foreground">
                      Rotina: {hobby.routineDays.map(d => WEEKDAYS[d]).join(', ')}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((day, i) => {
                  const session = getSessionForDay(hobby.id, day);
                  const hasMarked = hasSession(hobby.id, day);
                  const plannedOnly = isPlannedOnly(hobby.id, day);
                  const hasTime = hasMarked && !plannedOnly;
                  const routinePlanned = isPlannedForDay(hobby, day.getDay());
                  const future = isFuture(day);
                  const todayDate = isToday(day);

                  const handleClick = () => {
                    if (future) return;
                    
                    if (hasMarked && plannedOnly && session) {
                      // Has a planned marker without time - open edit dialog
                      onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
                    } else if (hasMarked && hasTime && session) {
                      // Has time registered - open edit dialog to modify
                      onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
                    } else {
                      // No marker - toggle to add
                      onToggleDay(hobby.id, day, !hasMarked);
                    }
                  };

                  const handleLongPress = () => {
                    if (future || !hasMarked) return;
                    onToggleDay(hobby.id, day, false);
                  };
                  
                  return (
                    <button
                      key={i}
                      onClick={handleClick}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        handleLongPress();
                      }}
                      disabled={future}
                      className={cn(
                        "aspect-square rounded-lg flex items-center justify-center transition-all relative",
                        hasTime && "bg-success/20",
                        plannedOnly && "bg-amber-500/20 border border-dashed border-amber-500/50",
                        !hasMarked && routinePlanned && !future && "bg-primary/10 border border-dashed border-primary/30",
                        !hasMarked && !routinePlanned && "bg-muted/50",
                        future && "opacity-40 cursor-not-allowed",
                        todayDate && !hasMarked && "ring-2 ring-primary ring-offset-1 ring-offset-background",
                        !future && "hover:scale-105 active:scale-95"
                      )}
                    >
                      {hasTime ? (
                        <Check className="h-4 w-4 text-success" />
                      ) : plannedOnly ? (
                        <Clock className="h-3 w-3 text-amber-600" />
                      ) : routinePlanned ? (
                        <Circle className="h-3 w-3 text-primary/50" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
