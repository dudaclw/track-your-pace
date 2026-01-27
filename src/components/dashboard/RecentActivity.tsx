import { format } from 'date-fns';
import { Hobby, ActivitySession, sessionTypeLabels } from '@/types/hobby';
import { Card } from '@/components/ui/card';
import { Clock, Calendar } from 'lucide-react';

interface RecentActivityProps {
  sessions: ActivitySession[];
  hobbies: Hobby[];
}

export function RecentActivity({ sessions, hobbies }: RecentActivityProps) {
  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const getHobby = (hobbyId: string) => hobbies.find((h) => h.id === hobbyId);

  if (recentSessions.length === 0) {
    return (
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold mb-4">Atividade Recente</h3>
        <div className="text-center py-8 text-muted-foreground">
          <p>Nenhuma atividade registrada ainda.</p>
          <p className="text-sm mt-1">Comece a registrar suas sessões!</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <h3 className="font-display text-lg font-semibold mb-4">Atividade Recente</h3>
      
      <div className="space-y-3">
        {recentSessions.map((session, index) => {
          const hobby = getHobby(session.hobbyId);
          if (!hobby) return null;

          return (
            <div
              key={session.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 transition-all hover:bg-muted animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0 font-medium"
                style={{ backgroundColor: `${hobby.color}20` }}
              >
                {hobby.icon || hobby.name.charAt(0).toUpperCase()}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{hobby.name}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(session.date), "dd/MM")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {session.durationMinutes}min
                  </span>
                  <span className="capitalize">{sessionTypeLabels[session.sessionType]}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
