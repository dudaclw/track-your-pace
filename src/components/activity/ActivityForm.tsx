import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Hobby, SessionType, sessionTypeLabels } from '@/types/hobby';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hobbies: Hobby[];
  selectedHobbyId?: string | null;
  onSave: (activity: {
    hobbyId: string;
    date: Date;
    durationMinutes: number;
    sessionType: SessionType;
    notes?: string;
  }) => void;
}

const quickDurations = [15, 30, 45, 60, 90, 120];

export function ActivityForm({
  open,
  onOpenChange,
  hobbies,
  selectedHobbyId,
  onSave,
}: ActivityFormProps) {
  const [hobbyId, setHobbyId] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [duration, setDuration] = useState('30');
  const [sessionType, setSessionType] = useState<SessionType>('light');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (selectedHobbyId) {
      setHobbyId(selectedHobbyId);
    } else if (hobbies.length > 0) {
      setHobbyId(hobbies[0].id);
    }
    setDate(new Date());
    setDuration('30');
    setSessionType('light');
    setNotes('');
  }, [selectedHobbyId, hobbies, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSave({
      hobbyId,
      date,
      durationMinutes: parseInt(duration),
      sessionType,
      notes: notes.trim() || undefined,
    });
    
    onOpenChange(false);
  };

  const activeHobbies = hobbies.filter((h) => h.isActive);
  const selectedHobby = hobbies.find((h) => h.id === hobbyId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Registrar Atividade
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="space-y-2">
            <Label>Hobby</Label>
            <Select value={hobbyId} onValueChange={setHobbyId}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Selecione um hobby" />
              </SelectTrigger>
              <SelectContent>
                {activeHobbies.map((hobby) => (
                  <SelectItem key={hobby.id} value={hobby.id}>
                    <span className="flex items-center gap-2">
                      {hobby.icon && <span>{hobby.icon}</span>}
                      <span>{hobby.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Data</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full h-11 justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "dd/MM/yyyy") : 'Selecione a data'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  initialFocus
                  className="pointer-events-auto"
                  disabled={(date) => date > new Date()}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Duração (minutos)
            </Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {quickDurations.map((d) => (
                <Button
                  key={d}
                  type="button"
                  variant={duration === d.toString() ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDuration(d.toString())}
                  className={duration === d.toString() ? 'gradient-warm text-primary-foreground' : ''}
                >
                  {d >= 60 ? `${d / 60}h` : `${d}min`}
                </Button>
              ))}
            </div>
            <Input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              min="1"
              required
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label>Tipo de sessão</Label>
            <Select value={sessionType} onValueChange={(v) => setSessionType(v as SessionType)}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(sessionTypeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações (opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Como foi a sessão? O que você aprendeu?"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 gradient-warm text-primary-foreground"
              disabled={!hobbyId}
            >
              Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
