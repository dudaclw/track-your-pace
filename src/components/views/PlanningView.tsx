import { useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Check, Circle, Plus, Clock, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Hobby, ActivitySession } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { cn } from '@/lib/utils';
import { isCompletedSession } from '@/lib/stats';

interface PlanningViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
  onEditSession: (session: { id: string; hobbyId: string; date: Date }) => void;
  onAddHobby: () => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const LONG_PRESS_DURATION = 500; // ms

// Custom hook for long press detection
function useLongPress(
  onLongPress: () => void,
  onClick: () => void,
  { isDisabled = false }: { isDisabled?: boolean } = {}
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressRef = useRef(false);

  const start = useCallback(() => {
    if (isDisabled) return;
    isLongPressRef.current = false;
    timerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      onLongPress();
    }, LONG_PRESS_DURATION);
  }, [onLongPress, isDisabled]);

  const clear = useCallback((shouldTriggerClick = true) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (shouldTriggerClick && !isLongPressRef.current && !isDisabled) {
      onClick();
    }
  }, [onClick, isDisabled]);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    isLongPressRef.current = false;
  }, []);

  return {
    onTouchStart: start,
    onTouchEnd: () => clear(true),
    onTouchCancel: cancel,
    onMouseDown: start,
    onMouseUp: () => clear(true),
    onMouseLeave: cancel,
  };
}

