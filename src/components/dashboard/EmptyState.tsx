import { Button } from '@/components/ui/button';
import { Plus, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onAddHobby: () => void;
}

export function EmptyState({ onAddHobby }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="h-24 w-24 rounded-3xl gradient-warm flex items-center justify-center shadow-warm animate-float">
          <span className="text-5xl">🎨</span>
        </div>
        <div className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-secondary flex items-center justify-center animate-pulse-soft">
          <Sparkles className="h-4 w-4 text-secondary-foreground" />
        </div>
      </div>
      
      <h2 className="font-display text-2xl font-bold mb-2">
        Comece sua jornada
      </h2>
      <p className="text-muted-foreground max-w-sm mb-6">
        Adicione seus hobbies e atividades para acompanhar sua evolução pessoal de forma leve e sem pressão.
      </p>
      
      <Button
        onClick={onAddHobby}
        size="lg"
        className="gradient-warm text-primary-foreground shadow-warm hover:shadow-medium transition-all"
      >
        <Plus className="h-5 w-5 mr-2" />
        Criar meu primeiro hobby
      </Button>

      <div className="mt-12 grid grid-cols-3 gap-6 max-w-md w-full text-center">
        {[
          { icon: '📚', label: 'Estudo' },
          { icon: '💪', label: 'Saúde' },
          { icon: '🎮', label: 'Lazer' },
        ].map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-2xl">
              {item.icon}
            </div>
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
