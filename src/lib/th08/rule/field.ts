export {tau,cs,sn,clip,type Ink} from '../../th10/field.ts';
// Sprite ids are family × 10 + colour. The families stand at the head of art.ts.
/** Beams run from (x, y) along (u, v), all other sprites are points. 210–219 are the wide ones. */
export const beam=(id:number)=>id>=140&&id<150||id>=210&&id<220;
