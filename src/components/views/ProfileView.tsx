import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Moon, Sun, Loader2, Pencil, X, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Hobby } from '@/types/hobby';
import { HobbyIcon } from '@/components/hobby/HobbyIcon';
import { cn, plural } from '@/lib/utils';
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

type EditingSection = 'none' | 'profile' | 'preferences' | 'goals';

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

  const [editingSection, setEditingSection] = useState<EditingSection>('none');
  const [hasChanges, setHasChanges] = useState(false);
  const [initialState, setInitialState] = useState<string | null>(null);

  const isEditing = editingSection !== 'none';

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

  const handleEnterEditMode = useCallback((section: EditingSection) => {
    setEditingSection(section);
    setInitialState(null);
    setHasChanges(false);
  }, []);

  const handleCancelEdit = useCallback(() => {
    if (hasChanges) {
      const confirmed = window.confirm('Você tem alterações não salvas. Deseja descartá-las?');
      if (!confirmed) return;
    }
    setEditingSection('none');
    setInitialState(null);
    setHasChanges(false);
    // Reload profile to reset changes
    retry();
  }, [hasChanges, retry]);

  const handleSave = useCallback(async () => {
    const success = await saveProfile();
    if (success) {
      toast.success('Alterações salvas com sucesso!');
      setEditingSection('none');
      setInitialState(null);
      setHasChanges(false);
    } else {
      toast.error('Não foi possível salvar. O armazenamento do navegador pode estar cheio.');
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

  const SectionHeader = ({ 
    title, 
    section, 
    isCurrentlyEditing 
  }: { 
    title: string; 
    section: EditingSection; 
    isCurrentlyEditing: boolean;
  }) => (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-display text-lg font-semibold">
        {isCurrentlyEditing ? `Editar ${title}` : title}
      </h2>
      {!isEditing ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleEnterEditMode(section)}
          className="h-8 w-8"
          aria-label={`Editar ${title}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ) : isCurrentlyEditing ? (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCancelEdit}
            className="h-8 w-8"
            aria-label="Cancelar edição"
          >
            <X className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSave}
            disabled={isSaving || !hasChanges}
            className="h-8 w-8 text-success"
            aria-label="Salvar alterações"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Profile Header */}
      <section>
        <SectionHeader 
          title="Meu Perfil" 
          section="profile" 
          isCurrentlyEditing={editingSection === 'profile'} 
        />
        <Card className="p-4">
          {editingSection === 'profile' ? (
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
        <SectionHeader 
          title="Preferências" 
          section="preferences" 
          isCurrentlyEditing={editingSection === 'preferences'} 
        />
        <Card className="p-4">
          {editingSection === 'preferences' ? (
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
              aria-label="Tema escuro"
            />
          </div>
        </Card>
      </section>

      {/* Metas Globais */}
      <section>
        <SectionHeader 
          title="Metas Globais" 
          section="goals" 
          isCurrentlyEditing={editingSection === 'goals'} 
        />
        <Card className="p-4">
          {editingSection === 'goals' ? (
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
              {plural(hobbies.length, 'hobby', 'hobbies')} • {plural(activeCount, 'ativo', 'ativos')}
            </p>
            {hobbies.map(hobby => (
              <Card key={hobby.id} className="p-4">
                <div className="flex items-center gap-3">
                  <div className={cn(!hobby.isActive && "opacity-50")}>
                    <HobbyIcon icon={hobby.icon} name={hobby.name} color={hobby.color} />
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
                      aria-label={hobby.isActive ? `Desativar ${hobby.name}` : `Ativar ${hobby.name}`}
                      aria-pressed={hobby.isActive}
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
                      aria-label={`Editar ${hobby.name}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => onDeleteHobby(hobby.id)}
                      aria-label={`Excluir ${hobby.name}`}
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
            Track Your Pace ajuda você a acompanhar sua evolução pessoal, 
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
