import { Check, Clock, Flame, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Hobby, ActivitySession } from '@/types/hobby';
import { cn } from '@/lib/utils';

interface TodayViewProps {
  hobbies: Hobby[];
  sessions: ActivitySession[];
  onLogActivity: (hobbyId?: string) => void;
  onViewHobby: (hobbyId: string) => void;
  getStreak: (hobbyId: string) => number;
}

export function TodayView({ hobbies, sessions, onLogActivity, onViewHobby, getStreak }: TodayViewProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayOfWeek = today.getDay();

  // Hobbies scheduled for today
  const todayHobbies = hobbies.filter(h => 
    h.isActive && h.routineDays?.includes(dayOfWeek)
  );

  // Check if hobby is completed today
  const isCompletedToday = (hobbyId: string) => {
    return sessions.some(s => {
      const sessionDate = new Date(s.date);
      sessionDate.setHours(0, 0, 0, 0);
      return s.hobbyId === hobbyId && sessionDate.getTime() === today.getTime();
    });
  };

  // Today's sessions
  const todaySessions = sessions.filter(s => {
    const sessionDate = new Date(s.date);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate.getTime() === today.getTime();
  });

  const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  // Last activity
  const lastSession = sessions.length > 0
    ? sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
    : null;

  const lastSessionHobby = lastSession 
    ? hobbies.find(h => h.id === lastSession.hobbyId)
    : null;

  // Max streak
  const maxStreak = hobbies.reduce((max, h) => Math.max(max, getStreak(h.id)), 0);

  const completedCount = todayHobbies.filter(h => isCompletedToday(h.id)).length;

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 bg-card/50">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">Hoje</span>
          </div>
          <p className="text-2xl font-bold">
            {todayMinutes > 0 ? `${todayMinutes}min` : '—'}
          </p>
        </Card>
        <Card className="p-4 bg-card/50">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Flame className="h-4 w-4" />
            <span className="text-xs font-medium">Streak</span>
          </div>
          <p className="text-2xl font-bold">
            {maxStreak > 0 ? `${maxStreak} dias` : '—'}
          </p>
        </Card>
      </div>

      {/* Today's Focus */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Foco de Hoje
        </h2>
        
        {todayHobbies.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground text-sm mb-3">
              Nenhum hobby planejado para hoje
            </p>
            <Button variant="outline" size="sm" onClick={() => onLogActivity()}>
              Registrar atividade
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {todayHobbies.map(hobby => {
              const completed = isCompletedToday(hobby.id);
              return (
                <Card 
                  key={hobby.id}
                  className={cn(
                    "p-4 transition-all",
                    completed && "bg-success/10 border-success/30"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center text-lg",
                        completed 
                          ? "bg-success/20" 
                          : "bg-muted"
                      )}
                      style={{ backgroundColor: completed ? undefined : `${hobby.color}20` }}
                    >
                      {completed ? <Check className="h-5 w-5 text-success" /> : hobby.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "font-medium truncate",
                        completed && "line-through text-muted-foreground"
                      )}>
                        {hobby.name}
                      </p>
                      {hobby.goalMinutesPerWeek && (
                        <p className="text-xs text-muted-foreground">
                          Meta: {hobby.goalMinutesPerWeek}min/semana
                        </p>
                      )}
                    </div>
                    {!completed && (
                      <Button 
                        size="sm"
                        onClick={() => onLogActivity(hobby.id)}
                        className="gradient-warm text-primary-foreground shadow-sm"
                      >
                        Registrar
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
            
            {completedCount === todayHobbies.length && todayHobbies.length > 0 && (
              <p className="text-center text-sm text-success font-medium mt-4">
                🎉 Tudo concluído por hoje!
              </p>
            )}
          </div>
        )}
      </section>

      {/* Last Activity */}
      {lastSession && lastSessionHobby && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">
            Última Atividade
          </h2>
          <Card 
            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => onViewHobby(lastSessionHobby.id)}
          >
            <div className="flex items-center gap-3">
              <div 
                className="h-10 w-10 rounded-xl flex items-center justify-center text-lg"
                style={{ backgroundColor: `${lastSessionHobby.color}20` }}
              >
                {lastSessionHobby.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{lastSessionHobby.name}</p>
                <p className="text-xs text-muted-foreground">
                  {lastSession.durationMinutes ? `${lastSession.durationMinutes}min • ` : ''}{formatRelativeTime(new Date(lastSession.createdAt))}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Card>
        </section>
      )}

      {/* Quick Action */}
      <Button 
        size="lg" 
        className="w-full gradient-warm text-primary-foreground shadow-warm h-14 text-base font-medium"
        onClick={() => onLogActivity()}
      >
        Registrar Atividade
      </Button>
    </div>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes}min atrás`;
  if (hours < 24) return `${hours}h atrás`;
  if (days === 1) return 'ontem';
  return `${days} dias atrás`;
}
