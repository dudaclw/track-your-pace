import { useState } from 'react';
import { Check, Clock, Minus, Plus, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Hobby, SessionType, sessionTypeLabels } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface RegisterViewProps {
  hobbies: Hobby[];
  preSelectedHobbyId?: string | null;
  onSave: (data: {
    hobbyId: string;
    date: Date;
    durationMinutes: number;
    sessionType: SessionType;
    notes?: string;
  }) => void;
  onClose?: () => void;
}

const DURATION_PRESETS = [15, 30, 45, 60, 90];

export function RegisterView({ hobbies, preSelectedHobbyId, onSave, onClose }: RegisterViewProps) {
  const { toast } = useToast();
  const activeHobbies = hobbies.filter(h => h.isActive);
  
  const [selectedHobby, setSelectedHobby] = useState<string | null>(
    preSelectedHobbyId || null
  );
  const [duration, setDuration] = useState(30);
  const [sessionType, setSessionType] = useState<SessionType>('deep-focus');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    if (!selectedHobby) {
      toast({
        title: 'Selecione um hobby',
        description: 'Escolha um hobby para registrar a atividade.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    
    onSave({
      hobbyId: selectedHobby,
      date: new Date(),
      durationMinutes: duration,
      sessionType,
      notes: notes.trim() || undefined,
    });

    // Reset form
    setSelectedHobby(null);
    setDuration(30);
    setSessionType('deep-focus');
    setNotes('');
    setIsSaving(false);
  };

  return (
    <div className="px-4 pb-24 space-y-6">
      {/* Hobby Selection */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Qual hobby?
        </h2>
        {activeHobbies.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground text-sm">
              Nenhum hobby ativo. Crie um hobby primeiro.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {activeHobbies.map(hobby => (
              <button
                key={hobby.id}
                onClick={() => setSelectedHobby(hobby.id)}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-left",
                  selectedHobby === hobby.id
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:border-primary/50"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} size="sm" />
                  {selectedHobby === hobby.id && (
                    <Check className="h-4 w-4 text-primary ml-auto" />
                  )}
                </div>
                <p className="font-medium text-sm truncate">{hobby.name}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Duration */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Quanto tempo?
        </h2>
        
        {/* Presets */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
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
              className="h-12 w-12 rounded-full"
              onClick={() => setDuration(prev => Math.max(5, prev - 5))}
            >
              <Minus className="h-5 w-5" />
            </Button>
            <div className="text-center min-w-[100px]">
              <div className="flex items-center justify-center gap-1">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <span className="text-3xl font-bold">{duration}</span>
              </div>
              <p className="text-sm text-muted-foreground">minutos</p>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={() => setDuration(prev => Math.min(240, prev + 5))}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </Card>
      </section>

      {/* Session Type */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Tipo de sessão
        </h2>
        <div className="flex gap-2">
          {(Object.keys(sessionTypeLabels) as SessionType[]).map(type => (
            <button
              key={type}
              onClick={() => setSessionType(type)}
              className={cn(
                "flex-1 px-3 py-3 rounded-xl text-sm font-medium transition-all",
                sessionType === type
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {sessionTypeLabels[type]}
            </button>
          ))}
        </div>
      </section>

      {/* Notes (optional) */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Observação <span className="text-muted-foreground font-normal text-sm">(opcional)</span>
        </h2>
        <Textarea
          placeholder="Como foi a sessão?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="resize-none h-20"
        />
      </section>

      {/* CTA */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent">
        <Button 
          size="lg" 
          className="w-full gradient-warm text-primary-foreground shadow-warm h-14 text-base font-medium"
          onClick={handleSave}
          disabled={isSaving || !selectedHobby}
        >
          {isSaving ? 'Salvando...' : 'Salvar Atividade'}
        </Button>
      </div>
    </div>
  );
}
