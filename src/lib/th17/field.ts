export {tau,cs,sn,clip,type Ink} from '../th10/field.ts';
/** Beams run from (x, y) along (u, v), all other sprites are points. */
export const beam=(id:number)=>id>=140&&id<150;
/** Glows and clay figures that cannot hit the player */
export const glow=(id:number)=>id>=80&&id<90;
