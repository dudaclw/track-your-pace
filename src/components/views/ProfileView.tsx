import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, ChevronRight, Moon, Sun } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Hobby } from '@/types/hobby';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';

interface ProfileViewProps {
  hobbies: Hobby[];
  onAddHobby: () => void;
  onEditHobby: (hobby: Hobby) => void;
  onDeleteHobby: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export function ProfileView({ 
  hobbies, 
  onAddHobby, 
  onEditHobby, 
  onDeleteHobby,
  onToggleActive 
}: ProfileViewProps) {
  const { theme, toggleTheme } = useTheme();
  
  const activeCount = hobbies.filter(h => h.isActive).length;

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Profile Header */}
      <Card className="p-6 text-center">
        <div className="h-16 w-16 rounded-full gradient-warm flex items-center justify-center mx-auto mb-3 shadow-warm">
          <span className="text-2xl">🎯</span>
        </div>
        <h2 className="font-display text-xl font-bold">Hobby Tracker</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {hobbies.length} hobbies • {activeCount} ativos
        </p>
      </Card>

      {/* Settings */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Configurações
        </h2>
        <Card className="divide-y divide-border">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              {theme === 'light' ? (
                <Moon className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Sun className="h-5 w-5 text-muted-foreground" />
              )}
              <span className="font-medium">Tema Escuro</span>
            </div>
            <Switch 
              checked={theme === 'dark'} 
              onCheckedChange={toggleTheme}
            />
          </div>
        </Card>
      </section>

      {/* Hobbies Management */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-semibold">
            Meus Hobbies
          </h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onAddHobby}
          >
            <Plus className="h-4 w-4 mr-1" />
            Novo
          </Button>
        </div>
        
        {hobbies.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground text-sm mb-3">
              Nenhum hobby cadastrado
            </p>
            <Button onClick={onAddHobby}>
              <Plus className="h-4 w-4 mr-1" />
              Criar primeiro hobby
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {hobbies.map(hobby => (
              <Card key={hobby.id} className="p-4">
                <div className="flex items-center gap-3">
                  <div 
                    className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center text-lg transition-opacity",
                      !hobby.isActive && "opacity-50"
                    )}
                    style={{ backgroundColor: `${hobby.color}20` }}
                  >
                    {hobby.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "font-medium truncate",
                      !hobby.isActive && "text-muted-foreground"
                    )}>
                      {hobby.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {hobby.isActive ? 'Ativo' : 'Inativo'}
                      {hobby.goalMinutesPerWeek && ` • ${hobby.goalMinutesPerWeek}min/semana`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onToggleActive(hobby.id)}
                    >
                      {hobby.isActive ? (
                        <ToggleRight className="h-4 w-4 text-success" />
                      ) : (
                        <ToggleLeft className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEditHobby(hobby)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => onDeleteHobby(hobby.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Info */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Sobre
        </h2>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">
            Hobby Tracker ajuda você a acompanhar sua evolução pessoal, 
            mantendo consistência nas atividades que importam para você.
          </p>
          <p className="text-xs text-muted-foreground mt-3">
            Versão 1.0.0
          </p>
        </Card>
      </section>
    </div>
  );
}
