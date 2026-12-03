import { describe, expect, it } from 'vitest';
import type { ActivitySession } from '@/types/hobby';
import { plural } from '@/lib/utils';
import { calculateStreak, dayKey, formatDayDistance, getLastSession, isCompletedSession } from './stats';

// Quinta-feira, 3 de dezembro de 2026.
const TODAY = new Date(2026, 11, 3, 15, 0);

let seq = 0;
function session(date: string, overrides: Partial<ActivitySession> = {}): ActivitySession {
  const [y, m, d] = date.split('-').map(Number);
  return {
    id: `s${++seq}`,
    hobbyId: 'h1',
    date: new Date(y, m - 1, d, 20, 0),
    durationMinutes: 30,
    createdAt: new Date(y, m - 1, d, 20, 0),
    ...overrides,
  };
}

const daily = { id: 'h1', routineDays: undefined };
const monWed = { id: 'h1', routineDays: [1, 3] };

describe('dayKey', () => {
  it('usa o dia local, ignorando o horário', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('isCompletedSession', () => {
  it('conclui só com minutos registrados', () => {
    expect(isCompletedSession({ durationMinutes: 20 })).toBe(true);
    expect(isCompletedSession({ durationMinutes: 0 })).toBe(false);
    expect(isCompletedSession({})).toBe(false);
  });

  it('sessão marcada como planejada não conta', () => {
    expect(isCompletedSession({ isPlanned: true })).toBe(false);
    expect(isCompletedSession({ isPlanned: true, durationMinutes: 20 })).toBe(false);
  });
});

describe('calculateStreak sem dias de rotina', () => {
  it('é zero sem sessões', () => {
    expect(calculateStreak(daily, [], TODAY)).toBe(0);
  });

  it('conta dias consecutivos até hoje', () => {
    const sessions = ['2026-12-01', '2026-12-02', '2026-12-03'].map((d) => session(d));
    expect(calculateStreak(daily, sessions, TODAY)).toBe(3);
  });

  it('não quebra se hoje ainda não foi praticado', () => {
    const sessions = ['2026-12-01', '2026-12-02'].map((d) => session(d));
    expect(calculateStreak(daily, sessions, TODAY)).toBe(2);
  });

  it('quebra num dia sem prática', () => {
    const sessions = ['2026-11-29', '2026-12-01', '2026-12-02'].map((d) => session(d));
    expect(calculateStreak(daily, sessions, TODAY)).toBe(2);
  });

  it('conta várias sessões no mesmo dia como um dia só', () => {
    const sessions = [session('2026-12-02'), session('2026-12-02'), session('2026-12-03')];
    expect(calculateStreak(daily, sessions, TODAY)).toBe(2);
  });

  it('não conta dias só planejados', () => {
    const sessions = [
      session('2026-12-01'),
      session('2026-12-02', { isPlanned: true, durationMinutes: undefined }),
      session('2026-12-03'),
    ];
    expect(calculateStreak(daily, sessions, TODAY)).toBe(1);
  });

  it('ignora sessões de outros hobbies', () => {
    const sessions = [session('2026-12-02'), session('2026-12-03', { hobbyId: 'outro' })];
    expect(calculateStreak(daily, sessions, TODAY)).toBe(1);
  });
});

describe('calculateStreak com dias de rotina (seg e qua)', () => {
  it('não quebra nos dias fora da rotina', () => {
    const sessions = ['2026-11-23', '2026-11-25', '2026-11-30', '2026-12-02'].map((d) => session(d));
    expect(calculateStreak(monWed, sessions, TODAY)).toBe(4);
  });

  it('quebra quando falta um dia da rotina', () => {
    // Faltou na segunda, 30/11.
    const sessions = ['2026-11-23', '2026-11-25', '2026-12-02'].map((d) => session(d));
    expect(calculateStreak(monWed, sessions, TODAY)).toBe(1);
  });

  it('soma prática extra fora da rotina', () => {
    const sessions = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'].map((d) => session(d));
    expect(calculateStreak(monWed, sessions, TODAY)).toBe(4);
  });

  it('é zero quando o último dia da rotina passou sem prática', () => {
    // Quarta, 02/12, ficou sem prática.
    const sessions = ['2026-11-25', '2026-11-30'].map((d) => session(d));
    expect(calculateStreak(monWed, sessions, TODAY)).toBe(0);
  });
});

describe('getLastSession', () => {
  it('é nulo sem sessões', () => {
    expect(getLastSession([])).toBeNull();
  });

  it('usa a data da atividade, não a data do registro', () => {
    const ontem = session('2026-12-02', { createdAt: new Date(2026, 11, 3, 14, 0) });
    const hoje = session('2026-12-03', { createdAt: new Date(2026, 11, 3, 9, 0) });
    expect(getLastSession([hoje, ontem])).toBe(hoje);
  });

  it('desempata pela data do registro', () => {
    const a = session('2026-12-03', { createdAt: new Date(2026, 11, 3, 9, 0) });
    const b = session('2026-12-03', { createdAt: new Date(2026, 11, 3, 10, 0) });
    expect(getLastSession([b, a])).toBe(b);
  });

  it('não altera a ordem da lista recebida', () => {
    const list = [session('2026-12-01'), session('2026-12-03'), session('2026-12-02')];
    const ids = list.map((s) => s.id);
    getLastSession(list);
    expect(list.map((s) => s.id)).toEqual(ids);
  });
});

describe('formatDayDistance', () => {
  it('compara dias de calendário, não horas', () => {
    expect(formatDayDistance(new Date(2026, 11, 3, 0, 0), TODAY)).toBe('hoje');
    expect(formatDayDistance(new Date(2026, 11, 2, 23, 59), TODAY)).toBe('ontem');
    expect(formatDayDistance(new Date(2026, 10, 30), TODAY)).toBe('há 3 dias');
  });

  it('atravessa a mudança de horário de verão', () => {
    expect(formatDayDistance(new Date(2026, 2, 1), new Date(2026, 2, 31))).toBe('há 30 dias');
  });

  it('trata datas futuras', () => {
    expect(formatDayDistance(new Date(2026, 11, 4), TODAY)).toBe('amanhã');
    expect(formatDayDistance(new Date(2026, 11, 6), TODAY)).toBe('em 3 dias');
  });
});

describe('plural', () => {
  it('usa o singular só para 1', () => {
    expect(plural(1, 'dia', 'dias')).toBe('1 dia');
    expect(plural(0, 'dia', 'dias')).toBe('0 dias');
    expect(plural(2, 'sessão', 'sessões')).toBe('2 sessões');
  });
});
