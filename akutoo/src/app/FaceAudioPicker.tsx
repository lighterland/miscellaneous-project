import {useEffect,useRef,useState} from 'react';
import {createFacePlayer} from '../audio/face-player';
import type {GuidanceAudioMode} from '../audio/player';
import {s} from '../i18n/strings.en';
import {recordedVoiceAvailable} from '../audio/recorded-clips';

export function FaceAudioPicker({value,onChange,disabled}:{value:GuidanceAudioMode;onChange:(value:GuidanceAudioMode)=>void;disabled:boolean}){
 const [error,setError]=useState(false),player=useRef<ReturnType<typeof createFacePlayer>|null>(null);
 useEffect(()=>()=>{player.current?.close();player.current=null;},[]);
 async function preview(){setError(false);player.current??=createFacePlayer(()=>setError(true));await player.current.enable();await player.current.speak('scan.welcome',s.scanWelcome,'recorded',null);}
 return <div className="face-audio-picker"><label className="field">{s.audioMode}<select disabled={disabled} value={value} onChange={event=>{player.current?.cancel();onChange(event.target.value as GuidanceAudioMode);}}><option value="recorded" disabled={!recordedVoiceAvailable}>{s.recordedGuidance}</option><option value="device">{s.deviceGuidance}</option></select></label><p>{recordedVoiceAvailable?s.recordedHelp:s.recordedPending}</p>{value==='recorded'&&recordedVoiceAvailable&&<button className="secondary" disabled={disabled} onClick={()=>void preview()}>{s.recordedPreview}</button>}{error&&<p role="status">{s.guidanceAudioUnavailable}</p>}</div>;
}
