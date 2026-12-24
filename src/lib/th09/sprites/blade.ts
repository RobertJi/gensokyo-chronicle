import type {Families} from '../../th08/rule/family.ts';
// 40 Sakuya's and Youmu's throwing knife: a coloured hilt behind a broad white blade
// 41 the light of a sword stroke, two white lobes on either side of a dark line
// 42 a scale, one bright grain inside a cup that opens backwards   43 the plain white pellet
// 44 the cloud a volley comes out of, cannot hit
export const blade:Families={
  40:{hit:1.6,turn:true,tint:{0:['#ec1c10','#ffb4a4'],1:['#2a24e4','#b4bcff'],2:['#12b8a6','#a8f4ec'],4:['#a41ce4','#f2b4ff'],5:['#b8cc10','#f6f8a8']},draw({g,c,p}){
    // Soft edges come from three outlines, one inside the other
    const leaf=(w:number)=>new Path2D(`M${-7.2-w} 0Q${-6.8-w} ${-1.7-w} -4.6 ${-1.9-w}Q-3.4 ${-2.7-w} -1 ${-2.6-w}Q4.2 ${-2-w} ${7.8+w} 0Q4.2 ${2+w} -1 ${2.6+w}Q-3.4 ${2.7+w} -4.6 ${1.9+w}Q${-6.8-w} ${1.7+w} ${-7.2-w} 0Z`);
    const body=g.createLinearGradient(-7.5,0,1.4,0);
    body.addColorStop(0,c);body.addColorStop(.38,c);body.addColorStop(.58,p);body.addColorStop(.84,'#fffdfa');
    g.fillStyle=p+'2c';g.fill(leaf(.9));g.fillStyle=p+'60';g.fill(leaf(.35));
    g.fillStyle=body;g.fill(leaf(-.25));
    g.lineWidth=.5;g.strokeStyle=c+'60';g.stroke(new Path2D('M-2 .4Q3 .8 7 0'));
    g.fillStyle='#18081890';g.beginPath();g.ellipse(-5.3,.3,1.5,.9,0,0,6.2832);g.fill();
  }},
  41:{hit:1.7,turn:true,tint:{1:['#1e1c9c','#c8ccff'],2:['#0c7488','#b8f4fa'],3:['#0c7a2c','#c4f8b8']},draw({g,c,p}){
    const haze=g.createRadialGradient(0,0,1,0,0,6.8);
    haze.addColorStop(0,p+'90');haze.addColorStop(.6,c+'48');haze.addColorStop(1,c+'00');g.fillStyle=haze;g.fillRect(-7,-7,14,14);
    for(const s of [-1,1]){
      g.save();g.translate(.8,s*1.75);g.scale(1.35,1);
      const q=g.createRadialGradient(0,0,0,0,0,2.9);
      q.addColorStop(0,'#fff');q.addColorStop(.5,'#fffffff0');q.addColorStop(.76,p+'b8');q.addColorStop(1,p+'00');
      g.fillStyle=q;g.beginPath();g.arc(0,0,2.9,0,6.2832);g.fill();g.restore();
    }
    g.fillStyle=c+'d0';g.fill(new Path2D('M-6.4 0Q-6 -1.6 -4.2 -1.3Q-2 -.6 0 -.75Q3 -.2 6.6 .2Q3 .7 0 .25Q-2 1 -4.2 1.3Q-6 1.6 -6.4 0Z'));
  }},
  42:{hit:1.4,turn:true,tint:{3:['#12a070','#8cf0c8']},draw({g,c,p}){
    g.lineCap='round';
    const cup=new Path2D('M-3 -2.8Q2.6 -2.5 3.5 0Q2.6 2.5 -3 2.8');
    g.fillStyle=c+'a0';g.fill(cup);
    g.lineWidth=1.5;g.strokeStyle=c;g.stroke(cup);g.lineWidth=.7;g.strokeStyle=p;g.stroke(cup);
    g.fillStyle='#e8fff2';g.beginPath();g.ellipse(-.8,0,2.2,1.05,0,0,6.2832);g.fill();
  }},
  43:{hit:1.4,draw({disc}){disc(2.4,'#3a285840');disc(1.95,'#fff')}},
  44:{hit:0,tint:{0:['#ff3a34','#ffc8c0'],1:['#5a48f0','#d4d0ff'],5:['#e8e020','#fffcb0']},draw({c,p,fade}){
    fade(19,[[0,'#fffef8'],[.4,'#fffef8f0'],[.52,p+'c0'],[.72,c+'68'],[1,c+'00']]);
  }},
};
