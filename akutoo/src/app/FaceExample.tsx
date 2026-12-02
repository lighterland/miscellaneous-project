import {useState,type ReactNode} from 'react';
import type {Shot} from '../session/shotlist';
import {faceExample} from '../capture/face-example';
import {s} from '../i18n/strings.en';

export function FaceExample({shot,mirror,fallback,instruction}:{shot:Shot|undefined;mirror:boolean;fallback?:ReactNode;instruction?:string}){
 const example=faceExample(shot),[failed,setFailed]=useState<string|null>(null);
 if(!example)return <>{fallback}</>;
 return <div className="face-example" data-example-id={example.id}>
  {failed===example.id?<div className="face-example-fallback">{fallback}<p>{instruction??s.shotInstruction(shot!)}</p></div>:<img key={example.id} src={example.src} alt={example.alt} className={mirror?'mirror':undefined} width="480" height="480" onError={()=>setFailed(example.id)}/>}
  <span>{s.faceExample}</span>
 </div>;
}
