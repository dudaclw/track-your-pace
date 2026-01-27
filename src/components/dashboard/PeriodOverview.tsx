import { useMemo, useState } from 'react';
import { format, startOfWeek, startOfMonth, startOfQuarter, startOfYear, addDays, addWeeks, eachDayOfInterval, eachWeekOfInterval, endOfMonth, endOfQuarter, endOfYear, isSameDay, isSameWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Hobby, ActivitySession, hobbyTypeLabels } from '@/types/hobby';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PeriodOverviewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  period: 'week' | 'month' | 'quarter' | 'year';
}

export function PeriodOverview({ hobbies, sessions, period }: PeriodOverviewProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  const weekData = useMemo(() => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 0 });
    
    return Array.from({ length: 7 }).map((_, i) => {
      const date = addDays(weekStart, i);
      const daySessions = sessions.filter((s) => isSameDay(new Date(s.date), date));
      const totalMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      const isToday = isSameDay(date, today);
      const isPast = date < today && !isToday;
      
      return {
        date,
        dayName: format(date, 'EEE', { locale: ptBR }),
        dayNumber: format(date, 'd'),
        sessions: daySessions,
        totalMinutes,
        isToday,
        isPast,
        hasActivity: daySessions.length > 0,
      };
    });
  }, [sessions]);

  const periodData = useMemo(() => {
    const today = new Date();
    
    if (period === 'month') {
      const monthStart = startOfMonth(today);
      const monthEnd = endOfMonth(today);
      const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });
      
      return weeks.map((weekStart, index) => {
        const weekEnd = addDays(weekStart, 6);
        const weekSessions = sessions.filter((s) => {
          const sessionDate = new Date(s.date);
          return sessionDate >= weekStart && sessionDate <= weekEnd;
        });
        const totalMinutes = weekSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        
        return {
          label: `Sem ${index + 1}`,
          fullLabel: `Semana ${index + 1}: ${format(weekStart, 'd MMM', { locale: ptBR })} - ${format(weekEnd, 'd MMM', { locale: ptBR })}`,
          totalMinutes,
          sessionCount: weekSessions.length,
          hasActivity: weekSessions.length > 0,
        };
      });
    }
    
    if (period === 'quarter') {
      const quarterStart = startOfQuarter(today);
      const months = [0, 1, 2].map(i => {
        const monthStart = addDays(startOfMonth(addDays(quarterStart, i * 32)), 0);
        const actualMonthStart = new Date(quarterStart.getFullYear(), quarterStart.getMonth() + i, 1);
        const actualMonthEnd = endOfMonth(actualMonthStart);
        
        const monthSessions = sessions.filter((s) => {
          const sessionDate = new Date(s.date);
          return sessionDate >= actualMonthStart && sessionDate <= actualMonthEnd;
        });
        const totalMinutes = monthSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        
        return {
          label: format(actualMonthStart, 'MMM', { locale: ptBR }),
          fullLabel: format(actualMonthStart, 'MMMM yyyy', { locale: ptBR }),
          totalMinutes,
          sessionCount: monthSessions.length,
          hasActivity: monthSessions.length > 0,
        };
      });
      
      return months;
    }
    
    if (period === 'year') {
      const yearStart = startOfYear(today);
      const months = Array.from({ length: 12 }).map((_, i) => {
        const monthStart = new Date(yearStart.getFullYear(), i, 1);
        const monthEnd = endOfMonth(monthStart);
        
        const monthSessions = sessions.filter((s) => {
          const sessionDate = new Date(s.date);
          return sessionDate >= monthStart && sessionDate <= monthEnd;
        });
        const totalMinutes = monthSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        
        return {
          label: format(monthStart, 'MMM', { locale: ptBR }),
          fullLabel: format(monthStart, 'MMMM yyyy', { locale: ptBR }),
          totalMinutes,
          sessionCount: monthSessions.length,
          hasActivity: monthSessions.length > 0,
        };
      });
      
      return months;
    }
    
    return [];
  }, [sessions, period]);

  const detailedStats = useMemo(() => {
    const today = new Date();
    let startDate: Date;
    let endDate = today;
    
    if (period === 'month') {
      startDate = startOfMonth(today);
      endDate = endOfMonth(today);
    } else if (period === 'quarter') {
      startDate = startOfQuarter(today);
      endDate = endOfQuarter(today);
    } else if (period === 'year') {
      startDate = startOfYear(today);
      endDate = endOfYear(today);
    } else {
      startDate = startOfWeek(today, { weekStartsOn: 1 });
      endDate = addDays(startDate, 6);
    }
    
    const periodSessions = sessions.filter((s) => {
      const sessionDate = new Date(s.date);
      return sessionDate >= startDate && sessionDate <= endDate;
    });
    
    // Stats by hobby
    const byHobby = hobbies.map(hobby => {
      const hobbySessions = periodSessions.filter(s => s.hobbyId === hobby.id);
      const totalMinutes = hobbySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      return {
        hobby,
        totalMinutes,
        sessionCount: hobbySessions.length,
      };
    }).filter(h => h.sessionCount > 0).sort((a, b) => b.totalMinutes - a.totalMinutes);
    
    // Stats by type
    const byType = Object.entries(hobbyTypeLabels).map(([type, label]) => {
      const typeHobbies = hobbies.filter(h => h.type === type);
      const typeSessions = periodSessions.filter(s => typeHobbies.some(h => h.id === s.hobbyId));
      const totalMinutes = typeSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      return {
        type,
        label,
        totalMinutes,
        sessionCount: typeSessions.length,
      };
    }).filter(t => t.sessionCount > 0).sort((a, b) => b.totalMinutes - a.totalMinutes);
    
    const totalMinutes = periodSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalSessions = periodSessions.length;
    
    return { byHobby, byType, totalMinutes, totalSessions, startDate, endDate };
  }, [sessions, hobbies, period]);

  const maxMinutes = period === 'week' 
    ? Math.max(...weekData.map((d) => d.totalMinutes), 60)
    : Math.max(...periodData.map((d) => d.totalMinutes), 60);

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h${mins}m` : `${hours}h`;
  };

  const getPeriodTitle = () => {
    switch (period) {
      case 'week': return 'Esta Semana';
      case 'month': return 'Este Mês';
      case 'quarter': return 'Este Trimestre';
      case 'year': return 'Este Ano';
    }
  };

  const handleCardClick = () => {
    if (period !== 'week') {
      setDetailsOpen(true);
    }
  };

  // Weekly view
  if (period === 'week') {
    return (
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold mb-4">{getPeriodTitle()}</h3>
        
        <div className="flex gap-2">
          {weekData.map((day) => (
            <div
              key={day.date.toISOString()}
              className={`flex-1 flex flex-col items-center gap-2 ${
                day.isToday ? 'relative' : ''
              }`}
            >
              <span className={`text-xs font-medium capitalize ${
                day.isToday ? 'text-primary' : 'text-muted-foreground'
              }`}>
                {day.dayName}
              </span>
              
              <div className="relative h-20 w-full flex items-end justify-center">
                <div
                  className={`w-full max-w-[32px] rounded-t-md transition-all duration-500 ${
                    day.hasActivity
                      ? 'gradient-warm'
                      : day.isPast
                      ? 'bg-muted'
                      : 'bg-border'
                  }`}
                  style={{
                    height: day.hasActivity
                      ? `${Math.max((day.totalMinutes / maxMinutes) * 100, 20)}%`
                      : '8px',
                  }}
                />
              </div>
              
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  day.isToday
                    ? 'gradient-warm text-primary-foreground shadow-warm'
                    : day.hasActivity
                    ? 'bg-primary/10 text-primary'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {day.dayNumber}
              </div>
              
              {day.totalMinutes > 0 && (
                <span className="text-xs text-muted-foreground">
                  {formatTime(day.totalMinutes)}
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // Month/Quarter/Year view
  return (
    <>
      <Card 
        className="p-5 cursor-pointer hover:shadow-md transition-shadow" 
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold">{getPeriodTitle()}</h3>
          <span className="text-xs text-muted-foreground">Clique para detalhes</span>
        </div>
        
        <div className="flex gap-2">
          {periodData.map((item, index) => (
            <div
              key={index}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <span className="text-xs font-medium text-muted-foreground capitalize">
                {item.label}
              </span>
              
              <div className="relative h-20 w-full flex items-end justify-center">
                <div
                  className={`w-full max-w-[32px] rounded-t-md transition-all duration-500 ${
                    item.hasActivity ? 'gradient-warm' : 'bg-muted'
                  }`}
                  style={{
                    height: item.hasActivity
                      ? `${Math.max((item.totalMinutes / maxMinutes) * 100, 20)}%`
                      : '8px',
                  }}
                />
              </div>
              
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                  item.hasActivity
                    ? 'bg-primary/10 text-primary'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {item.sessionCount}
              </div>
              
              {item.totalMinutes > 0 && (
                <span className="text-xs text-muted-foreground">
                  {formatTime(item.totalMinutes)}
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes - {getPeriodTitle()}</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-6 pr-4">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{formatTime(detailedStats.totalMinutes)}</div>
                  <div className="text-xs text-muted-foreground">Tempo total</div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{detailedStats.totalSessions}</div>
                  <div className="text-xs text-muted-foreground">Sessões</div>
                </div>
              </div>

              {/* By Hobby */}
              {detailedStats.byHobby.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Por Hobby</h4>
                  <div className="space-y-2">
                    {detailedStats.byHobby.map(({ hobby, totalMinutes, sessionCount }) => (
                      <div key={hobby.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <div className="flex items-center gap-2">
                          {hobby.icon && <span>{hobby.icon}</span>}
                          <span className="font-medium text-sm">{hobby.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-sm">{formatTime(totalMinutes)}</div>
                          <div className="text-xs text-muted-foreground">{sessionCount} sessões</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* By Type */}
              {detailedStats.byType.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Por Tipo</h4>
                  <div className="space-y-2">
                    {detailedStats.byType.map(({ type, label, totalMinutes, sessionCount }) => (
                      <div key={type} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <span className="font-medium text-sm">{label}</span>
                        <div className="text-right">
                          <div className="font-medium text-sm">{formatTime(totalMinutes)}</div>
                          <div className="text-xs text-muted-foreground">{sessionCount} sessões</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detailedStats.totalSessions === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma atividade registrada neste período.
                </p>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}