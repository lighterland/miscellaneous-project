import type {Progress} from './progress';
import {shots} from './shotlist';
import {expressionMatch} from '../analysis/expressions';
import type {AnalysisResult} from '../analysis/protocol';
import {nextSlot,resetCause} from './attempts';
export type Supplement='smile'|'gaze'|'expressions';
export function supplementIds(kind:Supplement):string[]{
 return shots.filter(s=>kind==='gaze'?!!s.direction:kind==='smile'?['closed-smile','toothy-smile'].includes(s.expression)&&s.stage===3:s.stage===3).map(s=>s.id);
}
export function supplementStatus(p:Progress,kind:Supplement){
 const ids=supplementIds(kind),saved=ids.filter(id=>p.completed.includes(id)).length;
 const skipped=ids.filter(id=>!p.completed.includes(id)&&p.missed.includes(id)).length;
 const available=ids.length-saved-skipped;
 const state: 'new'|'continue'|'complete'|'review'=(kind==='smile'&&saved>0)||saved===ids.length?'complete':available===0?'review':saved>0||skipped>0?'continue':'new';
 return {state,saved,skipped,available,total:ids.length};
}
export function finishSupplement(p:Progress):Progress {
 const ids=supplementIds(p.supplement??(shots[p.index]?.direction?'gaze':'expressions'));
 const missing=ids.filter(id=>!p.completed.includes(id));
 return {...p,supplement:undefined,index:15,guidedScan:{group:'summary',phase:'front',summaryOf:'primary'},
  missed:[...new Set([...p.missed,...missing])],skipped:{...Object.fromEntries(missing.map(id=>[id,'later'])),...p.skipped},attempts:resetCause(nextSlot(p.attempts))};
}
export function startSupplement(p:Progress,kind:Supplement):Progress {
 const status=supplementStatus(p,kind);
 if(status.state==='complete'||status.state==='review'||p.supplement===kind)return p;
 const old=shots[p.index]?.id;
 const defer=p.attempts.slotAttempts>0&&old&&!p.completed.includes(old)?[old]:[];
 const missingHeads=shots.filter(s=>s.stage<=2&&!p.completed.includes(s.id)).map(s=>s.id);
 const deferred=[...missingHeads,...defer];
 const next:Progress={...p,supplement:kind,guidedScan:{group:'expressions',phase:'front'},revisiting:false,
  missed:[...new Set([...p.missed,...deferred])],skipped:{...Object.fromEntries(deferred.map(id=>[id,'later'])),...p.skipped},attempts:resetCause(nextSlot(p.attempts))};
 return advanceSupplement(next);
}
export function advanceSupplement(p:Progress):Progress {
 if(!p.supplement)return p;
 const ids=supplementIds(p.supplement);
 if(p.supplement==='smile'&&ids.some(id=>p.completed.includes(id)))return finishSupplement(p);
 const index=shots.findIndex(s=>ids.includes(s.id)&&!p.completed.includes(s.id)&&!p.missed.includes(s.id));
 return index<0?finishSupplement(p):{...p,index};
}
export function selectExpressionShot(p:Progress,pose:AnalysisResult['pose'],values:Record<string,number>):number|null {
 if(p.revisiting||shots[p.index]?.stage!==3||!pose||![pose.yaw,pose.pitch,pose.roll].every(Number.isFinite)||Math.abs(pose.yaw)>7||Math.abs(pose.pitch)>7||p.attempts.moveOn||p.attempts.sessionFix)return null;
 if(['mouthSmileLeft','mouthSmileRight','jawOpen','browInnerUp'].some(k=>!Number.isFinite(values[k])||values[k]<0||values[k]>1))return null;
 const ids=p.supplement?supplementIds(p.supplement):[shots[p.index].id];
 const candidates=shots.map((shot,index)=>({shot,index,score:expressionMatch(values,shot.expression)}))
  .filter(({shot,index,score})=>shot.stage===3&&ids.includes(shot.id)&&!p.completed.includes(shot.id)&&!p.missed.includes(shot.id)&&score>=.8&&(p.attempts.slotAttempts===0||index===p.index));
 return candidates.sort((a,b)=>b.score-a.score||Number(b.index===p.index)-Number(a.index===p.index))[0]?.index??null;
}
