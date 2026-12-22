// Colour is inferred from the light around a white core, not its brightest pixel.
// Codes 0–9 map to indigo, cyan, mint, yellow, orange, red, pink, violet, white, ice.
export function keep(i,x,y,b,g,r,v,w,bg,k,frame) {
  if(i===81)return true;
  if(y<15 && (x<48 || x>110))return false;
  if(y>202 && r>g+18 && r>b+18 && v<224)return false;
  if(i===1)return v>182 && b>r-7;
  if(i===2)return v>169 && b>r-6 && g>r-23;
  if(i===3 || i===4)return v>172 && (b>r-24 || g>r-18) && k>35;
  if(i===65)return v>171 && (g>r-73 || b>r-68) && k>29;
  if(i===5)return v>117 && k>37 && Math.abs(r-b)+Math.abs(g-r)>18;
  if(i===7 || i===9 || i===8)return y>18 && v>117 && k>30 && (b>g+12 || g>r+11 || r>b+14 || v>191);
  if(i===6 || i===66)return v>142 && (y<160 || r<g+36 || b>g+11 || i===6);
  if(i===20)return v>131 && k>37 && y>14;
  if(i===12 || i===16 || i===18)return v>127 && k>32;
  if(i===13)return v>123 && k>39 && (b>g+10 || r>g+10 || v>180);
  if(i===38)return true;
  if(i===36 || i===37)return v>175 && k>44 && (x>27 && x<165 || k>92);
  if(i===57)return bg>96 && v>99 && k>44 && Math.abs(b-r)>21;
  if(i===77)return v>194 && k>55 && b>g+6;
  if(i===73)return v>118 && k>36;
  if(i===21 || i===74)return v>135 && k>28;
  if(i===53 || i===78)return v>90 && k>33 && y<194 && (r>b+9 || b>r+10 || v>180);
  if(i===56 || i===70)return v>134 && k>28 && (b>g+14 || r>g+18 || v>192);
  if(i===58)return v>137 && k>39 && (r>b+15 || b>r+22 || v>203);
  if(i===25 || i===27 || i===75)return v>148 && (k>37 || bg>183) && (bg<196 || Math.max(r,b,g)-Math.min(r,b,g)>12);
  if(i===46 || i===47 || i===49)return v>171 && b>g-15;
  if(i===43 || i===55 || i===60 || i===71 || i===79)return v>161 && r>g+7;
  if(i===28 || i===29 || i===30 || i===32)return v>130 && k>30;
  if(i===34 || i===35 || i===61 || i===80)return v>166 && k>45;
  return v>159 && k>30;
}
export function style(i,n,b,g,r,v,w,bg,k,s,t,p) {
  const hue=b>r+20 ? (g>b-17?1:r>g+8?7:0) : r>b+18 ? (g>r-21?3:b>g+9?6:5) : g>r+8 ? (g>b+6?2:1) : b>r+9?7:8;
  if(i===1)return b>g+18?(w>212 || w>190 && k<68?60:0):1;
  if(i===2)return b>g+22?0:12;
  if(i===3 || i===4)return g>r+12 && b>r+3 && w>134 ? 12 : w<151 && k>60 ? 28 : 23;
  if(i===65)return (k>95 && w<168 ? 28 : 30+(b>r+12?0:g>r+6?2:r>b+16?5:3));
  const cool=b>r, side=cool?0:5, large=w>176 && v>203;
  switch(i){
    case 5:return 40+(cool?(g>r+5?1:n<16?7:0):n<16?7:5);
    case 6:return large?60+side:40+(cool?7:5);
    case 7:case 8:case 9:case 66:return v>236&&w>214?(g>r+12?61:60):v>219&&w>170?(g>r+8?1:0):40+(g>r+14?2:cool?0:5);
    case 10:return large?0:20+(cool?9:8);
    case 11:return large?60+side:side;
    case 12:return 40+(cool?7:5);
    case 13:return large?60+side:10+side;
    case 14:case 15:return 10+(cool?0:5);
    case 16:return 50+(cool?7:5);
    case 17:case 18:return large?65:50+(g>b+10?3:r>b+14?5:8);
    case 19:return large?68:50+(hue===8?7:hue);
    case 20:return 50+(cool?8:5);
    case 21:case 74:return large && k>90?60+hue:50+(r>b+20?5:b>r+17?7:8);
    case 22:return 70+(cool?0:5);
    case 23:return (w>190?80:70)+hue;
    case 24:case 25:case 27:case 75:return (w>167?80:70)+hue;
    case 26:return 73;
    case 28:case 29:case 30:case 31:case 32:
      if(i===31 && large)return 60+(cool?0:5);
      return 90+(hue===8?9:hue);
    case 33:case 40:return (large?60:10)+(i===40&&g>r+5?2:7);
    case 34:return 17;
    case 35:return cool?0:65;
    case 38:return w>170?118:100+side;
    case 36:case 37:return 10+(cool?0:5);
    case 39:return large?60+hue:19;
    case 41:return 30+hue;
    case 42:return large?30+hue:10+hue;
    case 43:return w>185?115:15;
    case 44:return side;
    case 45:case 70:return 10+hue;
    case 46:case 47:case 49:return 10+(cool?0:5);
    case 48:return 10+hue;
    case 50:return (large?60:30)+hue;
    case 51:case 52:case 73:return cool?10:45;
    case 53:case 78:return 10+(cool?0:5);
    case 54:return 10+hue;
    case 55:case 59:case 71:case 79:return 15;
    case 56:return 57;
    case 57:return 50+side;
    case 58:return cool?10:105;
    case 60:return 115;
    case 61:return 30+side;
    case 62:return 6;
    case 63:case 64:return side;
    case 67:return 30+side;
    case 68:return large?60:93;
    case 69:return 30;
    case 72:return large?0:13;
    case 76:return 120+(hue===8?9:hue);
    case 77:return 90+(cool?7:6);
    case 80:return 30+(cool?0:5);
    case 81:return w;
    default:throw Error('No palette for part '+i);
  }
}
