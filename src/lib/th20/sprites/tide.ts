import type {Families} from '../../th08/rule/family.ts';
const tau=Math.PI*2;
// 54 drop of water, the round end leads: 0 pale 1 with a pink rim 2 with a cyan head
// 55 large drop whose head changes colour: 0 blue 1 green 2 yellow 3 purple
// 56 hollow rice, dark blue in a pale frame
// 57 link of a moon dragon, from the violet tail 0 to the white head 7
// 58 splash of a drop that swallows rice, k = three shapes, no hitbox
const tear=(g:CanvasRenderingContext2D,r:number,tip:number,fill:string|CanvasGradient)=>{
  // Two tangents from the tip to the round end
  const a=Math.acos(r/tip);
  g.fillStyle=fill;g.beginPath();g.moveTo(-tip,0);g.lineTo(-r*Math.cos(a),-r*Math.sin(a));
  g.arc(0,0,r,Math.PI+a,Math.PI-a+tau);g.closePath();g.fill();
};
export const tide:Families={
  54:{hit:2.6,turn:true,lighter:true,tint:{0:['#a9a6cc','#dfe6f8'],1:['#d8879a','#fbd3d8'],2:['#58b4b0','#a6f2e6']},draw({g,c,p,k}){
    if(!k)g.translate(1.9,0);
    tear(g,4.9,8.8,c+'c0');
    const q=g.createLinearGradient(-6,0,4.6,0);q.addColorStop(0,'#fff');q.addColorStop(.55,'#fff');q.addColorStop(1,p);
    tear(g,4.4,8,q);
  }},
  55:{hit:3,turn:true,tint:{0:['#4c8cd8','#9cd4ff'],1:['#3cb880','#90f0c0'],2:['#c0a030','#f8e67c'],3:['#9a68c4','#dcb4f4']},draw({g,c,p}){
    tear(g,5,9,c+'b0');
    const q=g.createLinearGradient(-6,0,4.6,0);q.addColorStop(0,'#fff');q.addColorStop(.4,'#fff');q.addColorStop(.72,p);q.addColorStop(1,p);
    tear(g,4.5,8.2,q);
  }},
  56:{hit:1.1,turn:true,tint:{1:['#4230cc','#c4b8fb']},draw({g,c,p}){
    for(const [l,w,s] of [[3.9,2,'#5040c080'],[3.6,1.75,p],[2.35,.8,c]] as const){g.fillStyle=s;g.beginPath();g.ellipse(0,0,l,w,0,0,tau);g.fill()}
  }},
  57:{hit:2,turn:true,lighter:true,tint:{0:['#3c2cd8','#9084ee'],1:['#4636dc','#a094f2'],2:['#5040e0','#b0a6f6'],3:['#5a4ae4','#c2baf9'],4:['#6050e6','#d4cefc'],5:['#6454e8','#e4e0fe'],6:['#6656ea','#f2f0ff'],7:['#6858ec','#ffffff']},draw({g,c,p}){
    // Links 35/12 apart ramp up and down over the same length, so the sum is even all along
    for(let k=-14;k<14;k++){
      const q=g.createLinearGradient(0,-4,0,4);
      for(const [at,s] of [[0,c+'00'],[.09,c+'60'],[.17,p],[.83,p],[.91,c+'60'],[1,c+'00']] as const)q.addColorStop(at,s);
      g.globalAlpha=1-Math.abs(k+.5)/14;g.fillStyle=q;g.fillRect(k/4.8,-4,1/4.8,8);
    }
    g.globalAlpha=1;
  }},
  58:{hit:0,lighter:true,draw({g,k}){
    for(let j=0;j<26;j++){
      const a=j*2.4+k*1.7,r=1.75*Math.sqrt(j)+(j*7+k*5)%4*.7,x=r*Math.cos(a),y=r*Math.sin(a),w=4-(j%5)*.4;
      const q=g.createRadialGradient(x,y,0,x,y,w);
      q.addColorStop(0,r<7?'#ffffffe0':'#9aa0ffc0');q.addColorStop(.5,r<7?'#d4dcffb0':'#5c60f090');q.addColorStop(1,'#3c34d800');
      g.fillStyle=q;g.fillRect(x-w,y-w,2*w,2*w);
    }
  }},
};
