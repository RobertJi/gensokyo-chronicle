// node scripts/th08/check-treasures.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unpack } from '../../src/lib/th08/motion.ts';
import { verify } from './clearance.mjs';

for (const no of [44,45,46,47]) {
  const raw=readFileSync('public/danmaku/th08/'+no+'.bin');
  const bytes=new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2);
  const [hz,length]=bytes;
  const model=unpack(bytes.subarray(2+length*2));
  const path=Array.from({length},(_,i)=>[bytes[2+i*2]/4,bytes[3+i*2]/4]);
  const {hits,min}=verify(model,{hz,path});
  assert.equal(hits,0,'纸鹤碰弹 No. '+no);
  if (no===44 || no===47) {
    assert.equal(model.visit,model.tracked,'剑和乡无需过滤大玉亮边');
    continue;
  }

  const perWave=no===45?3:7;
  let maxFollowers=0,crossings=0;
  for (let f=0;f<=27.5*30;f++) {
    const orbs=[],rice=[];
    model.visit(f/30,(id,x,y,u,v,alpha,key)=>{
      if (alpha>0) (id>=130?orbs:rice).push({x,y,u,v,key});
    });
    // 三波及后续循环均应保留所有大玉。
    const local=f%360;
    if ([95,180,265].includes(local)) {
      const wave=(local-95)/85;
      const first=12001+Math.floor(f/360)*256+wave*8;
      assert.equal(orbs.filter(b=>b.key>=first && b.key<first+8).length,perWave);
    }
    for (const orb of orbs) {
      let followers=0;
      for (const p of rice) {
        if (Math.hypot(p.x-orb.x,p.y-orb.y)>18) continue;
        const speed=Math.hypot(p.u-orb.u,p.v-orb.v);
        if (speed<.4) followers++;
        if (speed>1) crossings++;
      }
      maxFollowers=Math.max(maxFollowers,followers);
    }
  }
  // 整圈亮边曾同时带着二十余颗假弹。允许少数相近弹道交汇，
  // 同时防止通过隐藏大玉范围内的所有米弹来规避检查。
  assert.ok(maxFollowers<=3,'大玉上聚集了 '+maxFollowers+' 颗随行米弹');
  assert.ok(crossings>5000,'缺少横穿大玉的独立米弹');
  console.log({no,maxFollowers,crossings,min});
}
