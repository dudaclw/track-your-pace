import { useState, useEffect } from 'react';
import { Hobby, ActivitySession } from '@/types/hobby';

const HOBBIES_KEY = 'hobby-tracker-hobbies';
const SESSIONS_KEY = 'hobby-tracker-sessions';

export function useHobbies() {
  const [hobbies, setHobbies] = useState<Hobby[]>([]);
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedHobbies = localStorage.getItem(HOBBIES_KEY);
    const storedSessions = localStorage.getItem(SESSIONS_KEY);
    
    if (storedHobbies) {
      const parsed = JSON.parse(storedHobbies);
      setHobbies(parsed.map((h: Hobby) => ({ ...h, createdAt: new Date(h.createdAt) })));
    }
    
    if (storedSessions) {
      const parsed = JSON.parse(storedSessions);
      setSessions(parsed.map((s: ActivitySession) => ({ 
        ...s, 
        date: new Date(s.date),
        createdAt: new Date(s.createdAt) 
      })));
    }
    
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(HOBBIES_KEY, JSON.stringify(hobbies));
    }
  }, [hobbies, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    }
  }, [sessions, isLoading]);

  const addHobby = (hobby: Omit<Hobby, 'id' | 'createdAt'>) => {
    const newHobby: Hobby = {
      ...hobby,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setHobbies((prev) => [...prev, newHobby]);
    return newHobby;
  };

  const updateHobby = (id: string, updates: Partial<Hobby>) => {
    setHobbies((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...updates } : h))
    );
  };

  const deleteHobby = (id: string) => {
    setHobbies((prev) => prev.filter((h) => h.id !== id));
    setSessions((prev) => prev.filter((s) => s.hobbyId !== id));
  };

  const addSession = (session: Omit<ActivitySession, 'id' | 'createdAt'>) => {
    const newSession: ActivitySession = {
      ...session,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setSessions((prev) => [...prev, newSession]);
    return newSession;
  };

  const updateSession = (id: string, updates: Partial<ActivitySession>) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const deleteSessionsByDay = (hobbyId: string, date: Date) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    setSessions((prev) =>
      prev.filter((s) => {
        if (s.hobbyId !== hobbyId) return true;
        const sessionDate = new Date(s.date);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() !== targetDate.getTime();
      })
    );
  };

  const getHobbyStats = (hobbyId: string, days: number = 7) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const relevantSessions = sessions.filter(
      (s) => s.hobbyId === hobbyId && new Date(s.date) >= startDate
    );
    
    const totalMinutes = relevantSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const sessionCount = relevantSessions.length;
    
    return { totalMinutes, sessionCount };
  };

  const getStreak = (hobbyId: string) => {
    const hobby = hobbies.find((h) => h.id === hobbyId);
    if (!hobby) return 0;

    const sortedSessions = sessions
      .filter((s) => s.hobbyId === hobbyId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sortedSessions.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const hasSession = sortedSessions.some((s) => {
        const sessionDate = new Date(s.date);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() === currentDate.getTime();
      });

      if (hasSession) {
        streak++;
      } else if (i > 0) {
        break;
      }

      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  };

  const getTotalStats = (days: number = 7) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const relevantSessions = sessions.filter(s => new Date(s.date) >= startDate);
    const totalMinutes = relevantSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const totalSessions = relevantSessions.length;
    const activeHobbies = hobbies.filter((h) => h.isActive).length;
    
    return { totalMinutes, totalSessions, activeHobbies };
  };

  return {
    hobbies,
    sessions,
    isLoading,
    addHobby,
    updateHobby,
    deleteHobby,
    addSession,
    updateSession,
    deleteSession,
    deleteSessionsByDay,
    getHobbyStats,
    getStreak,
    getTotalStats,
  };
}
