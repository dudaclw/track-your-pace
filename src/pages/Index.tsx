import { useState } from 'react';
import { useHobbies } from '@/hooks/useHobbies';
import { Hobby, HobbyType, hobbyTypeLabels } from '@/types/hobby';
import { Header } from '@/components/layout/Header';
import { HobbyCard } from '@/components/hobby/HobbyCard';
import { HobbyForm } from '@/components/hobby/HobbyForm';
import { ActivityForm } from '@/components/activity/ActivityForm';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { PeriodOverview } from '@/components/dashboard/PeriodOverview';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { WeeklyPlanningView } from '@/components/dashboard/WeeklyPlanningView';
import { RoutineProgress } from '@/components/dashboard/RoutineProgress';
import { Clock, Target, Flame, Layers, LayoutGrid, CalendarCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
    deleteSessionsByDay,
    getHobbyStats,
    getStreak,
    getTotalStats,
  } = useHobbies();

  const [hobbyFormOpen, setHobbyFormOpen] = useState(false);
  const [activityFormOpen, setActivityFormOpen] = useState(false);
  const [editingHobby, setEditingHobby] = useState<Hobby | null>(null);
  const [selectedHobbyId, setSelectedHobbyId] = useState<string | null>(null);
  const [hobbyTypeFilter, setHobbyTypeFilter] = useState<HobbyType | 'all'>('all');
  const [statsPeriod, setStatsPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('week');

  const getPeriodDays = () => {
    switch (statsPeriod) {
      case 'week': return 7;
      case 'month': return 30;
      case 'quarter': return 90;
      case 'year': return 365;
    }
  };

  const getPeriodLabel = () => {
    switch (statsPeriod) {
      case 'week': return 'esta semana';
      case 'month': return 'este mês';
      case 'quarter': return 'este trimestre';
      case 'year': return 'este ano';
    }
  };

  const stats = getTotalStats(getPeriodDays());
  
  const filteredHobbies = hobbyTypeFilter === 'all' 
    ? hobbies 
    : hobbies.filter(h => h.type === hobbyTypeFilter);
  
  const formatTotalTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  const handleSaveHobby = (hobbyData: Omit<Hobby, 'id' | 'createdAt'>) => {
    if (editingHobby) {
      updateHobby(editingHobby.id, hobbyData);
      toast({
        title: 'Hobby atualizado!',
        description: `"${hobbyData.name}" foi atualizado com sucesso.`,
      });
    } else {
      addHobby(hobbyData);
      toast({
        title: 'Hobby criado!',
        description: `"${hobbyData.name}" foi adicionado à sua lista.`,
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

  const handleLogActivity = (hobbyId: string) => {
    setSelectedHobbyId(hobbyId);
    setActivityFormOpen(true);
  };

  const handleSaveActivity = (activityData: Parameters<typeof addSession>[0]) => {
    addSession(activityData);
    const hobby = hobbies.find((h) => h.id === activityData.hobbyId);
    toast({
      title: 'Atividade registrada! 🎉',
      description: hobby
        ? `${activityData.durationMinutes} minutos de "${hobby.name}"`
        : 'Sessão registrada com sucesso.',
    });
    setSelectedHobbyId(null);
  };

  const handleToggleDay = (hobbyId: string, date: Date, completed: boolean) => {
    if (completed) {
      // Add a quick session (30 min default)
      addSession({
        hobbyId,
        date,
        durationMinutes: 30,
        sessionType: 'deep-focus',
      });
    } else {
      // Remove sessions from that day
      deleteSessionsByDay(hobbyId, date);
    }
  };

  const longestStreak = hobbies.reduce((max, hobby) => {
    const streak = getStreak(hobby.id);
    return streak > max ? streak : max;
  }, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAddHobby={() => {
          setEditingHobby(null);
          setHobbyFormOpen(true);
        }}
        onAddActivity={() => {
          setSelectedHobbyId(null);
          setActivityFormOpen(true);
        }}
      />

      <main className="container py-6 space-y-6">
        {hobbies.length === 0 ? (
          <EmptyState onAddHobby={() => setHobbyFormOpen(true)} />
        ) : (
          <Tabs defaultValue="checklist" className="space-y-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="checklist" className="gap-2">
                <CalendarCheck className="h-4 w-4" />
                Acompanhamento
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="gap-2">
                <LayoutGrid className="h-4 w-4" />
                Dashboard
              </TabsTrigger>
            </TabsList>

            {/* Checklist View - Main practical view */}
            <TabsContent value="checklist" className="space-y-6 animate-fade-in">
              <WeeklyPlanningView
                hobbies={hobbies}
                sessions={sessions}
                onToggleDay={handleToggleDay}
              />
              <RoutineProgress
                hobbies={hobbies}
                sessions={sessions}
                getStreak={getStreak}
              />
            </TabsContent>

            {/* Dashboard View - Detailed analytics */}
            <TabsContent value="dashboard" className="space-y-6 animate-fade-in">
              {/* Period Selector */}
              <div className="flex justify-end">
                <Select value={statsPeriod} onValueChange={(v) => setStatsPeriod(v as typeof statsPeriod)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Semana</SelectItem>
                    <SelectItem value="month">Mês</SelectItem>
                    <SelectItem value="quarter">Trimestre</SelectItem>
                    <SelectItem value="year">Ano</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="Tempo Total"
                  value={formatTotalTime(stats.totalMinutes)}
                  subtitle={getPeriodLabel()}
                  icon={<Clock className="h-5 w-5" />}
                />
                <StatsCard
                  title="Sessões"
                  value={stats.totalSessions}
                  subtitle={getPeriodLabel()}
                  icon={<Target className="h-5 w-5" />}
                />
                <StatsCard
                  title="Maior Streak"
                  value={`${longestStreak} dias`}
                  subtitle="consecutivos"
                  icon={<Flame className="h-5 w-5" />}
                />
                <StatsCard
                  title="Hobbies Ativos"
                  value={stats.activeHobbies}
                  subtitle={`de ${hobbies.length} total`}
                  icon={<Layers className="h-5 w-5" />}
                />
              </div>

              {/* Period Overview & Recent Activity */}
              <div className="grid lg:grid-cols-2 gap-6">
                <PeriodOverview hobbies={hobbies} sessions={sessions} period={statsPeriod} />
                <RecentActivity sessions={sessions} hobbies={hobbies} />
              </div>

              {/* Hobbies Grid */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                  <h2 className="font-display text-xl font-semibold">Meus Hobbies</h2>
                  <Select value={hobbyTypeFilter} onValueChange={(v) => setHobbyTypeFilter(v as HobbyType | 'all')}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {Object.entries(hobbyTypeLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredHobbies.map((hobby, index) => {
                    const { totalMinutes, sessionCount } = getHobbyStats(hobby.id, getPeriodDays());
                    const streak = getStreak(hobby.id);

                    return (
                      <div
                        key={hobby.id}
                        className="animate-scale-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <HobbyCard
                          hobby={hobby}
                          streak={streak}
                          totalMinutes={totalMinutes}
                          sessionCount={sessionCount}
                          onEdit={handleEditHobby}
                          onDelete={handleDeleteHobby}
                          onToggleActive={handleToggleActive}
                          onLogActivity={handleLogActivity}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>

      <HobbyForm
        open={hobbyFormOpen}
        onOpenChange={(open) => {
          setHobbyFormOpen(open);
          if (!open) setEditingHobby(null);
        }}
        hobby={editingHobby}
        onSave={handleSaveHobby}
      />

      <ActivityForm
        open={activityFormOpen}
        onOpenChange={(open) => {
          setActivityFormOpen(open);
          if (!open) setSelectedHobbyId(null);
        }}
        hobbies={hobbies}
        selectedHobbyId={selectedHobbyId}
        onSave={handleSaveActivity}
      />
    </div>
  );
};

export default Index;
