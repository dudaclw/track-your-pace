import { Check, Clock, Flame, ChevronRight, Target, Play, Circle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Hobby, ActivitySession } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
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

  // Check if hobby is completed today (has duration)
  const isCompletedToday = (hobbyId: string) => {
    return sessions.some(s => {
      const sessionDate = new Date(s.date);
      sessionDate.setHours(0, 0, 0, 0);
      return s.hobbyId === hobbyId && 
             sessionDate.getTime() === today.getTime() && 
             s.durationMinutes && s.durationMinutes > 0;
    });
  };

  // Check if hobby is planned today (marked but no duration)
  const isPlannedToday = (hobbyId: string) => {
    return sessions.some(s => {
      const sessionDate = new Date(s.date);
      sessionDate.setHours(0, 0, 0, 0);
      return s.hobbyId === hobbyId && 
             sessionDate.getTime() === today.getTime() && 
             (!s.durationMinutes || s.durationMinutes === 0);
    });
  };

  // Get hobby status
  const getHobbyStatus = (hobbyId: string): 'completed' | 'planned' | 'pending' => {
    if (isCompletedToday(hobbyId)) return 'completed';
    if (isPlannedToday(hobbyId)) return 'planned';
    return 'pending';
  };

  // Today's sessions
  const todaySessions = sessions.filter(s => {
    const sessionDate = new Date(s.date);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate.getTime() === today.getTime();
  });

  const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  // Calculate daily progress
  const completedCount = todayHobbies.filter(h => isCompletedToday(h.id)).length;
  const totalTodayHobbies = todayHobbies.length;
  const progressPercentage = totalTodayHobbies > 0 
    ? Math.round((completedCount / totalTodayHobbies) * 100) 
    : 0;

  // Last activity
  const lastSession = sessions.length > 0
    ? sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
    : null;

  const lastSessionHobby = lastSession 
    ? hobbies.find(h => h.id === lastSession.hobbyId)
    : null;

  // Max streak
  const maxStreak = hobbies.reduce((max, h) => Math.max(max, getStreak(h.id)), 0);

  const statusConfig = {
    completed: {
      label: 'Concluído',
      variant: 'default' as const,
      className: 'bg-success/20 text-success border-success/30',
      icon: Check,
    },
    planned: {
      label: 'Planejado',
      variant: 'secondary' as const,
      className: 'bg-warning/20 text-warning border-warning/30',
      icon: Clock,
    },
    pending: {
      label: 'Não iniciado',
      variant: 'outline' as const,
      className: 'bg-muted/50 text-muted-foreground',
      icon: Circle,
    },
  };

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Daily Progress Indicator */}
      <Card className="p-4 bg-card/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Progresso do Dia</span>
          </div>
          <span className="text-sm font-bold text-primary">
            {progressPercentage}%
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
        <p className="text-xs text-muted-foreground mt-2">
          {totalTodayHobbies === 0 
            ? 'Nenhum hobby planejado para hoje'
            : `${completedCount} de ${totalTodayHobbies} atividades concluídas`
          }
        </p>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 bg-card/50">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">Hoje</span>
          </div>
          {todayMinutes > 0 ? (
            <p className="text-2xl font-bold">{todayMinutes}min</p>
          ) : (
            <div>
              <p className="text-lg font-semibold text-muted-foreground">0min</p>
              <p className="text-xs text-muted-foreground/70">
                Registre sua primeira atividade
              </p>
            </div>
          )}
        </Card>
        <Card className="p-4 bg-card/50">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Flame className="h-4 w-4" />
            <span className="text-xs font-medium">Streak</span>
          </div>
          {maxStreak > 0 ? (
            <p className="text-2xl font-bold">{maxStreak} dias</p>
          ) : (
            <div>
              <p className="text-lg font-semibold text-muted-foreground">0 dias</p>
              <p className="text-xs text-muted-foreground/70">
                Comece sua sequência hoje
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Today's Focus - Enhanced Card */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Foco de Hoje
        </h2>
        
        {todayHobbies.length === 0 ? (
          <Card className="p-6 border-dashed border-2 bg-muted/20">
            <div className="text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
                <Target className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Nenhum hobby planejado para hoje
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure dias de rotina nos seus hobbies ou registre uma atividade avulsa
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onLogActivity()}
                className="mt-2"
              >
                <Play className="h-4 w-4 mr-1" />
                Registrar atividade
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {todayHobbies.map(hobby => {
              const status = getHobbyStatus(hobby.id);
              const config = statusConfig[status];
              const StatusIcon = config.icon;
              
              return (
                <Card 
                  key={hobby.id}
                  className={cn(
                    "p-4 transition-all border-l-4",
                    status === 'completed' && "bg-success/5 border-l-success",
                    status === 'planned' && "bg-warning/5 border-l-warning",
                    status === 'pending' && "bg-card border-l-muted-foreground/30"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {status === 'completed' ? (
                      <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-success/20 flex-shrink-0">
                        <Check className="h-5 w-5 text-success" />
                      </div>
                    ) : (
                      <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} />
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className={cn(
                          "font-medium truncate",
                          status === 'completed' && "line-through text-muted-foreground"
                        )}>
                          {hobby.name}
                        </p>
                        <Badge 
                          variant={config.variant}
                          className={cn("text-[10px] px-2 py-0 h-5 flex-shrink-0", config.className)}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      
                      <p className="text-xs text-muted-foreground">
                        {hobby.goalMinutesPerWeek 
                          ? `Meta: ${hobby.goalMinutesPerWeek}min/semana`
                          : 'Sem meta definida'
                        }
                      </p>
                    </div>
                    
                    {status !== 'completed' && (
                      <Button 
                        size="sm"
                        onClick={() => onLogActivity(hobby.id)}
                        className="gradient-warm text-primary-foreground shadow-sm flex-shrink-0"
                      >
                        {status === 'planned' ? 'Continuar' : 'Iniciar'}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
            
            {completedCount === totalTodayHobbies && totalTodayHobbies > 0 && (
              <Card className="p-4 bg-success/10 border-success/30">
                <p className="text-center text-sm text-success font-medium">
                  🎉 Parabéns! Você concluiu todas as atividades de hoje!
                </p>
              </Card>
            )}
          </div>
        )}
      </section>

      {/* Last Activity */}
      {lastSession && lastSessionHobby ? (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">
            Última Atividade
          </h2>
          <Card 
            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => onViewHobby(lastSessionHobby.id)}
          >
            <div className="flex items-center gap-3">
              <HobbyIcon icon={lastSessionHobby.icon} name={lastSessionHobby.name} color={lastSessionHobby.color} />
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
      ) : (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">
            Última Atividade
          </h2>
          <Card className="p-4 border-dashed border-2 bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  Nenhuma atividade registrada ainda
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Registre sua primeira atividade para começar
                </p>
              </div>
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
