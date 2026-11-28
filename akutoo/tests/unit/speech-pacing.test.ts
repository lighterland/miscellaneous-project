import {expect,it} from 'vitest';
import {speechPlan} from '../../src/audio/speech-pacing';
it('does not repeat the same sentence when saving or noisy tracking toggles',()=>{
 const history=new Map([['left',1000]]);
 expect(speechPlan('left',5000,1000,history)).toBeNull();
 expect(speechPlan('front',2000,1000,history)).toBe(5000);
 expect(speechPlan('right',9000,1000,history)).toBe(800);
 expect(speechPlan('left',32000,9000,history)).toBe(800);
});
