import { Hobby, hobbyTypeLabels, priorityLabels } from '@/types/hobby';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { Flame, Clock, MoreVertical, Pencil, Trash2, Power } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HobbyCardProps {
  hobby: Hobby;
  streak: number;
  totalMinutes: number;
  sessionCount: number;
  onEdit: (hobby: Hobby) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onLogActivity: (hobbyId: string) => void;
}

export function HobbyCard({
  hobby,
  streak,
  totalMinutes,
  sessionCount,
  onEdit,
  onDelete,
  onToggleActive,
  onLogActivity,
}: HobbyCardProps) {
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  const priorityColors = {
    low: 'bg-secondary text-secondary-foreground',
    medium: 'bg-warning/10 text-warning-foreground',
    high: 'bg-accent text-accent-foreground',
  };

  return (
    <Card
      className={`group relative overflow-hidden p-5 transition-all duration-300 hover:shadow-medium ${
        !hobby.isActive ? 'opacity-60' : ''
      }`}
    >
      {/* Colored accent bar */}
      <div
        className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ backgroundColor: hobby.color }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} size="lg" />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground truncate">{hobby.name}</h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge variant="outline" className="text-xs">
                {hobbyTypeLabels[hobby.type]}
              </Badge>
              <Badge className={`text-xs ${priorityColors[hobby.priority]}`}>
                {priorityLabels[hobby.priority]}
              </Badge>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(hobby)}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleActive(hobby.id)}>
              <Power className="mr-2 h-4 w-4" />
              {hobby.isActive ? 'Desativar' : 'Ativar'}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(hobby.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stats row */}
      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Flame className="h-4 w-4 text-primary" />
          <span className="font-medium">{streak}</span>
          <span className="hidden sm:inline">dias</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-secondary-foreground" />
          <span>{formatTime(totalMinutes)}</span>
        </div>
        <span className="text-muted-foreground/60">•</span>
        <span>{sessionCount} sessões</span>
      </div>

      {/* Quick log button */}
      <Button
        onClick={() => onLogActivity(hobby.id)}
        variant="outline"
        className="mt-4 w-full border-dashed border-primary/30 text-primary hover:bg-primary/5 hover:border-primary"
        disabled={!hobby.isActive}
      >
        + Registrar Atividade
      </Button>
    </Card>
  );
}
