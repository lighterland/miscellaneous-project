export type HapticResult='requested'|'rejected'|'unavailable';
export function haptic(kind:'saved'|'return'|'test',device:Partial<Pick<Navigator,'vibrate'>>=navigator):HapticResult {
 if(!device.vibrate)return 'unavailable';
 try{return device.vibrate(kind==='saved'?60:kind==='test'?[100,100,100]:[45,90,45])?'requested':'rejected';}catch{return 'rejected';}
}
