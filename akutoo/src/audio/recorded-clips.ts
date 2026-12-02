import {faceCues} from './face-cues';
// Filled only with reviewed, local files from the selected HeyGen voice.
export const recordedClips:Readonly<Record<string,string>>={};
export const recordedVoiceAvailable=Object.keys(faceCues).every(id=>!!recordedClips[id]);
