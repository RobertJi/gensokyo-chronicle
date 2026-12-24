import {beam,tau,type Ink} from './field.ts';
import {colors,easel,pastel,type Families} from './family.ts';
import {firefly} from './sprites/firefly.ts';
import {history} from './sprites/history.ts';
import {shrine} from './sprites/shrine.ts';
import {magic} from './sprites/magic.ts';
import {lunar} from './sprites/lunar.ts';
import {medicine} from './sprites/medicine.ts';
import {princess} from './sprites/princess.ts';
import {returns} from './sprites/returns.ts';
import {phoenix} from './sprites/phoenix.ts';
import {barrier} from './sprites/barrier.ts';
type Pen=CanvasRenderingContext2D;
// id = family × 10 + colour
//   0 small ball        1 rice            2 rice with a coloured rim    3 kunai
//   4 pellet            5 middle ball     6 fireball                    7 great ball
//   8 soft light        9 after-image, both without a hitbox           10 long knife
//  11 throwing knife   12 hollow ring    13 scale                      14 beam
//  15 paper charm      16 butterfly      17 small star                 18 great star
//  19 hollow grain     20 capsule        21 wide beam                  22 bird
//  23 square talisman  30 and up belong to single files in sprites/
// colours: red, blue, cyan, green, purple, yellow, white, pink, orange, dark red
export const families:Families={...firefly,...history,...shrine,...magic,...lunar,...medicine,...princess,...returns,...phoenix,...barrier};
const beams=new Map<number,HTMLCanvasElement>();
function light(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v),wide=id>=210;
  if(length<.06||w<=0)return;
  let sprite=beams.get(id);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=8;sprite.height=96;
    const g=sprite.getContext('2d')!,tint=colors[id%10],soft=pastel[id%10],shade=g.createLinearGradient(0,0,0,96);
    const stops:[number,string][]=wide?[[0,tint+'00'],[.12,tint+'60'],[.2,soft+'c0'],[.27,'#fff'],[.73,'#fff'],[.8,soft+'c0'],[.88,tint+'60'],[1,tint+'00']]
      :[[0,tint+'00'],[.16,tint+'30'],[.27,tint+'d0'],[.35,soft],[.43,'#fff'],[.57,'#fff'],[.65,soft],[.73,tint+'d0'],[.84,tint+'30'],[1,tint+'00']];
    for(const [f,c]of stops)shade.addColorStop(f,c);
    g.fillStyle=shade;g.fillRect(0,0,8,96);
    beams.set(id,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
  const r=w*5;ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
/** Sprites are 40 units wide at size 1. Beams of size 1 are about 5 units across. */
export function brush(families:Families){
  const stamps=new Map<number,{tile:HTMLCanvasElement,half:number}>();
  function stamp(id:number){
    const cached=stamps.get(id);
    if(cached)return cached;
    const sheet=document.createElement('canvas'),family=families[Math.floor(id/10)],k=id%10;
    sheet.width=sheet.height=192;
    // 192 px show 40 units, wide enough for the great ball
    const g=sheet.getContext('2d',{willReadFrequently:true})!;
    g.translate(96,96);g.scale(4.8,4.8);g.lineJoin='round';
    const [c,p]=family?.tint?.[k]??[colors[k],pastel[k]];
    if(!family)throw Error('没有弹图 '+id);
    family.draw(easel(g,c,p,k));
    // Most shots fill a small part of the sheet, keep only the square around the centre that has ink
    const {data}=g.getImageData(0,0,192,192);
    let half=1;
    for(let i=3;i<data.length;i+=4)if(data[i]){
      const n=i>>2,x=n%192,y=Math.floor(n/192);
      half=Math.max(half,x<96?96-x:x-95,y<96?96-y:y-95);
    }
    half=Math.min(96,half+1);
    const tile=document.createElement('canvas');tile.width=tile.height=2*half;
    tile.getContext('2d')!.drawImage(sheet,half-96,half-96);
    const made={tile,half};
    stamps.set(id,made);
    return made;
  }
  return (ctx:Pen):Ink=>(id,x,y,u,v,a,size)=>{
    if(a<=0)return;
    if(beam(id))return light(ctx,id,x,y,u,v,a,size);
    const family=families[Math.floor(id/10)];
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(family?.lighter)ctx.globalCompositeOperation='lighter';
    if(family?.turn)ctx.rotate(Math.atan2(v,u));
    const {tile,half}=stamp(id),r=half/4.8*size;ctx.drawImage(tile,-r,-r,2*r,2*r);ctx.restore();
  };
}
export const painter=brush(families);
/** Lights and after-images that cannot hit the player */
export const glow=(id:number)=>!beam(id)&&families[Math.floor(id/10)]?.hit===0;
export {tau};
