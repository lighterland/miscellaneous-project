import {BrowserAudioBackend,GuidancePlayer} from './player';
import {recordedClips} from './recorded-clips';
import {speakGuidance} from './guidance';

export function createFacePlayer(onError:()=>void){
 return new GuidancePlayer(recordedClips,new BrowserAudioBackend(),{
  speak:speakGuidance,
  cancel:()=>{if('speechSynthesis' in window)speechSynthesis.cancel();},
  isSpeaking:()=>('speechSynthesis' in window)&&speechSynthesis.speaking,
 },onError);
}
