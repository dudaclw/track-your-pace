import { useState } from 'react';
import { Clock, Minus, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { SessionType, sessionTypeLabels } from '@/types/hobby';
import { cn } from '@/lib/utils';

interface SessionEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: { id: string; hobbyId: string; date: Date } | null;
  hobbyName?: string;
  hobbyIcon?: string;
  onSave: (sessionId: string, data: { 
    durationMinutes: number; 
    sessionType: string; 
    notes?: string 
  }) => void;
}

const DURATION_PRESETS = [15, 30, 45, 60, 90];

export function SessionEditDialog({
  open,
  onOpenChange,
  session,
  hobbyName,
  hobbyIcon,
  onSave,
}: SessionEditDialogProps) {
  const [duration, setDuration] = useState(30);
  const [sessionType, setSessionType] = useState<SessionType>('deep-focus');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (!session) return;
    
    onSave(session.id, {
      durationMinutes: duration,
      sessionType,
      notes: notes.trim() || undefined,
    });

    // Reset form
    setDuration(30);
    setSessionType('deep-focus');
    setNotes('');
  };

  if (!session) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            {hobbyIcon && <span>{hobbyIcon}</span>}
            Registrar Tempo
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Hobby & Date Info */}
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="font-medium">{hobbyName}</p>
            <p className="text-sm text-muted-foreground">
              {format(session.date, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </p>
          </div>

          {/* Duration Presets */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Quanto tempo?</label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {DURATION_PRESETS.map(preset => (
                <button
                  key={preset}
                  onClick={() => setDuration(preset)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                    duration === preset
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {preset}min
                </button>
              ))}
            </div>

            {/* Manual adjustment */}
            <Card className="p-4">
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full"
                  onClick={() => setDuration(prev => Math.max(5, prev - 5))}
                  aria-label="Diminuir 5 minutos"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="text-center min-w-[80px]">
                  <div className="flex items-center justify-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-2xl font-bold">{duration}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">minutos</p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full"
                  onClick={() => setDuration(prev => Math.min(240, prev + 5))}
                  aria-label="Aumentar 5 minutos"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>

          {/* Session Type */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Tipo de sessão</label>
            <div className="flex gap-2">
              {(Object.keys(sessionTypeLabels) as SessionType[]).map(type => (
                <button
                  key={type}
                  onClick={() => setSessionType(type)}
                  className={cn(
                    "flex-1 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                    sessionType === type
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {sessionTypeLabels[type]}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Observação <span className="text-muted-foreground font-normal">(opcional)</span>
            </label>
            <Textarea
              placeholder="Como foi a sessão?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none h-16"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1 gradient-warm text-primary-foreground"
              onClick={handleSave}
            >
              Salvar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
