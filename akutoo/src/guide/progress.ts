import { reviewChecks, shots } from './plan';
export const progressKey = 'akutoo.photo-guide.v1';
export interface GuideProgress { version: 1; stage: 'prepare' | 'photos' | 'review'; shotId: string; completed: string[]; checks: string[]; }
export const freshProgress = (): GuideProgress => ({ version: 1, stage: 'prepare', shotId: shots[0].id, completed: [], checks: [] });
export function parseProgress(raw: string | null): GuideProgress {
  if (!raw) return freshProgress();
  try {
    const value = JSON.parse(raw);
    if (!value || value.version !== 1) return freshProgress();
    const uniqueKnown = (items: unknown, known: string[]) => Array.isArray(items) ? [...new Set(items.filter((id): id is string => typeof id === 'string' && known.includes(id)))] : [];
    return { version: 1, stage: ['prepare', 'photos', 'review'].includes(value.stage) ? value.stage : 'prepare',
      shotId: shots.some(shot => shot.id === value.shotId) ? value.shotId : shots[0].id,
      completed: uniqueKnown(value.completed, shots.map(shot => shot.id)), checks: uniqueKnown(value.checks, reviewChecks.map(check => check.id)) };
  } catch { return freshProgress(); }
}
export function toggleItem(items: string[], id: string) { return items.includes(id) ? items.filter(item => item !== id) : [...items, id]; }
