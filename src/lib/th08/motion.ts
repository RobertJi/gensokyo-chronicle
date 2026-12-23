// Shared by the sprite sheet in art.ts, the player spells and later games.
// Distances use the 192 × 224 grid.
export type Ink=(id:number,x:number,y:number,dx:number,dy:number,alpha:number,track?:number,bloom?:number,seed?:number)=>void;
export const reach=[1.62,1.25,1.17,1.62,1.35,1.52,2.7,1.48,2.35,1.42,1.35,1.8,1.42,5.35,1.22,1.55];
// The wide beams share the same profile. Each preset uses the measured
// half-width of a saturated sweep on the 192 × 224 grid.
const beamRadii=[28,28,28,81,68,62,36,44,50,73];
export function halfWidth(id:number,distance:number,alpha:number) {
  const radius=beamRadii[id-160]??28;
  const f=clamp(distance/93);
  return radius*alpha*Math.sqrt(f*(2-f));
}

export const tau=Math.PI*2;
const clamp=(a:number)=>Math.max(0,Math.min(1,a));