// Separate component for the day cell to use the hook properly
function DayCell({
  hobby,
  day,
  dayIndex,
  hasMarked,
  hasTime,
  plannedOnly,
  routinePlanned,
  future,
  todayDate,
  selectedDayIndex,
  session,
  onToggleDay,
  onEditSession,
}: {
  hobby: Hobby;
  day: Date;
  dayIndex: number;
  hasMarked: boolean;
  hasTime: boolean;
  plannedOnly: boolean;
  routinePlanned: boolean;
  future: boolean;
  todayDate: boolean;
  selectedDayIndex: number | null;
  session: ActivitySession | undefined;
  onToggleDay: (hobbyId: string, date: Date, completed: boolean) => void;
  onEditSession: (session: { id: string; hobbyId: string; date: Date }) => void;
}) {
  const handleClick = useCallback(() => {
    if (future) return;
    
    if (hasMarked && plannedOnly && session) {
      onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
    } else if (hasMarked && hasTime && session) {
      onEditSession({ id: session.id, hobbyId: hobby.id, date: day });
    } else {
      onToggleDay(hobby.id, day, !hasMarked);
    }
  }, [future, hasMarked, plannedOnly, hasTime, session, hobby.id, day, onToggleDay, onEditSession]);

  const handleLongPress = useCallback(() => {
    if (future || !hasMarked) return;
    // Haptic feedback on supported devices
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
    onToggleDay(hobby.id, day, false);
  }, [future, hasMarked, hobby.id, day, onToggleDay]);

  const longPressHandlers = useLongPress(handleLongPress, handleClick, { isDisabled: future });

  const status = hasTime ? 'concluído' : plannedOnly ? 'planejado' : routinePlanned ? 'dia da rotina' : 'sem registro';
  const label = `${hobby.name}, ${day.getDate()}/${day.getMonth() + 1}: ${status}`;

  return (
    <button
      aria-label={label}
      {...longPressHandlers}
      onContextMenu={(e) => {
        e.preventDefault();
        if (!future && hasMarked) {
          handleLongPress();
        }
      }}
      disabled={future}
      className={cn(
        "aspect-square rounded-lg flex items-center justify-center transition-all relative touch-none select-none",
        hasTime && "bg-success/20",
        plannedOnly && "bg-amber-500/20 border border-dashed border-amber-500/50",
        !hasMarked && routinePlanned && !future && "bg-primary/10 border border-dashed border-primary/30",
        !hasMarked && !routinePlanned && "bg-muted/50",
        future && "opacity-40 cursor-not-allowed",
        todayDate && !hasMarked && "ring-2 ring-primary ring-offset-1 ring-offset-background",
        selectedDayIndex === dayIndex && "ring-2 ring-primary",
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
}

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
  const selectedDay = selectedDayIndex !== null ? weekDays[selectedDayIndex] : null;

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
    return !!session && !isCompletedSession(session);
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

  const navigateDay = (direction: 'prev' | 'next') => {
    if (selectedDayIndex === null) return;
    
    if (direction === 'prev') {
      if (selectedDayIndex > 0) {
        setSelectedDayIndex(selectedDayIndex - 1);
      } else {
        // Go to previous week, last day
        setWeekOffset(prev => prev - 1);
        setSelectedDayIndex(6);
      }
    } else {
      if (selectedDayIndex < 6) {
        setSelectedDayIndex(selectedDayIndex + 1);
      } else {
        // Go to next week, first day
        setWeekOffset(prev => prev + 1);
        setSelectedDayIndex(0);
      }
    }
  };

  const selectDay = (index: number) => {
    setSelectedDayIndex(selectedDayIndex === index ? null : index);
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
          aria-label="Semana anterior"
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
          aria-label="Próxima semana"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Week Overview - Clickable days */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day, i) => (
          <button 
            key={i}
            onClick={() => selectDay(i)}
            className={cn(
              "text-center py-2 rounded-lg transition-all",
              isToday(day) && "bg-primary/10",
              selectedDayIndex === i && "ring-2 ring-primary bg-primary/5",
              "hover:bg-muted/50"
            )}
          >
            <p className="text-[10px] text-muted-foreground font-medium">
              {WEEKDAYS[i]}
            </p>
            <p className={cn(
              "text-sm font-bold",
              isToday(day) && "text-primary",
              selectedDayIndex === i && "text-primary"
            )}>
              {day.getDate()}
            </p>
          </button>
        ))}
      </div>

      {/* Selected Day Detail View */}
      {selectedDay && (
        <Card className="p-4 border-primary/30 bg-primary/5">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => navigateDay('prev')}
              aria-label="Dia anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <p className="font-semibold">{WEEKDAYS_FULL[selectedDayIndex!]}</p>
              <p className="text-xs text-muted-foreground">
                {selectedDay.getDate()}/{selectedDay.getMonth() + 1}/{selectedDay.getFullYear()}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => navigateDay('next')}
                aria-label="Próximo dia"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSelectedDayIndex(null)}
                aria-label="Fechar dia"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {activeHobbies.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhum hobby ativo
            </p>
          ) : (
            <div className="space-y-2">
              {activeHobbies.map(hobby => {
                const session = getSessionForDay(hobby.id, selectedDay);
                const hasMarked = hasSession(hobby.id, selectedDay);
                const plannedOnly = isPlannedOnly(hobby.id, selectedDay);
                const hasTime = hasMarked && !plannedOnly;
                const routinePlanned = isPlannedForDay(hobby, selectedDay.getDay());
                const future = isFuture(selectedDay);

                const handleClick = () => {
                  if (future) return;
                  
                  if (hasMarked && session) {
                    onEditSession({ id: session.id, hobbyId: hobby.id, date: selectedDay });
                  } else {
                    onToggleDay(hobby.id, selectedDay, true);
                  }
                };

                const handleLongPress = () => {
                  if (future || !hasMarked) return;
                  if (navigator.vibrate) {
                    navigator.vibrate(50);
                  }
                  onToggleDay(hobby.id, selectedDay, false);
                };

                return (
                  <DayDetailItem
                    key={hobby.id}
                    hobby={hobby}
                    hasMarked={hasMarked}
                    hasTime={hasTime}
                    plannedOnly={plannedOnly}
                    routinePlanned={routinePlanned}
                    future={future}
                    onClick={handleClick}
                    onLongPress={handleLongPress}
                  />
                );
              })}
            </div>
          )}
          
          {/* Long press hint */}
          <p className="text-[10px] text-muted-foreground text-center mt-3">
            Segure para desmarcar
          </p>
        </Card>
      )}

      {/* Hobbies by day - Grid view */}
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
                  
                  return (
                    <DayCell
                      key={i}
                      hobby={hobby}
                      day={day}
                      dayIndex={i}
                      hasMarked={hasMarked}
                      hasTime={hasTime}
                      plannedOnly={plannedOnly}
                      routinePlanned={routinePlanned}
                      future={future}
                      todayDate={todayDate}
                      selectedDayIndex={selectedDayIndex}
                      session={session}
                      onToggleDay={onToggleDay}
                      onEditSession={onEditSession}
                    />
                  );
                })}
              </div>
              
              {/* Long press hint for grid */}
              <p className="text-[10px] text-muted-foreground text-center mt-2">
                Segure para desmarcar
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Component for day detail list items with long press support
function DayDetailItem({
  hobby,
  hasMarked,
  hasTime,
  plannedOnly,
  routinePlanned,
  future,
  onClick,
  onLongPress,
}: {
  hobby: Hobby;
  hasMarked: boolean;
  hasTime: boolean;
  plannedOnly: boolean;
  routinePlanned: boolean;
  future: boolean;
  onClick: () => void;
  onLongPress: () => void;
}) {
  const longPressHandlers = useLongPress(onLongPress, onClick, { isDisabled: future });

  return (
    <button
      {...longPressHandlers}
      onContextMenu={(e) => {
        e.preventDefault();
        if (!future && hasMarked) {
          onLongPress();
        }
      }}
      disabled={future}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-lg transition-all touch-none select-none",
        hasTime && "bg-success/20 border border-success/30",
        plannedOnly && "bg-amber-500/20 border border-dashed border-amber-500/50",
        !hasMarked && routinePlanned && !future && "bg-muted/50 border border-dashed border-primary/30",
        !hasMarked && !routinePlanned && "bg-muted/30",
        future && "opacity-40 cursor-not-allowed",
        !future && "hover:scale-[1.01] active:scale-[0.99]"
      )}
    >
      <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} size="sm" />
      <div className="flex-1 text-left">
        <p className="font-medium text-sm">{hobby.name}</p>
        <p className="text-xs text-muted-foreground">
          {hasTime && "✓ Concluído com tempo"}
          {plannedOnly && "⏱ Planejado"}
          {!hasMarked && routinePlanned && "○ Dia de rotina"}
          {!hasMarked && !routinePlanned && "Não planejado"}
        </p>
      </div>
      <div className="flex items-center justify-center w-8 h-8">
        {hasTime ? (
          <Check className="h-5 w-5 text-success" />
        ) : plannedOnly ? (
          <Clock className="h-4 w-4 text-amber-600" />
        ) : routinePlanned ? (
          <Circle className="h-4 w-4 text-primary/50" />
        ) : null}
      </div>
    </button>
  );
}
