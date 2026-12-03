import type { ActivitySession, Hobby } from '@/types/hobby';

// Limite de segurança para a busca de dias consecutivos.
const MAX_STREAK_DAYS = 3650;

/**
 * Regra única de atividade concluída: tem minutos registrados e não está só planejada.
 * Marcar um dia no Diário cria uma sessão planejada; ela conta quando ganha um tempo.
 */
export function isCompletedSession(session: Pick<ActivitySession, 'durationMinutes' | 'isPlanned'>): boolean {
  return !session.isPlanned && (session.durationMinutes ?? 0) > 0;
}

/** Chave do dia no fuso local (AAAA-MM-DD), para comparar datas sem horário. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Sequência atual de um hobby, em dias praticados.
 *
 * - Sem dias de rotina, todo dia conta: um dia sem prática quebra a sequência.
 * - Com dias de rotina, só faltar num dia da rotina quebra a sequência.
 *   Praticar fora da rotina soma, mas não praticar fora dela não pesa.
 * - Hoje ainda está em andamento: não ter praticado hoje não quebra nada.
 * - Só contam sessões concluídas (ver isCompletedSession).
 */
export function calculateStreak(
  hobby: Pick<Hobby, 'id' | 'routineDays'>,
  sessions: ActivitySession[],
  today: Date = new Date(),
): number {
  const practicedDays = new Set(
    sessions
      .filter((s) => s.hobbyId === hobby.id && isCompletedSession(s))
      .map((s) => dayKey(new Date(s.date))),
  );
  if (practicedDays.size === 0) return 0;

  const routine = hobby.routineDays?.length ? new Set(hobby.routineDays) : null;
  const isRoutineDay = (date: Date) => (routine ? routine.has(date.getDay()) : true);

  const cursor = new Date(today);
  cursor.setHours(0, 0, 0, 0);
  const todayKey = dayKey(cursor);

  let streak = 0;
  for (let i = 0; i < MAX_STREAK_DAYS; i++) {
    const key = dayKey(cursor);
    if (practicedDays.has(key)) {
      streak++;
      practicedDays.delete(key);
      if (practicedDays.size === 0) break;
    } else if (isRoutineDay(cursor) && key !== todayKey) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/** Sessão mais recente pela data da atividade (não pela data do registro). Não altera a lista. */
export function getLastSession(sessions: ActivitySession[]): ActivitySession | null {
  let latest: ActivitySession | null = null;
  for (const s of sessions) {
    if (!latest) {
      latest = s;
      continue;
    }
    const diff = new Date(s.date).getTime() - new Date(latest.date).getTime();
    const tie = diff === 0 && new Date(s.createdAt).getTime() > new Date(latest.createdAt).getTime();
    if (diff > 0 || tie) latest = s;
  }
  return latest;
}

/** Distância em dias de calendário até hoje: "hoje", "ontem", "há N dias" ou "amanhã"/"em N dias". */
export function formatDayDistance(date: Date, today: Date = new Date()): string {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const base = new Date(today);
  base.setHours(0, 0, 0, 0);
  const days = Math.round((base.getTime() - day.getTime()) / 86_400_000);

  if (days === 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days === -1) return 'amanhã';
  return days > 0 ? `há ${days} dias` : `em ${-days} dias`;
}
