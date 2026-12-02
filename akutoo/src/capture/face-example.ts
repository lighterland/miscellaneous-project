import type {Shot} from '../session/shotlist';
import {s} from '../i18n/strings.en';

export function faceExample(shot:Shot|undefined){
 if(!shot||shot.detail||shot.context)return null;
 let id='front';let label:string=s.examplePoses.front;
 if(shot.direction){id=`gaze-${shot.direction}`;label=s.shotInstruction(shot);}
 else if(shot.stage===3&&shot.expression!=='neutral'){id=`expression-${shot.expression}`;label=s.shotInstruction(shot);}
 else if(shot.pitch){id=shot.pitch<0?'chin-up':'chin-down';label=shot.pitch<0?s.examplePoses.up:s.examplePoses.down;}
 else if(shot.yaw){const turn=Math.abs(shot.yaw),level=turn<=15?'near':turn<=45?'quarter':turn<=75?'side':'profile';id=`turn-${shot.yaw<0?'left':'right'}-${level}`;label=s.faceTurnExample(s.examplePoses[level],shot.yaw<0);}
 return {id,src:`${import.meta.env.BASE_URL}guidance/face/${id}.webp`,alt:s.faceExampleAlt(label)};
}
