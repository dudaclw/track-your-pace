import { useState, useEffect } from 'react';
import { Hobby, HobbyType, Priority, hobbyTypeLabels, priorityLabels, hobbyTypeIcons, hobbyColors, hobbyColorNames } from '@/types/hobby';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { cn } from '@/lib/utils';
import { IconPicker } from './IconPicker';
import { Input } from '@/components/ui/input';

interface HobbyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hobby?: Hobby | null;
  onSave: (hobby: Omit<Hobby, 'id' | 'createdAt'>) => void;
}

const WEEKDAYS = [
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sáb' },
  { value: 0, label: 'Dom' },
];

export function HobbyForm({ open, onOpenChange, hobby, onSave }: HobbyFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<HobbyType>('creative');
  const [priority, setPriority] = useState<Priority>('medium');
  const [icon, setIcon] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState(hobbyColors[0]);
  const [goalMinutes, setGoalMinutes] = useState<string>('');
  const [goalSessions, setGoalSessions] = useState<string>('');
  const [routineDays, setRoutineDays] = useState<number[]>([]);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  useEffect(() => {
    if (hobby) {
      setName(hobby.name);
      setType(hobby.type);
      setPriority(hobby.priority);
      setIcon(hobby.icon || '');
      setSelectedColor(hobby.color);
      setGoalMinutes(hobby.goalMinutesPerWeek?.toString() || '');
      setGoalSessions(hobby.goalSessionsPerWeek?.toString() || '');
      setRoutineDays(hobby.routineDays || []);
    } else {
      setName('');
      setType('creative');
      setPriority('medium');
      setIcon('');
      setSelectedColor(hobbyColors[Math.floor(Math.random() * hobbyColors.length)]);
      setGoalMinutes('');
      setGoalSessions('');
      setRoutineDays([]);
    }
  }, [hobby, open]);

  const toggleDay = (day: number) => {
    setRoutineDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSave({
      name,
      type,
      priority,
      isActive: hobby?.isActive ?? true,
      icon: icon.trim() || undefined,
      color: selectedColor,
      goalMinutesPerWeek: goalMinutes ? parseInt(goalMinutes) : undefined,
      goalSessionsPerWeek: goalSessions ? parseInt(goalSessions) : undefined,
      routineDays: routineDays.length > 0 ? routineDays : undefined,
    });
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {hobby ? 'Editar Hobby' : 'Novo Hobby'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="grid grid-cols-[1fr,auto] gap-3">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do hobby</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Leitura, Violão, Yoga..."
                required
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label>Ícone</Label>
              <button
                type="button"
                onClick={() => setIconPickerOpen(true)}
                aria-label={icon ? `Ícone escolhido: ${icon}. Trocar ícone` : 'Escolher ícone'}
                className="h-11 w-16 rounded-md border border-input bg-background flex items-center justify-center text-lg hover:bg-accent transition-colors"
              >
                {icon || <span className="text-muted-foreground text-sm">+</span>}
              </button>
            </div>
          </div>

          <IconPicker
            open={iconPickerOpen}
            onOpenChange={setIconPickerOpen}
            selectedIcon={icon}
            onSelectIcon={setIcon}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as HobbyType)}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(hobbyTypeLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {hobbyTypeIcons[key as HobbyType]} {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Prioridade</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor</Label>
            <div className="flex flex-wrap gap-2">
              {hobbyColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Cor ${hobbyColorNames[color] ?? color}`}
                  aria-pressed={selectedColor === color}
                  className={`h-8 w-8 rounded-full transition-all duration-200 ${
                    selectedColor === color
                      ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Routine Days Section */}
          <div className="space-y-3">
            <Label className="text-muted-foreground">Dias da rotina (opcional)</Label>
            <p className="text-xs text-muted-foreground">Selecione os dias em que deseja praticar este hobby</p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  aria-pressed={routineDays.includes(day.value)}
                  className={cn(
                    'h-10 w-10 rounded-full text-sm font-medium transition-all duration-200 border-2',
                    routineDays.includes(day.value)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/50'
                  )}
                >
                  {day.label}
                </button>
              ))}
            </div>
            {routineDays.length > 0 && (
              <p className="text-xs text-primary">
                {routineDays.length}x por semana
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-muted-foreground">Metas semanais (opcional)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="goalMinutes" className="text-xs">
                  Tempo (minutos)
                </Label>
                <Input
                  id="goalMinutes"
                  type="number"
                  value={goalMinutes}
                  onChange={(e) => setGoalMinutes(e.target.value)}
                  placeholder="120"
                  min="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="goalSessions" className="text-xs">
                  Sessões
                </Label>
                <Input
                  id="goalSessions"
                  type="number"
                  value={goalSessions}
                  onChange={(e) => setGoalSessions(e.target.value)}
                  placeholder="3"
                  min="0"
                />
              </div>
            </div>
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
            <Button type="submit" className="flex-1 gradient-warm text-primary-foreground">
              {hobby ? 'Salvar' : 'Criar Hobby'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
