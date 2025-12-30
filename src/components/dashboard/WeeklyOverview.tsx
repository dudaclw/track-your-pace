import { useMemo } from 'react';
import { format, startOfWeek, addDays } from 'date-fns';
import { Hobby, ActivitySession } from '@/types/hobby';
import { Card } from '@/components/ui/card';

const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

interface WeeklyOverviewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
}

export function WeeklyOverview({ hobbies, sessions }: WeeklyOverviewProps) {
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
        dayName: format(date, 'EEE'),
        dayNumber: format(date, 'd'),
        sessions: daySessions,
        totalMinutes,
        isToday,
        isPast,
        hasActivity: daySessions.length > 0,
      };
    });
  }, [sessions]);

  const maxMinutes = Math.max(...weekData.map((d) => d.totalMinutes), 60);

  return (
    <Card className="p-5">
      <h3 className="font-display text-lg font-semibold mb-4">Esta Semana</h3>
      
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
            
            {/* Activity bar */}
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
                {day.totalMinutes >= 60
                  ? `${Math.floor(day.totalMinutes / 60)}h`
                  : `${day.totalMinutes}m`}
              </span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
