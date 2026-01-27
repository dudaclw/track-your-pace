import { useState, useEffect } from 'react';
import { useHobbies } from '@/hooks/useHobbies';
import { Hobby } from '@/types/hobby';
import { BottomNavigation, TabId } from '@/components/layout/BottomNavigation';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { TodayView } from '@/components/views/TodayView';
import { RegisterView } from '@/components/views/RegisterView';
import { PlanningView } from '@/components/views/PlanningView';
import { StatsView } from '@/components/views/StatsView';
import { ProfileView } from '@/components/views/ProfileView';
import { HobbyForm } from '@/components/hobby/HobbyForm';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { SessionEditDialog } from '@/components/activity/SessionEditDialog';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { toast } = useToast();
  const {
    hobbies,
    sessions,
    isLoading,
    addHobby,
    updateHobby,
    deleteHobby,
    addSession,
    updateSession,
    deleteSessionsByDay,
    getStreak,
  } = useHobbies();

  const [activeTab, setActiveTab] = useState<TabId>('hoje');
  const [hobbyFormOpen, setHobbyFormOpen] = useState(false);
  const [editingHobby, setEditingHobby] = useState<Hobby | null>(null);
  const [selectedHobbyId, setSelectedHobbyId] = useState<string | null>(null);
  const [sessionEditOpen, setSessionEditOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<{ id: string; hobbyId: string; date: Date } | null>(null);

  // Switch to register view when tab is clicked
  useEffect(() => {
    if (activeTab === 'registrar') {
      setSelectedHobbyId(null);
    }
  }, [activeTab]);

  const handleSaveHobby = (hobbyData: Omit<Hobby, 'id' | 'createdAt'>) => {
    if (editingHobby) {
      updateHobby(editingHobby.id, hobbyData);
      toast({
        title: 'Hobby atualizado!',
        description: `"${hobbyData.name}" foi atualizado.`,
      });
    } else {
      addHobby(hobbyData);
      toast({
        title: 'Hobby criado!',
        description: `"${hobbyData.name}" foi adicionado.`,
      });
    }
    setEditingHobby(null);
  };

  const handleEditHobby = (hobby: Hobby) => {
    setEditingHobby(hobby);
    setHobbyFormOpen(true);
  };

  const handleDeleteHobby = (id: string) => {
    const hobby = hobbies.find((h) => h.id === id);
    deleteHobby(id);
    toast({
      title: 'Hobby excluído',
      description: hobby ? `"${hobby.name}" foi removido.` : 'Hobby removido.',
    });
  };

  const handleToggleActive = (id: string) => {
    const hobby = hobbies.find((h) => h.id === id);
    if (hobby) {
      updateHobby(id, { isActive: !hobby.isActive });
      toast({
        title: hobby.isActive ? 'Hobby desativado' : 'Hobby ativado',
        description: `"${hobby.name}" foi ${hobby.isActive ? 'desativado' : 'ativado'}.`,
      });
    }
  };

  const handleLogActivity = (hobbyId?: string) => {
    setSelectedHobbyId(hobbyId || null);
    setActiveTab('registrar');
  };

  const handleSaveActivity = (activityData: Parameters<typeof addSession>[0]) => {
    addSession(activityData);
    const hobby = hobbies.find((h) => h.id === activityData.hobbyId);
    toast({
      title: 'Atividade registrada! 🎉',
      description: hobby
        ? `${activityData.durationMinutes}min de "${hobby.name}"`
        : 'Sessão registrada.',
    });
    setSelectedHobbyId(null);
    setActiveTab('hoje');
  };

  const handleToggleDay = (hobbyId: string, date: Date, completed: boolean) => {
    if (completed) {
      addSession({
        hobbyId,
        date,
        isPlanned: true,
      });
      toast({
        title: 'Atividade planejada',
        description: 'Clique para adicionar tempo e detalhes.',
      });
    } else {
      deleteSessionsByDay(hobbyId, date);
      toast({
        title: 'Atividade removida',
      });
    }
  };

  const handleEditSession = (session: { id: string; hobbyId: string; date: Date }) => {
    setEditingSession(session);
    setSessionEditOpen(true);
  };

  const handleSaveSessionEdit = (sessionId: string, data: { durationMinutes: number; sessionType: string; notes?: string }) => {
    updateSession(sessionId, {
      ...data,
      sessionType: data.sessionType as 'light' | 'deep-focus' | 'leisure',
      isPlanned: false,
    });
    toast({
      title: 'Atividade atualizada! 🎉',
      description: `${data.durationMinutes} minutos registrados.`,
    });
    setSessionEditOpen(false);
    setEditingSession(null);
  };

  const handleViewHobby = (hobbyId: string) => {
    // Navigate to hobby detail or stats
    setActiveTab('estatisticas');
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'planejamento': return 'Planejamento';
      case 'registrar': return 'Registrar Atividade';
      case 'estatisticas': return 'Estatísticas';
      case 'perfil': return 'Perfil';
      default: return undefined;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  // Show empty state only on today tab when no hobbies
  const showEmptyState = hobbies.length === 0 && activeTab === 'hoje';

  return (
    <div className="min-h-screen bg-background">
      <MobileHeader 
        title={getHeaderTitle()}
        subtitle={activeTab === 'hoje' ? undefined : undefined}
      />

      <main className="animate-fade-in">
        {showEmptyState ? (
          <div className="px-4 pb-24">
            <EmptyState onAddHobby={() => setHobbyFormOpen(true)} />
          </div>
        ) : (
          <>
            {activeTab === 'hoje' && (
              <TodayView
                hobbies={hobbies}
                sessions={sessions}
                onLogActivity={handleLogActivity}
                onViewHobby={handleViewHobby}
                getStreak={getStreak}
              />
            )}

            {activeTab === 'planejamento' && (
              <PlanningView
                hobbies={hobbies}
                sessions={sessions}
                onToggleDay={handleToggleDay}
                onEditSession={handleEditSession}
                onAddHobby={() => setHobbyFormOpen(true)}
              />
            )}

            {activeTab === 'registrar' && (
              <RegisterView
                hobbies={hobbies}
                preSelectedHobbyId={selectedHobbyId}
                onSave={handleSaveActivity}
              />
            )}

            {activeTab === 'estatisticas' && (
              <StatsView
                hobbies={hobbies}
                sessions={sessions}
                getStreak={getStreak}
              />
            )}

            {activeTab === 'perfil' && (
              <ProfileView
                hobbies={hobbies}
                onAddHobby={() => setHobbyFormOpen(true)}
                onEditHobby={handleEditHobby}
                onDeleteHobby={handleDeleteHobby}
                onToggleActive={handleToggleActive}
              />
            )}
          </>
        )}
      </main>

      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      <HobbyForm
        open={hobbyFormOpen}
        onOpenChange={(open) => {
          setHobbyFormOpen(open);
          if (!open) setEditingHobby(null);
        }}
        hobby={editingHobby}
        onSave={handleSaveHobby}
      />

      <SessionEditDialog
        open={sessionEditOpen}
        onOpenChange={setSessionEditOpen}
        session={editingSession}
        hobbyName={editingSession ? hobbies.find(h => h.id === editingSession.hobbyId)?.name : undefined}
        hobbyIcon={editingSession ? hobbies.find(h => h.id === editingSession.hobbyId)?.icon : undefined}
        onSave={handleSaveSessionEdit}
      />
    </div>
  );
};

export default Index;
