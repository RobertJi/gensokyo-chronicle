import {roses,rosesAt} from './roses.ts';
import {late,lateAt} from './late.ts';
import {mind,mindAt} from './mind.ts';
import {shrine,shrineAt,riceSight} from './shrine.ts';
import {sun,sunAt} from './sun.ts';
import {flame,flameAt,ashPrey} from './flame.ts';
import {hell,hellAt} from './hell.ts';
import {river,riverAt} from './river.ts';
import {elements,elementsAt,stoneAim} from './elements.ts';
import {dolls,dollsAt,strawTarget} from './dolls.ts';
import {gale,galeAt} from './gale.ts';
import {oni,oniAt} from './oni.ts';
import {memory,memoryAt} from './memory.ts';
import {capital,capitalAt} from './capital.ts';
import {bridge,bridgeAt,nailAim,prey} from './bridge.ts';
import type {Ink} from '../th12/field.ts';
import {cave,caveAt} from './cave.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=10)return caveAt(no,f);
    if(no<=26)return bridgeAt(no,f,data);
    if(no<=42)return capitalAt(no,f,data);
    if(no<=58)return memoryAt(no,f,data);
    if(no<=70)return oniAt(no,f,data);
    if(no<=82)return galeAt(no,f);
    if(no<=94)return dollsAt(no,f,data);
    if(no<=106)return elementsAt(no,f,data);
    if(no<=118)return riverAt(no,f,data);
    if(no<=130)return hellAt(no,f,data);
    if(no<=142)return flameAt(no,f,data);
    if(no<=162)return sunAt(no,f,data);
    if(no<=165)return shrineAt(no,f,data);
    if(no<=169)return mindAt(no,f,data);
    if(no<=173)return lateAt(no,f,data);
    if(no<=175)return rosesAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return cave(no,f,ink);
    if(no<=26)return bridge(no,f,ink,data);
    if(no<=42)return capital(no,f,ink,data);
    if(no<=58)return memory(no,f,ink,data);
    if(no<=70)return oni(no,f,ink,data);
    if(no<=82)return gale(no,f,ink,data);
    if(no<=94)return dolls(no,f,ink,data);
    if(no<=106)return elements(no,f,ink,data);
    if(no<=118)return river(no,f,ink,data);
    if(no<=130)return hell(no,f,ink,data);
    if(no<=142)return flame(no,f,ink,data);
    if(no<=162)return sun(no,f,ink,data);
    if(no<=165)return shrine(no,f,ink,data);
    if(no<=169)return mind(no,f,ink,data);
    if(no<=173)return late(no,f,ink,data);
    if(no<=175)return roses(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    if(no===174){
      if(time>3.5&&time<15.1)return {x:161,y:33};
      if(time>15.1)return {x:95,y:121};
    }
    if(no===170){
      const i=Math.min(data.length-2,2*Math.round(time*7.5));
      return {x:data[i]/128,y:data[i+1]/128};
    }
    if(no>=11&&no<=14)return prey(time*30,data);
    if(no>=23&&no<=26){
      const a=nailAim(no,time*30);
      return {x:96+105*Math.cos(a),y:96+105*Math.sin(a)};
    }
    if(no>=67&&no<=70){
      // 雾追的是自机，自机跑在它前面一秒多的位置。
      const p=oniAt(no,time*30+38,data);
      return {x:Math.max(8,Math.min(184,p.x)),y:Math.max(24,Math.min(214,p.y))};
    }
    if(no>=87&&no<=90)return strawTarget(time*30);
    if(no>=103&&no<=106)return stoneAim(time*30);
    if(no>=135&&no<=138)return ashPrey(no,time*30);
    if(no===165)return riceSight(time*30,data);
    if(no>=19&&no<=22)return {x:emitter(time).x,y:187+8*Math.sin(1.1*time)};
    return null;
  }
  return {no,emitter,visit,sight};
}
