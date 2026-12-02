import {it,expect} from 'vitest';
import {faceExample} from '../../src/capture/face-example';
import {shots} from '../../src/session/shotlist';
it('maps all measured head bins to illustrative categories without changing capture targets',()=>{
 const examples=new Set(shots.filter(shot=>shot.stage<=2).map(shot=>faceExample(shot)?.id));
 expect(examples.size).toBe(11);
 expect(faceExample(shots.find(shot=>shot.id==='turn--15'))?.id).toBe('turn-left-near');
 expect(faceExample(shots.find(shot=>shot.id==='turn--45'))?.id).toBe('turn-left-quarter');
 expect(faceExample(shots.find(shot=>shot.id==='turn-75'))?.id).toBe('turn-right-side');
 expect(faceExample(shots.find(shot=>shot.id==='turn-90'))?.id).toBe('turn-right-profile');
 for(const shot of shots.filter(shot=>shot.stage<=2))expect(faceExample(shot)?.alt).not.toContain('Pause when green');
});
it('uses eye direction without turning the head, and neutral shares the front image',()=>{
 for(const direction of ['left','right','up','down'])expect(faceExample(shots.find(shot=>shot.id===`gaze-${direction}`))?.id).toBe(`gaze-${direction}`);
 expect(faceExample(shots.find(shot=>shot.id==='expression-neutral'))?.id).toBe('front');
 expect(faceExample(shots.find(shot=>shot.id==='expression-smirk'))?.id).toBe('expression-smirk');
 expect(faceExample(undefined)).toBeNull();
});
