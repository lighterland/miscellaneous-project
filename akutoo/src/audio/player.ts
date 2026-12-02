export type GuidanceAudioMode='recorded'|'device';
export interface AudioBackend {
 enable:()=>Promise<void>;
 play:(url:string,events:{ended:()=>void;error:()=>void;active:()=>boolean})=>Promise<()=>void>;
 close?:()=>void;
}
interface DeviceSpeech {speak:(text:string,uri:string|null)=>void;cancel:()=>void;isSpeaking:()=>boolean;}

export class GuidancePlayer {
 private generation=0;
 private playing=false;
 private enabled=false;
 private enabling?:Promise<void>;
 private enableGeneration=0;
 private stop?:()=>void;
 private mode:GuidanceAudioMode='recorded';
 constructor(private clips:Readonly<Record<string,string>>,private backend:AudioBackend,private device:DeviceSpeech,private error:()=>void){}
 enable(){const generation=++this.enableGeneration;this.enabled=false;this.enabling=this.backend.enable().then(()=>{if(generation===this.enableGeneration)this.enabled=true;},()=>{if(generation===this.enableGeneration){this.enabled=false;this.error();}});return this.enabling;}
 isSpeaking(){return this.playing||(this.mode==='device'&&this.device.isSpeaking());}
 cancel(){this.generation++;this.stop?.();this.stop=undefined;this.playing=false;this.device.cancel();}
 async speak(id:string,text:string,mode:GuidanceAudioMode,uri:string|null){
  this.cancel();this.mode=mode;const generation=this.generation;
  if(mode==='device'){this.device.speak(text,uri);return;}
  if(!this.clips[id]){this.error();return;}
  if(!this.enabled&&this.enabling)await this.enabling;
  if(generation!==this.generation)return;
  if(!this.enabled){this.error();return;}
  this.playing=true;
  const active=()=>generation===this.generation;
  try{
   const stop=await this.backend.play(this.clips[id],{active,ended:()=>{if(active()){this.playing=false;this.stop=undefined;}},error:()=>{if(active()){this.playing=false;this.error();}}});
   if(active())this.stop=stop;else stop();
  }catch{if(active()){this.playing=false;this.error();}}
 }
 close(){this.cancel();this.enableGeneration++;this.backend.close?.();this.enabled=false;this.enabling=undefined;}
}

// AudioContext is resumed by the Start tap, before any asynchronous asset load.
export class BrowserAudioBackend implements AudioBackend {
 private context?:AudioContext;
 private decoded=new Map<string,Promise<AudioBuffer>>();
 async enable(){this.context??=new AudioContext();await this.context.resume();if(this.context.state!=='running')throw new Error('Audio unavailable');}
 async play(url:string,events:{ended:()=>void;error:()=>void;active:()=>boolean}){
  const context=this.context;if(!context||context.state!=='running')throw new Error('Audio locked');
  let buffer=this.decoded.get(url);
  if(!buffer){buffer=fetch(url).then(response=>{if(!response.ok)throw new Error('Missing audio');return response.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes));this.decoded.set(url,buffer);buffer.catch(()=>this.decoded.delete(url));}
  const decoded=await buffer;if(!events.active())return ()=>{};
  const source=context.createBufferSource();source.buffer=decoded;source.connect(context.destination);source.onended=events.ended;source.start();
  return ()=>{source.onended=null;try{source.stop();}catch{/* Already ended. */}source.disconnect();};
 }
 close(){void this.context?.close().catch(()=>{});this.context=undefined;this.decoded.clear();}
}
