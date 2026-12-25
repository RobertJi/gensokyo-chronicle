import {doll,type Look} from '../th18/figures.ts';
type Pen=CanvasRenderingContext2D;

// 龙胆一华: black hair down her back, two stubs of horn, a grey jacket open over a
// wine-red shirt, dark trousers. Hands at her sides: she does not strike first.
const wine='#8f2f3a',horn='#e8dcc0';
const ichika:Look={hair:'#35303c',shade:'#1d1a24',eye:'#8a3340',dress:'#bdbac2',skirt:'#34303b',sleeve:'#bdbac2',shoe:'#15121a',leg:'#34303b',arms:[.62,.62],long:true,
  ears:k=>k.pair(()=>k.paint('M5 -8.6L7 -15.4L9.6 -8Z',horn,.7)),
  dressed:k=>{
    k.paint('M-2.9 -.6L0 6.4L2.9 -.6Z',wine,.4);
    k.pair(()=>k.paint('M2.9 -.6L.5 5.6L3.4 7.9L5.6 -.6Z','#d7d4db',.45));
    k.paint('M-6.6 7Q0 8.4 6.6 7V8.5Q0 9.9 -6.6 8.5Z','#1d1a24',.4);
  },
  crown:k=>k.cord('M-2.6 -3.4L-.6 -2.6M2.6 -3.4L.6 -2.6','#1d1a24',.7,0),
};
export function ichikaFigure(ctx:Pen,_owner:string,t:number,poster:boolean){doll(ctx,ichika,t,poster)}
