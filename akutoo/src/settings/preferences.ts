import {recordedVoiceAvailable} from '../audio/recorded-clips';
export interface Preferences { units: 'metric' | 'imperial'; voice: boolean; voiceURI:string|null; voiceMode:'recorded'|'device'; }
export function preferences(value: unknown): Preferences {
  const item = value && typeof value === 'object' ? value as Partial<Preferences> : {};
  const voiceURI=typeof item.voiceURI==='string'&&item.voiceURI.length<=512?item.voiceURI:null;
  // Keep a working device voice until the complete recorded pack is installed.
  const voiceMode=item.voiceMode==='recorded'?'recorded':item.voiceMode==='device'||voiceURI!==null?'device':recordedVoiceAvailable?'recorded':'device';
  return { units: item.units === 'imperial' ? 'imperial' : 'metric', voice: item.voice === true,voiceURI,voiceMode };
}
