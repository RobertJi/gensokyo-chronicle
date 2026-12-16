import { iceBeat, openingTime, type Section, type IceLevel } from './iceTimeline';
import { freezeBeat, freezePhase } from './cirnoPatterns';

// 依据本站 public/images/th06/characters/cirno.webp 的造型绘制。
// 局部原点在领口。头、冰翼、手臂和裙摆各自绕关节活动，不移动弹幕原点。
const ink = '#162856';
const rim = '#cef8ff';
const skin = '#ffdbbf';
const white = '#fffaf0';
const paths = new Map<string, Path2D>();

export function createIceFairy(ctx: CanvasRenderingContext2D) {
  function shape(d: string, fill: string, edge = '', weight = 2.6) {
    let path = paths.get(d);
    if (!path) {
      path = new Path2D(d);
      paths.set(d, path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = weight;
      ctx.stroke(path);
    }
  }

  function mirror(side: number) {
    ctx.save();
    ctx.scale(side, 1);
  }

  function wings(bob: number, cast: number) {
    for (const side of [-1, 1]) {
      mirror(side);
      ctx.translate(17, 11);
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.rotate(-0.1 + i * (0.52 + cast * 0.12) + bob * 0.08);
        ctx.translate(6 * cast, 0);
        ctx.scale(1 - i * 0.09, 1);
        shape('M27 0 71 -13 106 0 71 13Z', '#4179cd', '#e9ffff', 2.8);
        shape('M27 0 71 -13 62 -2 71 13Z', '#8ecaff');
        shape('M62 -2 71 -13 106 0Z', white);
        shape('M62 -2 106 0 71 13Z', '#31dbff');
        shape('M62 -2 86 0 71 13Z', '#5277e3');
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function head(tilt: number, blink: boolean, cast: number) {
    ctx.save();
    ctx.translate(0, -7);
    ctx.rotate(tilt);
    // 蝴蝶结和后发
    for (const side of [-1, 1]) {
      mirror(side);
      shape('M0 -74 Q14 -99 45 -103 Q54 -81 47 -64 L61 -53 41 -48Z', '#234398', rim, 4);
      shape('M0 -74 Q14 -99 45 -103 Q54 -81 47 -64 L61 -53 41 -48Z', '', ink, 2);
      shape('M7 -76 Q25 -94 43 -97 L29 -86 45 -87Z', '#557dee');
      ctx.restore();
    }
    shape('M-48 -48 Q-43 -86 1 -84 Q49 -86 51 -45 Q51 -14 59 -9 L47 -10 50 1 35 -4 35 5 18 -4 -32 4 -31 -5 -51 1 -47 -9 -59 -7 Q-48 -19 -48 -48Z', '#4a7ccb', ink);
    shape('M-41 -45 Q-37 -70 0 -68 Q42 -67 41 -40 Q42 -5 2 -1 Q-40 -4 -41 -45Z', skin, ink);
    shape('M-36 -28 Q-39 -4 2 -1 Q34 -5 36 -24 Q31 -8 1 -7 Q-25 -6 -36 -28', '#f4a799');
    for (const side of [-1, 1]) {
      mirror(side);
      shape('M23 -20 Q30 -25 35 -18 Q30 -14 23 -20', '#ff9a97');
      if (blink) {
        shape('M10 -29 Q19 -21 30 -29', '', ink, 3.7);
      } else {
        shape('M9 -36 Q16 -43 28 -38 Q32 -19 15 -22 Q7 -24 9 -36Z', '#ffffff');
        shape('M11 -37 Q17 -42 24 -38 Q28 -21 18 -21 Q8 -22 11 -37Z', '#204ab7', ink, 1.6);
        shape('M12 -29 Q19 -25 24 -30 Q22 -18 13 -25Z', '#52d9fb');
        shape('M8 -36 Q19 -44 28 -39 L33 -42 29 -35 Q20 -39 8 -33Z', '#191835');
        shape('M13 -35a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0', '#ffffff');
      }
      ctx.restore();
    }
    shape(cast > 0.4 ? 'M-8 -17Q0 -14 9 -18Q1 0 -8 -17Z' : 'M-7 -15 Q0 -9 8 -17', '#f67676', '#8c3744', 2);
    // 水蓝色短发，额前的发束和侧边翘起的发梢沿用立绘的方向。
    shape('M-46 -8 Q-61 -47 -38 -67 Q-24 -85 4 -79 Q20 -88 39 -66 Q56 -54 49 -23 L55 -17 Q41 -6 33 -20 L37 -16 Q29 -25 36 -46 L30 -42 27 -55 Q19 -41 5 -39 L11 -54 Q2 -41 -10 -39 L-7 -52 Q-19 -41 -33 -44 Q-39 -25 -27 -19 L-36 -20 -30 -10 Q-44 -11 -45 -27Z', '#90caff', ink);
    shape('M-47 -37 Q-46 -78 0 -76 Q-18 -69 -26 -52 L-22 -65Z M-14 -55 Q6 -89 30 -65 Q11 -74 7 -62 L7 -71Z M29 -60 Q47 -52 46 -34Z', '#dbf4ff');
    shape('M-36 -55 -31 -63 -24 -63 -26 -58Z M12 -60 18 -69 17 -61Z M33 -54 38 -51 38 -47Z', white);
    ctx.restore();
  }

  function wandArm(lift: number, cast: number, bob: number) {
    ctx.save();
    ctx.translate(23, 8);
    ctx.rotate(0.12 * bob - 0.38 * lift + 0.2 * cast);
    shape('M4 -4 22 5 18 17 1 10Z', skin, ink);
    shape('M-7 -11 Q12 -18 17 -2 L20 3 10 14 -7 8Z', white, ink);
    shape('M-3 3 11 -3 5 5 13 7 9 12 -3 7Z', '#b6c8f2');
    ctx.translate(19, 11);
    ctx.rotate(-0.35 - 0.38 * lift + 0.2 * cast);
    shape('M-3 -6H22V6H-3', skin, ink);
    ctx.translate(21, 0);
    ctx.save();
    // 手腕反向转动，抬手时让杖尖始终留在发梢外侧。
    ctx.rotate(1.24 + 0.35 * lift + 0.21 * cast - 0.06 * bob);
    shape('M-2 16 -3 -64 3 -64 2 16Z', '#ffe08b', ink, 2.8);
    ctx.translate(0, -65);
    ctx.rotate(0.5 * bob + cast);
    ctx.scale(1 + 0.24 * cast, 1 + 0.24 * cast);
    shape('M0 -16a16 16 0 1 0 0 32a16 16 0 1 0 0 -32', '#184582', '#ffdf9e', 2.5);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      shape('M0 0V-19 M-4 -12 0 -8 4 -12', '', '#cfffff', 3.4);
      if (cast > 0) {
        ctx.save();
        ctx.globalAlpha *= cast;
        shape('M0 -24 2 -28 0 -38 -2 -28Z', '#fcffff');
        ctx.restore();
      }
    }
    shape('M0 -7 6 0 0 7 -6 0Z', white, '#5abaf6', 1);
    ctx.restore();
    shape('M-5 -6 Q5 -11 8 -2 Q11 8 0 8 Q-7 8 -5 -6Z', skin, ink, 2);
    ctx.restore();
  }

  function dress(bob: number, cast: number) {
    for (const side of [-1, 1]) {
      mirror(side);
      ctx.translate(11, 51);
      ctx.rotate(-0.1 + side * 0.12 * bob - (side === 1 ? 0.27 : 0));
      shape('M-7 0 7 0 6 32 -6 33Z', '#e7f3ff', ink);
      shape('M-7 28 7 27 Q18 37 10 41 Q-7 46 -7 34Z', '#21448c', ink);
      shape('M-4 32H8', '', '#87caff', 2);
      ctx.restore();
    }
    ctx.save();
    ctx.rotate(0.05 * bob - 0.08 * cast);
    shape('M-19 20 Q-25 40 -47 56 Q-4 78 48 56 Q24 38 19 20Z', '#275ac4', ink, 3);
    shape('M-18 28 -17 55 -37 56Z M-5 28 16 59 2 61Z M14 25 38 55 26 57Z', '#639bf8');
    shape('M-43 57 -30 47 -24 61 -12 50 0 63 13 49 24 60 31 46 44 56 Q2 75 -43 57Z', white);
    ctx.restore();
    shape('M-22 22 -28 -4 28 -4 20 23Z', '#305dd1', ink);
    shape('M-24 0 -8 10 0 2 9 10 24 0Z', white);
    shape('M0 6 -14 2 -14 14 -5 10 -10 23 0 15 9 23 6 10 15 14 14 1Z', '#f24341', '#832948', 1.8);
    shape('M-29 5 -43 22 -29 32 -22 25 -30 19 -20 12Z', skin, ink);
    shape('M-22 -6 Q-35 -8 -40 9 L-28 17 -19 10Z', white, ink);
    shape('M-36 9 -29 2 -29 9 -22 7 -29 14Z', '#c1cfee');
  }

  return (seconds: number, section: Section = 'opening', level: IceLevel = 'Normal') => {
    const phase = seconds * Math.PI;
    const bob = Math.sin(phase);
    const offset = (section === 'opening' ? openingTime(seconds,level) : seconds) - iceBeat.start;
    let delta = offset - Math.round(offset / iceBeat.interval) * iceBeat.interval;
    if (section === 'freeze') {
      const time = freezePhase(seconds, level);
      const { start, stop, fan, thaw } = freezeBeat;
      const castAt = [start, stop, fan, thaw].find((t) => Math.abs(time - t) < 0.5);
      delta = castAt === undefined ? 1 : time - castAt;
    }
    const pulse = (t: number, radius: number) => Math.abs(t) < radius ? Math.cos(t * Math.PI / (2 * radius)) ** 2 : 0;
    const lift = pulse(delta + 0.19, 0.24);
    const cast = pulse(delta - 0.08, 0.32);
    ctx.save();
    ctx.translate(0, 2.8 * bob - 1.6 * lift);
    ctx.scale(0.4, 0.4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    wings(Math.sin(phase * 2), cast);
    wandArm(lift, cast, bob);
    dress(bob, cast);
    head(0.045 * Math.cos(phase) + 0.08 * lift - 0.1 * cast, Math.abs(seconds % 4 - 1.48) < 0.075, cast);
    ctx.restore();
  };
}
