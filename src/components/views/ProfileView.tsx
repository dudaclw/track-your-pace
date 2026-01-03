import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Moon, Sun, Save, Loader2, Pencil, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Hobby } from '@/types/hobby';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useProfile } from '@/hooks/useProfile';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { ProfileDisplay } from '@/components/profile/ProfileDisplay';
import { PreferencesSection } from '@/components/profile/PreferencesSection';
import { PreferencesDisplay } from '@/components/profile/PreferencesDisplay';
import { GoalsSection } from '@/components/profile/GoalsSection';
import { GoalsDisplay } from '@/components/profile/GoalsDisplay';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';
import { ProfileError } from '@/components/profile/ProfileError';
import { toast } from 'sonner';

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
  const {
    profile,
    preferences,
    goals,
    isLoading,
    isSaving,
    error,
    updateProfile,
    updatePreferences,
    updateGoals,
    updateAvatar,
    saveProfile,
    retry,
  } = useProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [initialState, setInitialState] = useState<string | null>(null);

  // Track changes only in edit mode
  useEffect(() => {
    if (isEditing && profile && preferences && goals && !initialState) {
      setInitialState(JSON.stringify({ profile, preferences, goals }));
    }
  }, [isEditing, profile, preferences, goals, initialState]);

  useEffect(() => {
    if (isEditing && profile && preferences && goals && initialState) {
      const currentState = JSON.stringify({ profile, preferences, goals });
      setHasChanges(currentState !== initialState);
    }
  }, [isEditing, profile, preferences, goals, initialState]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isEditing && hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isEditing, hasChanges]);

  const handleEnterEditMode = useCallback(() => {
    setIsEditing(true);
    setInitialState(null);
    setHasChanges(false);
  }, []);

  const handleCancelEdit = useCallback(() => {
    if (hasChanges) {
      const confirmed = window.confirm('Você tem alterações não salvas. Deseja descartá-las?');
      if (!confirmed) return;
    }
    setIsEditing(false);
    setInitialState(null);
    setHasChanges(false);
    // Reload profile to reset changes
    retry();
  }, [hasChanges, retry]);

  const handleSave = useCallback(async () => {
    const success = await saveProfile();
    if (success) {
      toast.success('Perfil salvo com sucesso!');
      setIsEditing(false);
      setInitialState(null);
      setHasChanges(false);
    } else {
      toast.error('Erro ao salvar perfil');
    }
  }, [saveProfile]);

  const activeCount = hobbies.filter(h => h.isActive).length;

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (error && !profile) {
    return <ProfileError message={error} onRetry={retry} />;
  }

  if (!profile || !preferences || !goals) {
    return null;
  }

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Profile Header with Edit Button */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-semibold">
            {isEditing ? 'Editar Perfil' : 'Meu Perfil'}
          </h2>
          {!isEditing ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleEnterEditMode}
              className="h-9 w-9"
            >
              <Pencil className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCancelEdit}
              className="h-9 w-9"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
        <Card className="p-4">
          {isEditing ? (
            <ProfileForm
              profile={profile}
              onUpdate={updateProfile}
              onAvatarChange={updateAvatar}
            />
          ) : (
            <ProfileDisplay profile={profile} />
          )}
        </Card>
      </section>

      {/* Preferências */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Preferências
        </h2>
        <Card className="p-4">
          {isEditing ? (
            <PreferencesSection
              preferences={preferences}
              onUpdate={updatePreferences}
            />
          ) : (
            <PreferencesDisplay preferences={preferences} />
          )}
          
          {/* Theme toggle - always visible */}
          <div className="flex items-center justify-between py-2 mt-2 border-t border-border pt-4">
            <div className="flex items-center gap-3">
              {theme === 'light' ? (
                <Moon className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Sun className="h-5 w-5 text-muted-foreground" />
              )}
              <div className="space-y-0.5">
                <span className="font-medium text-sm">Tema Escuro</span>
              </div>
            </div>
            <Switch 
              checked={theme === 'dark'} 
              onCheckedChange={toggleTheme}
            />
          </div>
        </Card>
      </section>

      {/* Metas Globais */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-3">
          Metas Globais
        </h2>
        <Card className="p-4">
          {isEditing ? (
            <GoalsSection
              goals={goals}
              onUpdate={updateGoals}
            />
          ) : (
            <GoalsDisplay goals={goals} />
          )}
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
            <p className="text-sm text-muted-foreground mb-2">
              {hobbies.length} hobbies • {activeCount} ativos
            </p>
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
                        <ToggleRight className="h-4 w-4 text-primary" />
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

      {/* Fixed Save/Cancel Buttons in Edit Mode */}
      {isEditing && (
        <div className="fixed bottom-20 left-0 right-0 px-4 pb-4 bg-gradient-to-t from-background via-background to-transparent pt-8">
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleCancelEdit}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
