import {it,expect,vi} from 'vitest';
import {GuidancePlayer,BrowserAudioBackend,type AudioBackend} from '../../src/audio/player';

function fixture(){
 const stop=vi.fn(),device={speak:vi.fn(),cancel:vi.fn(),isSpeaking:()=>false};
 let callbacks:{ended:()=>void;error:()=>void}|undefined;
 const backend:AudioBackend={enable:vi.fn(async()=>{}),play:vi.fn(async(_url,events)=>{callbacks=events;return stop;})};
 const error=vi.fn(),player=new GuidancePlayer({'scan.front':'./audio/front.mp3','scan.left':'./audio/left.mp3'},backend,device,error);
 return {player,backend,device,stop,error,ended:()=>callbacks?.ended()};
}
it('replaces recorded instructions and cancels on mute, pause or leaving',async()=>{
 const f=fixture();await f.player.enable();await f.player.speak('scan.front','Face forward.','recorded',null);
 expect(f.player.isSpeaking()).toBe(true);
 await f.player.speak('scan.left','Turn left.','recorded',null);expect(f.stop).toHaveBeenCalledOnce();
 f.ended();expect(f.player.isSpeaking()).toBe(false);expect(f.device.speak).not.toHaveBeenCalled();
 await f.player.speak('scan.front','Face forward.','recorded',null);f.player.cancel();expect(f.player.isSpeaking()).toBe(false);
});
it('does not silently use device speech for missing or rejected audio',async()=>{
 const f=fixture();await f.player.enable();
 await f.player.speak('missing','Missing clip.','recorded',null);expect(f.error).toHaveBeenCalledOnce();
 (f.backend.play as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('Autoplay blocked'));
 await f.player.speak('scan.front','Face forward.','recorded',null);
 expect(f.error).toHaveBeenCalledTimes(2);expect(f.device.speak).not.toHaveBeenCalled();expect(f.player.isSpeaking()).toBe(false);
 await f.player.speak('scan.front','Face forward.','device','chosen');expect(f.device.speak).toHaveBeenCalledWith('Face forward.','chosen');
});
it('cancellation while decoding prevents a late countdown clip from playing',async()=>{
 const f=fixture();await f.player.enable();let resolve!:(stop:()=>void)=>void;
 (f.backend.play as ReturnType<typeof vi.fn>).mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));
 const pending=f.player.speak('scan.front','Three.','recorded',null);f.player.cancel();const lateStop=vi.fn();resolve(lateStop);await pending;
 expect(lateStop).toHaveBeenCalledOnce();expect(f.player.isSpeaking()).toBe(false);
});
it('muting while audio is being enabled prevents a late welcome instruction',async()=>{
 const f=fixture();let unlock!:()=>void;
 (f.backend.enable as ReturnType<typeof vi.fn>).mockImplementationOnce(()=>new Promise<void>(resolve=>{unlock=resolve;}));
 const enabling=f.player.enable(),welcome=f.player.speak('scan.front','Face forward.','recorded',null);
 f.player.cancel();unlock();await enabling;await welcome;
 expect(f.backend.play).not.toHaveBeenCalled();expect(f.error).not.toHaveBeenCalled();
});
it('reports a missing pack immediately rather than waiting for audio unlock',async()=>{
 const f=fixture();let unlock!:()=>void;
 (f.backend.enable as ReturnType<typeof vi.fn>).mockImplementationOnce(()=>new Promise<void>(resolve=>{unlock=resolve;}));
 const enabling=f.player.enable(),missing=f.player.speak('missing','Unavailable.','recorded',null);
 expect(f.error).toHaveBeenCalledOnce();unlock();await enabling;await missing;
});
it('the browser backend never starts a decoded clip after cancellation and retries missing files',async()=>{
 const start=vi.fn(),stop=vi.fn(),disconnect=vi.fn();let release!:(buffer:unknown)=>void;
 const decode=vi.fn(()=>new Promise(resolve=>{release=resolve;}));
 vi.stubGlobal('AudioContext',class{state='running';destination={};resume=async()=>{};decodeAudioData=decode;createBufferSource=()=>({start,stop,disconnect,connect:vi.fn(),onended:null});close=async()=>{};});
 const request=vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}));vi.stubGlobal('fetch',request);
 try{
  const backend=new BrowserAudioBackend();await backend.enable();let active=true;
  const pending=backend.play('./audio/front.mp3',{active:()=>active,ended:vi.fn(),error:vi.fn()});
  await vi.waitFor(()=>expect(decode).toHaveBeenCalledOnce());active=false;release({});await pending;expect(start).not.toHaveBeenCalled();
  request.mockResolvedValueOnce({ok:false,arrayBuffer:async()=>new ArrayBuffer(0)});
  await expect(backend.play('./audio/missing.mp3',{active:()=>true,ended:vi.fn(),error:vi.fn()})).rejects.toThrow('Missing audio');
  backend.close();
 }finally{vi.unstubAllGlobals();}
});
