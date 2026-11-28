import {expect,it,vi} from 'vitest';
import {haptic} from '../../src/audio/haptics';
it('reports API rejection instead of implying the phone vibrated',()=>{
 expect(haptic('saved',{vibrate:()=>false})).toBe('rejected');
 expect(haptic('saved',{})).toBe('unavailable');
 expect(haptic('saved',{vibrate:()=>true})).toBe('requested');
});
it('uses distinct short cues and tolerates unsupported or denied vibration',()=>{
 const vibrate=vi.fn(()=>true);haptic('saved',{vibrate});expect(vibrate).toHaveBeenCalledWith(60);
 haptic('return',{vibrate});expect(vibrate).toHaveBeenLastCalledWith([45,90,45]);
 expect(()=>haptic('saved',{})).not.toThrow();expect(()=>haptic('saved',{vibrate:()=>{throw Error('denied');}})).not.toThrow();
});
