import { describe, expect, it } from 'vitest';
import { freshProgress, parseProgress } from '../../src/guide/progress';
import { shots } from '../../src/guide/plan';

describe('photo guide saved progress', () => {
  it('recovers from corrupt, missing and unsupported saved data', () => {
    for (const raw of [null, '{broken', 'null', '[]', '{"version":2}']) expect(parseProgress(raw)).toEqual(freshProgress());
  });
  it('restores valid progress while dropping stale IDs and duplicate marks', () => {
    expect(parseProgress(JSON.stringify({ version: 1, stage: 'review', shotId: 'wide-3', completed: ['front-1', 'removed', 'front-1', 4], checks: ['sharp', 'sharp', 'unknown'] }))).toEqual({ version: 1, stage: 'review', shotId: 'wide-3', completed: ['front-1'], checks: ['sharp'] });
    expect(parseProgress('{"version":1,"stage":"removed","shotId":"missing"}')).toEqual(freshProgress());
  });
  it('keeps a stable 24-shot list with the agreed group coverage', () => {
    expect(new Set(shots.map(shot => shot.id)).size).toBe(24);
    expect(Object.fromEntries([...new Set(shots.map(shot => shot.group))].map(group => [group, shots.filter(shot => shot.group === group).length]))).toEqual({ Front: 6, 'Three-quarter': 6, 'Side views': 4, 'Wider views': 4, Variety: 4 });
    expect(shots.filter(shot => shot.framing === 'full').length).toBeGreaterThan(0);
  });
});
