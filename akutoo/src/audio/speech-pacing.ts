// Interaction defaults: settle a correction, leave a sentence-sized gap, and
// suppress the same instruction even if capture/tracking briefly toggles.
export function speechPlan(key:string,now:number,lastSpoken:number,history:ReadonlyMap<string,number>):number|null {
 if(now-(history.get(key)??-Infinity)<30000)return null;
 return Math.max(800,6000-(now-lastSpoken));
}
