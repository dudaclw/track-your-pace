import { useState, useEffect } from 'react';
import { Hobby, HobbyType, Priority, hobbyTypeLabels, priorityLabels, hobbyTypeIcons, hobbyColors } from '@/types/hobby';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

interface HobbyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hobby?: Hobby | null;
  onSave: (hobby: Omit<Hobby, 'id' | 'createdAt'>) => void;
}

export function HobbyForm({ open, onOpenChange, hobby, onSave }: HobbyFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<HobbyType>('creative');
  const [priority, setPriority] = useState<Priority>('medium');
  const [selectedColor, setSelectedColor] = useState(hobbyColors[0]);
  const [goalMinutes, setGoalMinutes] = useState<string>('');
  const [goalSessions, setGoalSessions] = useState<string>('');

  useEffect(() => {
    if (hobby) {
      setName(hobby.name);
      setType(hobby.type);
      setPriority(hobby.priority);
      setSelectedColor(hobby.color);
      setGoalMinutes(hobby.goalMinutesPerWeek?.toString() || '');
      setGoalSessions(hobby.goalSessionsPerWeek?.toString() || '');
    } else {
      setName('');
      setType('creative');
      setPriority('medium');
      setSelectedColor(hobbyColors[Math.floor(Math.random() * hobbyColors.length)]);
      setGoalMinutes('');
      setGoalSessions('');
    }
  }, [hobby, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSave({
      name,
      type,
      priority,
      isActive: hobby?.isActive ?? true,
      icon: hobbyTypeIcons[type],
      color: selectedColor,
      goalMinutesPerWeek: goalMinutes ? parseInt(goalMinutes) : undefined,
      goalSessionsPerWeek: goalSessions ? parseInt(goalSessions) : undefined,
      routineDays: hobby?.routineDays,
    });
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {hobby ? 'Editar Hobby' : 'Novo Hobby'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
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
