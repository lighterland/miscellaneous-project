import type {Progress} from '../session/progress';
import {supplementStatus,type Supplement} from '../session/supplements';
import {s} from '../i18n/strings.en';

export function SupplementOptions({progress,busy,onChoose,onReview}:{progress:Progress;busy:boolean;onChoose:(kind:Supplement)=>void;onReview:()=>void}){
 const labels={smile:s.addSmile,gaze:s.addEyes,expressions:s.moreExpressions};
 return <div className="supplement-options">{(['smile','gaze','expressions'] as const).map(kind=>{
  const status=supplementStatus(progress,kind);
  if(status.state==='complete')return <p className="supplement-saved" key={kind}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>{s.supplementSaved[kind]}</p>;
  if(status.state==='review')return <div className="supplement-review" key={kind}><p>{s.supplementMissing(kind,status.skipped)}</p><button className="quiet" disabled={busy} onClick={onReview}>{s.supplementReview[kind]}</button></div>;
  return <button key={kind} className="quiet" disabled={busy} onClick={()=>onChoose(kind)}>{status.state==='continue'?s.supplementContinue[kind]:labels[kind]}</button>;
 })}</div>;
}
