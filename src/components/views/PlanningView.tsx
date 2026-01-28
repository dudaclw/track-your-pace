import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Circle, Plus, Clock, Calendar } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Hobby, ActivitySession } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { cn } from '@/lib/utils';

interface PlanningViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
  onEditSession: (session: { id: string; hobbyId: string; date: Date }) => void;
  onAddHobby: () => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export function PlanningView({ hobbies, sessions, onToggleDay, onEditSession, onAddHobby }: PlanningViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);
  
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

  const selectedDay = selectedDayIndex !== null ? weekDays[selectedDayIndex] : null;

  const getActivitiesForDay = (date: Date) => {
    return activeHobbies.map(hobby => {
      const session = getSessionForDay(hobby.id, date);
      const hasMarked = !!session;
      const plannedOnly = isPlannedOnly(hobby.id, date);
      const hasTime = hasMarked && !plannedOnly;
      const routinePlanned = isPlannedForDay(hobby, date.getDay());
      
      return {
        hobby,
        session,
        hasMarked,
        plannedOnly,
        hasTime,
        routinePlanned
      };
    });
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    if (selectedDayIndex === null) return;
    
    if (direction === 'prev') {
      if (selectedDayIndex > 0) {
        setSelectedDayIndex(selectedDayIndex - 1);
      } else {
        setWeekOffset(prev => prev - 1);
        setSelectedDayIndex(6);
      }
    } else {
      if (selectedDayIndex < 6) {
        setSelectedDayIndex(selectedDayIndex + 1);
      } else {
        setWeekOffset(prev => prev + 1);
        setSelectedDayIndex(0);
      }
    }
  };

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Week Selector */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setWeekOffset(prev => prev - 1);
            setSelectedDayIndex(null);
          }}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="font-medium">{getWeekLabel()}</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setWeekOffset(prev => prev + 1);
            setSelectedDayIndex(null);
          }}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Week Overview - Day Selector */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day, i) => (
          <button
            key={i}
            onClick={() => setSelectedDayIndex(selectedDayIndex === i ? null : i)}
            className={cn(
              "text-center py-2 rounded-lg transition-all",
              isToday(day) && selectedDayIndex !== i && "bg-primary/10",
              selectedDayIndex === i && "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
          >
            <p className="text-[10px] font-medium opacity-70">
              {WEEKDAYS[i]}
            </p>
            <p className={cn(
              "text-sm font-bold",
              isToday(day) && selectedDayIndex !== i && "text-primary",
              selectedDayIndex === i && "text-primary-foreground"
            )}>
              {day.getDate()}
            </p>
          </button>
        ))}
      </div>

      {/* Day Detail View */}
      {selectedDay && (
        <Card className="p-4 border-primary/20 bg-primary/5">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateDay('prev')}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <p className="font-semibold">{WEEKDAYS_FULL[selectedDay.getDay()]}</p>
              <p className="text-sm text-muted-foreground">
                {selectedDay.getDate()}/{selectedDay.getMonth() + 1}/{selectedDay.getFullYear()}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateDay('next')}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {activeHobbies.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhum hobby ativo
            </p>
          ) : (
            <div className="space-y-2">
              {getActivitiesForDay(selectedDay).map(({ hobby, session, hasMarked, plannedOnly, hasTime, routinePlanned }) => {
                const future = isFuture(selectedDay);
                
                const handleClick = () => {
                  if (future) return;
                  
                  if (hasMarked && plannedOnly && session) {
                    onEditSession({ id: session.id, hobbyId: hobby.id, date: selectedDay });
                  } else if (hasMarked && hasTime && session) {
                    onEditSession({ id: session.id, hobbyId: hobby.id, date: selectedDay });
                  } else {
                    onToggleDay(hobby.id, selectedDay, !hasMarked);
                  }
                };

                const handleRemove = () => {
                  if (future || !hasMarked) return;
                  onToggleDay(hobby.id, selectedDay, false);
                };

                return (
                  <div
                    key={hobby.id}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg transition-all",
                      hasTime && "bg-success/10 border border-success/30",
                      plannedOnly && "bg-amber-500/10 border border-dashed border-amber-500/30",
                      !hasMarked && routinePlanned && !future && "bg-muted/50 border border-dashed border-primary/20",
                      !hasMarked && !routinePlanned && "bg-muted/30",
                      future && "opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} size="sm" />
                      <div>
                        <p className="font-medium text-sm">{hobby.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {hasTime && session?.durationMinutes && `${session.durationMinutes} min`}
                          {plannedOnly && 'Planejado (sem tempo)'}
                          {!hasMarked && routinePlanned && 'Rotina planejada'}
                          {!hasMarked && !routinePlanned && 'Não planejado'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {hasTime && <Check className="h-5 w-5 text-success" />}
                      {plannedOnly && <Clock className="h-4 w-4 text-amber-600" />}
                      {!hasMarked && routinePlanned && <Circle className="h-4 w-4 text-primary/50" />}
                      
                      {!future && (
                        <div className="flex gap-1">
                          {hasMarked ? (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={handleClick}
                              >
                                Editar
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-destructive hover:text-destructive"
                                onClick={handleRemove}
                              >
                                Remover
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={handleClick}
                            >
                              Marcar
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Hobbies Grid View (when no day selected) */}
      {selectedDayIndex === null && (
        <>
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
                    <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} size="sm" />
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
                          onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
                        } else if (hasMarked && hasTime && session) {
                          onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
                        } else {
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
        </>
      )}

      {/* Tip */}
      <p className="text-xs text-muted-foreground text-center">
        <Calendar className="inline h-3 w-3 mr-1" />
        Toque em um dia para ver detalhes
      </p>
    </div>
  );
}
