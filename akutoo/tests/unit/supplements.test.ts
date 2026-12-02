import {expect,it} from 'vitest';
import {freshProgress,acceptSlot,advanceSlot} from '../../src/session/progress';
import {startSupplement,finishSupplement,selectExpressionShot,supplementStatus,supplementIds} from '../../src/session/supplements';
import {shots} from '../../src/session/shotlist';
const index=(id:string)=>shots.findIndex(s=>s.id===id);
it('distinguishes actionable additions from completed and deferred results after reload',()=>{
 const p=freshProgress(123);p.attempts.prompts=9;p.attempts.slotAttempts=2;
 expect(supplementStatus(p,'gaze').state).toBe('new');
 const partial={...p,completed:['gaze-left'],savedIds:['saved-left']};
 expect(supplementStatus(partial,'gaze')).toMatchObject({state:'continue',saved:1,available:3,skipped:0});
 const deferred={...partial,missed:['gaze-right','gaze-up','gaze-down']};
 expect(supplementStatus(JSON.parse(JSON.stringify(deferred)),'gaze')).toMatchObject({state:'review',saved:1,available:0,skipped:3});
 expect(startSupplement(deferred,'gaze')).toBe(deferred);
 const done={...p,completed:supplementIds('gaze')};
 expect(supplementStatus(done,'gaze').state).toBe('complete');
 expect(startSupplement(done,'gaze')).toBe(done);
 expect(p.attempts).toMatchObject({prompts:9,slotAttempts:2,startedAt:123});
});
it('one saved natural smile completes its menu and reopening an active addition preserves attempts',()=>{
 const p={...freshProgress(123),completed:['expression-toothy-smile']};
 expect(supplementStatus(p,'smile').state).toBe('complete');
 expect(startSupplement(p,'smile')).toBe(p);
 const active=startSupplement(freshProgress(123),'gaze');active.attempts.slotAttempts=2;
 expect(startSupplement(active,'gaze')).toBe(active);
 expect(active.attempts.slotAttempts).toBe(2);
 // A candidate that has not been durably saved must not count as complete.
 expect(supplementStatus(freshProgress(123),'smile').saved).toBe(0);
});
it('offers a natural smile without requiring smirks or a rigid smile subtype',()=>{
 const p=startSupplement(freshProgress(0),'smile');
 const chosen=selectExpressionShot(p,{yaw:0,pitch:0,roll:0},{mouthSmileLeft:.7,mouthSmileRight:.7,jawOpen:.2,browInnerUp:0});
 expect(chosen).toBe(index('expression-toothy-smile'));
 const next=acceptSlot({...p,index:chosen!},'photo');
 expect(next.guidedScan?.group).toBe('summary');
 expect(next.completed).toEqual(['expression-toothy-smile']);
 expect(next.completed).not.toContain('expression-smirk');
});
it('does not reopen attempted or deferred slots and preserves the session budget',()=>{
 const p={...freshProgress(123),missed:['gaze-up'],skipped:{'gaze-up':'uncomfortable'}};p.attempts.prompts=9;
 const next=startSupplement(p,'gaze');
 expect(next.missed).toContain('gaze-up');expect(next.attempts.prompts).toBe(9);
 const done=finishSupplement(next);expect(done.completed).toEqual([]);expect(done.skipped['gaze-up']).toBe('uncomfortable');
 expect(done.attempts.startedAt).toBe(123);
});
it('rejects missing expression evidence and completes only after actual saved photos',()=>{
 const p=startSupplement(freshProgress(0),'smile');
 expect(selectExpressionShot(p,{yaw:0,pitch:0,roll:0},{})).toBeNull();
 const skipped=advanceSlot(p,'later');expect(skipped.completed).toEqual([]);
 expect(skipped.guidedScan?.group).toBe('summary');
});
