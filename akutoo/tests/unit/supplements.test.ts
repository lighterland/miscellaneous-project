import {expect,it} from 'vitest';
import {freshProgress,acceptSlot,advanceSlot} from '../../src/session/progress';
import {startSupplement,finishSupplement,selectExpressionShot} from '../../src/session/supplements';
import {shots} from '../../src/session/shotlist';
const index=(id:string)=>shots.findIndex(s=>s.id===id);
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
