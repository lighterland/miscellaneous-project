import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const server=await createServer({root,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
try{
 const {faceCues}=await server.ssrLoadModule('/src/audio/face-cues.ts');
 const entries=Object.entries(faceCues).filter(([,text],index,all)=>all.findIndex(([,other])=>other===text)===index).map(([id,text])=>({id,text}));
 if(process.argv[2]!=='import'){
  process.stdout.write(JSON.stringify({voice:'Calm Cinta',voiceId:'fdeb03e3681d462cb08a9ba7d7a50392',entries},null,2)+'\n');
 }else{
  if(!process.argv[3])throw new Error('Usage: node scripts/face-guidance-pack.mjs import manifest.json');
  const manifestPath=path.resolve(process.argv[3]),manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
  if(manifest.voiceId!=='fdeb03e3681d462cb08a9ba7d7a50392'||!Array.isArray(manifest.clips))throw new Error('Expected the selected Calm Cinta voice and a clips array');
  const byText=new Map(),copies=[];
  for(const clip of manifest.clips){
   if(typeof clip.file!=='string'||faceCues[clip.id]!==clip.text||byText.has(clip.text))throw new Error('Unknown, changed or repeated cue');
   const source=path.resolve(path.dirname(manifestPath),clip.file),extension=path.extname(source).toLowerCase();
   if(!['.mp3','.wav'].includes(extension))throw new Error('Expected MP3 or WAV');
   const stat=await fs.stat(source);if(!stat.isFile()||stat.size<44||stat.size>20000000)throw new Error('Invalid audio file size');
   const name=clip.id.replaceAll('.','-')+extension;byText.set(clip.text,name);copies.push({source,name});
  }
  const missing=entries.filter(entry=>!byText.has(entry.text));if(missing.length)throw new Error(`Missing ${missing.length} cues: ${missing.map(entry=>entry.id).join(', ')}`);
  const directory=path.join(root,'public/guidance/audio');await fs.mkdir(directory,{recursive:true});
  for(const {source,name}of copies)await fs.copyFile(source,path.join(directory,name));
  const lines=Object.entries(faceCues).map(([id,text])=>` ${JSON.stringify(id)}:base+${JSON.stringify(byText.get(text))},`).join('\n');
  await fs.writeFile(path.join(root,'src/audio/recorded-clips.ts'),`import {faceCues} from './face-cues';\nconst base=import.meta.env.BASE_URL+'guidance/audio/';\nexport const recordedClips:Readonly<Record<string,string>>={\n${lines}\n};\nexport const recordedVoiceAvailable=Object.keys(faceCues).every(id=>!!recordedClips[id]);\n`);
  process.stdout.write(`Installed ${copies.length} audio files. Rebuild and verify every clip before release.\n`);
 }
}finally{await server.close();}
