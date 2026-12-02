import {s} from '../i18n/strings.en';
import {shots} from '../session/shotlist';

// Stable IDs survive wording changes; the asset manifest is generated from this catalog.
export const faceCues:Readonly<Record<string,string>>={
 'scan.welcome':s.scanWelcome,'scan.calibration':s.calibrating,'scan.face-missing':s.faceNotFound,
 ...Object.fromEntries(Object.entries(s.scanCues).map(([id,text])=>[`scan.${id}`,text])),
 ...Object.fromEntries(Object.entries(s.poseCues).map(([id,text])=>[`pose.${id}`,text])),
 ...Object.fromEntries(Object.entries(s.fix).map(([id,text])=>[`fix.${id}`,text])),
 'smile.help':s.smileHelp,
 ...Object.fromEntries(shots.filter(shot=>shot.stage===3).map(shot=>[`expression.${shot.expression}`,s.shotInstruction(shot)])),
 ...Object.fromEntries((['left','right','up','down'] as const).map(direction=>[`gaze.${direction}`,s.gazeLook(direction)])),
 'gaze.forward':s.gazeFaceForward,'gaze.open-eyes':s.gazeOpenEyes,
 'countdown.3':'3','countdown.2':'2','countdown.1':'1',
 'countdown.left':s.handsFreeTurn(-90),'countdown.right':s.handsFreeTurn(90),'countdown.front':s.handsFreeTurn(0),
 'countdown.hold':s.handsFreeHold,'countdown.return':s.handsFreeReturn,
 ...Object.fromEntries(shots.filter(shot=>shot.stage!==3&&!shot.direction).map(shot=>[`shot.${shot.id}`,s.shotInstruction(shot)])),
 'session.complete':s.sessionComplete,
};
export function faceCueId(text:string):string|undefined{return Object.keys(faceCues).find(id=>faceCues[id]===text);}
