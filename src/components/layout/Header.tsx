import { Plus, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

interface HeaderProps {
  onAddHobby: () => void;
  onAddActivity: () => void;
}

export function Header({ onAddHobby, onAddActivity }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl gradient-warm flex items-center justify-center shadow-warm">
              <span className="text-xl">🎯</span>
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight">
                Track Your Pace
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Acompanhe sua evolução pessoal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-9 w-9"
              aria-label="Alternar tema"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onAddHobby}
            >
              <Plus className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Novo Hobby</span>
            </Button>
            <Button
              size="sm"
              onClick={onAddActivity}
              className="gradient-warm text-primary-foreground shadow-warm hover:shadow-medium transition-shadow"
            >
              <Plus className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Registrar</span>
              <span className="sm:hidden">Atividade</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
