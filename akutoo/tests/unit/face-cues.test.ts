import {it,expect} from 'vitest';
import {faceCueId,faceCues} from '../../src/audio/face-cues';
import {s} from '../../src/i18n/strings.en';
it('resolves both scan completion messages and every dynamic face instruction',()=>{
 const spoken=[...Object.values(s.scanCues),...Object.values(s.poseCues),...Object.values(s.fix),...(['left','right','up','down']as const).map(s.gazeLook),...[-90,0,90].map(s.handsFreeTurn),s.handsFreeReturn,s.handsFreeHold,s.calibrating,s.sessionComplete];
 for(const text of spoken)expect(faceCueId(text),text).toBeDefined();
 expect(faceCues[faceCueId(s.scanCues.complete)!]).toBe(s.scanCues.complete);
 expect(faceCues[faceCueId(s.sessionComplete)!]).toBe(s.sessionComplete);
});
