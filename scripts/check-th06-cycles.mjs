/** node scripts/check-th06-cycles.mjs [--report] [--chime 亮点文件.json] */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { makeChart } from '../src/lib/th06/chart.ts';
import { freezeStart, rhythm, stopped } from '../src/lib/th06/scarlet.ts';
import { reference, nextFrame, sourceURL } from '../src/lib/th06/reference.ts';
import { sources } from '../src/lib/th06/guide.ts';
import { patternAt, bossAt } from '../src/lib/iceTimeline.ts';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const cards = read('src/data/cards/th06.json');
const routes = read('src/lib/th06/routes.json');
const windows = read('src/lib/th06/windows.json');
const samples = read('scripts/th06-cycle-probes.json');
const bursts = read('scripts/th06-bursts.json');
const frozen = read('scripts/th06-freeze.json');
const motion = read('scripts/th06-motion.json');
assert.deepEqual(Object.keys(motion).sort(), Object.keys(windows).sort());
const previous = {...read('scripts/th06-probes.json'), ...read('scripts/th06-extra-probes.json')};
assert.deepEqual(Object.keys(samples).sort(), Object.keys(windows).sort());
const traceIndex = process.argv.indexOf('--frames');
const traceKey = traceIndex < 0 ? undefined : process.argv[traceIndex+1];
const trace = [];
if (traceIndex >= 0) assert.ok(Object.hasOwn(samples,traceKey),'请指定新增档位，例如 --frames 6-Hard');
const fields = cards.flatMap(({no, lv}) => lv.map(rank => [no, rank]));
assert.equal(fields.length, 132);
const quantile = (list, q) => list.toSorted((a,b) => a-b)[Math.floor((list.length-1)*q)];
const fmt = value => value.toFixed(3);
const report = [];
const pending = ['2-Easy', '23-Hard', '26-Hard'];
let tracks = 0, compared = 0, densityCount = 0, total = 0, usable = 0, duplicates = 0, largest = 0, measuredStops = 0, measuredIce = 0, measuredBursts = 0;
const absent = [];
const chimeIndex = process.argv.indexOf('--chime');
const chimePeaks = chimeIndex < 0 ? null : read(process.argv[chimeIndex+1]);
let rotations = 0;

// 可选全量对照。只在采样器可见区内配对，跳过弹源特效，保留自机射击等噪声。
// 从最近的一对开始，每个亮点和模拟弹心在本帧最多使用一次。
function matchChime(chart, rows) {
  const key = '10-' + chart.rank, frames = chimePeaks[key];
  assert.equal(frames.length, rows.length);
  let found = 0, expected = 0, detected = 0;
  let slow = 0, slowMatches = 0;
  for (const [index, [pts, peaks]] of frames.entries()) {
    assert.equal(pts, rows[index][0]);
    const t = pts / 1e6 - chart.clip.start;
    const boss = chart.boss(t);
    const visible = (x, y) => x >= 6 && x < 378 && y >= 31 && y < 420 &&
      Math.hypot(x-boss.x/1.125, y-boss.y/1.125) >= 38;
    const observed = peaks.filter(([x,y]) => visible(x,y));
    const pairs = [];
    const speeds = [];
    chart.visit(t, (_, hue, r, x, y, a, speed) => {
      x /= 1.125;
      y /= 1.125;
      if (!visible(x,y)) return;
      for (let j = 0; j < observed.length; j++) {
        const point = observed[j];
        const squared = (point[0]-x)**2 + (point[1]-y)**2;
        if (squared <= 25) pairs.push([squared, speeds.length, j]);
      }
      speeds.push(speed);
    });
    const matched = new Set(), used = new Set();
    for (const [, id, j] of pairs.sort((a,b) => a[0]-b[0])) {
      if (matched.has(id) || used.has(j)) continue;
      matched.add(id);
      used.add(j);
    }
    const fast = Math.max(...speeds);
    for (const [id, v] of speeds.entries()) {
      if (v < fast * .76) {
        slow++;
        if (matched.has(id)) slowMatches++;
      }
    }
    found += matched.size;
    expected += speeds.length;
    detected += observed.length;
  }
  console.log(key, frames.length, {found, expected, detected, slowMatches, slow},
    fmt(found / expected), fmt(found / detected), slow ? fmt(slowMatches / slow) : '—');
  assert.ok(found / expected >= .8 && found / detected >= .75, key + ' 弹心与录像亮点配对不足');
  if (chart.d >= 2) assert.ok(slowMatches / slow >= .8, key + ' 慢速青弹配对不足');
}

// 实机中最前一排的红弹在起手、第一次折返、第二次折返附近都朝右下。
// 每次都检查折返前后各一批，防止把亮点数的短周期当成发射角的往返。
function checkChime(chart, rows, distances) {
  const key = '10-' + chart.rank;
  const [start, turn, back, count, slow] = [
    [.244, 6.132, 11.971, 12, 0], [.255, 5.848, 11.444, 20, 0],
    [.226, 5.856, 11.508, 36, 6], [.266, 5.632, 11.030, 40, 8],
  ][chart.d];
  assert.ok(Math.abs(back - start - chart.clip.period) < .001 && back + .3 < chart.clip.seconds);
  function batch(time, degrees) {
    const origin = chart.boss(time);
    const grains = [];
    chart.visit(time, (shape, hue, _, x, y, a, v) => {
      if (Math.hypot(x-origin.x, y-origin.y) < 12) grains.push({ shape, hue, a, v });
    });
    assert.equal(grains.length, count, key + ' 每批数量 @ ' + time);
    assert.ok(grains.every(b=>b.shape === 'grain'));
    assert.equal(new Set(grains.map(b=>b.hue)).size, 7);
    const fast = Math.max(...grains.map(b=>b.v));
    assert.equal(grains.filter(b=>b.v < .76 * fast && b.hue === 'cyan').length, slow);
    assert.ok(grains.some(b=>b.hue === 'red' && Math.cos(b.a - degrees * Math.PI / 180) > .9999));
    if (slow) {
      const reverse = (84.55 - (degrees - 50)) * Math.PI / 180;
      assert.ok(grains.some(b=>b.hue === 'green' && Math.cos(b.a - reverse) > .9999));
    }
  }
  batch(start + .01, 50);
  for (const [at, step] of [[turn, -7.5], [back, 7.5]]) {
    batch(at - .10, 50 + step);
    batch(at + .01, 50);
    batch(at + .15, 50 + step);
  }
  // 仓库保留的每帧稀疏样点包含自机、特效，分段核对整轮，避免只命中开场。
  for (let t = start + .4; t < back; t += 1) {
    const values = distances.filter((_, j) => {
      const elapsed = rows[j][0]/1e6 - chart.clip.start;
      return elapsed >= t && elapsed < t+1;
    });
    assert.ok(values.length && quantile(values, .5) < 9, key + ' 弹列偏差 @ ' + t);
  }
  rotations++;
  if (chimePeaks) matchChime(chart, rows);
  return [start, turn, back].map(t => fmt(chart.clip.start + t)).join(' / ');
}

// Full run of dark frames with a known minimum length excludes the short flash at the transition.
function darkSpans(rows) {
  const spans = [];
  for (let i = 0; i < rows.length;) {
    if (rows[i][3] >= 100) { i++; continue; }
    const first = i;
    while (i < rows.length && rows[i][3] < 100) i++;
    if (rows[i-1][0]-rows[first][0] >= 480000 || i === rows.length) spans.push([first,i]);
  }
  return spans;
}
function checkStop(c, rows, clip) {
  const spans = darkSpans(rows);
  const [period, hold] = rhythm(c);
  assert.equal(clip.period, period);
  const [first, last] = spans[0];
  const next = spans[1][0];
  assert.ok(first > 0 && last < next && next + 2 < rows.length, c.id);
  const elapsed = i => rows[i][0]/1e6-clip.start;
  const tolerance = clip.frames[2]/1000 + .001;
  assert.ok(Math.abs(elapsed(first) - freezeStart) < tolerance);
  assert.ok(Math.abs(elapsed(last) - elapsed(first) - hold) < tolerance);
  assert.ok(Math.abs(elapsed(next) - elapsed(first) - period) < tolerance);
  let disagree = 0;
  for (let i = first; i <= next; i++) {
    if (stopped(c,elapsed(i)) !== (i < last || i === next)) disagree++;
  }
  assert.ok(disagree <= 3, c.id + ' 时停边界偏差过大');
  measuredStops++;
  return [first,last,next].map(i=>fmt(rows[i][0]/1e6)).join(' / ');
}

// Use only observed colours and positions to decide which frames look frozen.
// Ignore the colour flash during the initial freeze when locating the later fan.
function checkFreeze(key, rank, rows, clip) {
  const observed = frozen[key];
  assert.deepEqual(observed.map(r=>r[0]),rows.map(r=>r[0]));
  const threshold = quantile(observed.map(r=>r[1]),.92) / 4;
  assert.ok(threshold >= 10);
  const on = observed.map((_,i) =>
    observed.slice(Math.max(0,i-2),i+3).reduce((s,r)=>s+r[1],0) > threshold * 5);
  const first = on.indexOf(true), last = on.indexOf(false,first), next = on.indexOf(true,last);
  assert.ok(first > 0 && first < last && last < next && next+2 < observed.length);
  const fan = observed.findIndex((r,i) => r[0] - observed[first][0] > 600000 &&
    r[2] >= 12 && observed[i+1]?.[2] >= 12);
  assert.ok(first < fan && fan < last);
  const times = [first,fan,last,next].map(i=>observed[i][0]/1e6);
  assert.ok(Math.abs(times[3]-times[0]-clip.period)<.001);
  let errors = 0, blue = -1;
  for (let i = 0; i <= next+1; i++) {
    let still = false;
    patternAt(observed[i][0]/1e6-clip.start,rank,(kind,x,y,angle,scale,speed)=>{
      if (kind === 'frozen' && speed === 0) still = true;
      if (kind === 'blue' && blue < 0) blue = i;
    },'freeze');
    if (still !== on[i]) {
      assert.ok([first,last,next].some(j=>Math.abs(i-j)<=1),key+' 非边界帧冻结状态不一致');
      errors++;
    }
  }
  assert.ok(Math.abs(blue-fan) <= 1 && errors <= 3,key+' 冻结边界偏差过大');
  measuredIce++;
  return times.map(fmt).join(' / ');
}

function peakFrames(times,series,start,end,gap,count) {
  const indices = [];
  const candidates = times.map((_,i)=>i).filter(i=>times[i]>=start && times[i]<end);
  for (const i of candidates.sort((a,b)=>series[b]-series[a])) {
    if (indices.every(j=>Math.abs(times[i]-times[j])>gap)) indices.push(i);
    if (indices.length === count) break;
  }
  assert.equal(indices.length,count);
  return indices.sort((a,b)=>a-b);
}

function checkAlternation(c,rows,clip) {
  const observed = bursts['2-'+c.rank];
  assert.deepEqual(observed.map(r=>r[0]),rows.map(r=>r[0]));
  const times = rows.map(([pts])=>pts/1e6-clip.start);
  const model = times.map(t=>{
    const p = c.boss(t);
    let blue = 0, cyan = 0;
    c.visit(t,(_,color,r,x,y)=>{
      if (Math.hypot(x-p.x,y-p.y) >= 50*1.125) return;
      if (color === 'blue') blue++;
      if (color === 'cyan') cyan++;
    });
    return [t,blue,cyan,blue];
  });
  const detect = data => [1,2,3].flatMap(column=>{
    const raw = data.map(row=>row[column]);
    const smooth = raw.map((v,i)=>((raw[i-1]??0)+v+(raw[i+1]??0))/3);
    const next = column === 3;
    const peaks = peakFrames(times,smooth,next ? 5.68 : 0,next ? 6.56 : 4.5,.62,next ? 1 : 4);
    assert.ok(peaks.every(i=>smooth[i]>=8));
    return peaks.map(i=>({i,column}));
  }).sort((a,b)=>a.i-b.i);
  const actual = detect(observed), simulated = detect(model);
  for (const marks of [actual,simulated]) {
    assert.deepEqual(marks.map(p=>p.column),[1,2,1,2,1,2,1,2,3]);
  }
  const difference = Math.max(...actual.map(({i},j)=>Math.abs(i-simulated[j].i)));
  const first = observed[actual[0].i][0]/1e6, next = observed[actual[8].i][0]/1e6;
  assert.ok(difference<=2 && Math.abs(next-first-clip.period)<.001);
  measuredBursts++;
  return fmt(first)+'（±'+difference+' 帧） / '+fmt(next);
}

// Ice Fall has eleven releases and Hailstorm eight. Extract peaks independently of the
// model and compare their times, including the first peak after the switch.
function checkBursts(key,rank,rows,clip) {
  const observed = bursts[key];
  const hail = key.startsWith('5-');
  const size = hail ? 8 : 11;
  assert.deepEqual(observed.map(r=>r[0]),rows.map(r=>r[0]));
  const times = observed.map(([t])=>t/1e6-clip.start);
  const model = times.map(t=>{
    let count = 0;
    const p = bossAt(t,rank);
    patternAt(t,rank,(kind,x,y,angle,scale)=>{
      if (kind !== 'gold' && scale >= 1 && Math.hypot(x-p.x,y-p.y) < 40*1.125) count++;
    });
    return count;
  });
  function peaks(series,offset,num) {
    return peakFrames(times,series,hail ? offset+.25 : .23,hail ? offset+2.97 : clip.period+.64,hail ? .23 : .32,num);
  }
  const marks = [], starts = [];
  for (const group of hail ? [0,1] : [0]) {
    const raw = observed.map(row=>row[group+1]);
    const num = hail ? size : size+1;
    const found = peaks(raw,group*clip.period,num);
    const simulated = peaks(model,group*clip.period,num);
    const maxError = Math.max(...found.map((idx,i)=>Math.abs(idx-simulated[i])));
    assert.ok(found.every(i=>raw[i]>=(hail ? 12 : 3)) && maxError<=2,key+' 发射时刻偏差过大');
    marks.push(fmt(observed[found[0]][0]/1e6)+'（±'+maxError+' 帧）');
    starts.push(observed[found[0]][0]/1e6);
    if (!hail) {
      starts.push(observed[found[size]][0]/1e6);
      marks.push(fmt(starts[1]));
    }
  }
  assert.ok(Math.abs(starts[1]-starts[0]-clip.period)<.001);
  measuredBursts++;
  return marks.join(' / ');
}

// A diagnostic distance to the nearest rendered symbol. Spot colour and identity
// are unknown, so a small distance is not a pass criterion for a trajectory.
function errors(points, dots) {
  const distances = [];
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i], y = points[i+1];
    let closest = 384**2 + 448**2;
    for (let j = 0; j < dots.length; j += 2) {
      closest = Math.min(closest, (x-dots[j])**2 + (y-dots[j+1])**2);
    }
    distances.push(Math.sqrt(closest));
  }
  return quantile(distances,.5);
}

// Compare the entire first period, without sliding the simulation to whichever lag looks best.
// Ignore later periods for alignment. Use any overlap with the next period to test recurrence.
function correlation(a, b) {
  assert.equal(a.length, b.length);
  const mean = xs => xs.reduce((v, x) => v+x, 0) / xs.length;
  const x = mean(a), y = mean(b);
  let xy = 0, xx = 0, yy = 0;
  for (let i = 0; i < a.length; i++) {
    xy += (a[i]-x)*(b[i]-y);
    xx += (a[i]-x)**2;
    yy += (b[i]-y)**2;
  }
  return xx && yy ? xy/Math.sqrt(xx*yy) : 0;
}
function compare(rows, model, clip, column) {
  const smooth = xs => xs.slice(6).map((_,i)=>xs.slice(i,i+7).reduce((a,b)=>a+b,0)/7);
  const n = Math.round(clip.period*1000/clip.frames[2]);
  const raw = rows.map(row=>row[column]);
  const full = smooth(raw);
  const m = Math.min(full.length-n,n);
  return {
    recurrence: correlation(full.slice(0,m),full.slice(n,n+m)),
    overlap: m/n,
    match: correlation(smooth(raw.slice(0,n)),smooth(model.slice(0,n))),
  };
}

for (const [no, rank] of fields) {
  const key = no+'-'+rank;
  const clip = reference(String(no),rank);
  const rows = samples[key];
  if (!clip) {
    assert.ok(!rows && !previous[key]);
    const card = makeChart(String(no), rank, routes[key]);
    assert.ok(!card.clip);
    assert.deepEqual(sources(card).map(([label]) => label), ['攻略 ↗']);
    absent.push(key);
    report.push([key, '待补同档录像','—','—','—','—','—','—','—']);
    continue;
  }
  const source = '['+clip.video+(clip.part ? ' P'+clip.part : '')+']('+sourceURL(clip)+')';
  const interval = fmt(clip.start)+'–'+fmt(clip.start+clip.seconds);
  if (previous[key]) {
    assert.ok(!rows);
    const data = previous[key];
    assert.equal(data.length,clip.frames[0], key);
    const marked = data.filter(row => row.slice(2).some(layer => layer?.length)).length;
    report.push([key, '分层取样', source, interval, marked+'/'+data.length, '[见原表](th06-demos.md)', '—', '—', '—']);
    continue;
  }
  const ice = no >= 4 && no <= 7;
  const section = no === 6 ? 'freeze' : no === 7 ? 'blizzard' : 'opening';
  const chart = ice ? null : makeChart(String(no), rank, routes[key]);
  if (chart) assert.equal(sources(chart)[1][1],sourceURL(clip));
  const {first, end} = windows[key];
  const [count,offset,step] = clip.frames;
  assert.equal(rows.length,count);
  assert.equal(rows[0][0],first);
  assert.ok(first >= clip.start*1e6-1 && first-clip.start*1e6 < step*1000+1000);
  assert.ok(rows.at(-1)[0] < end && end-rows.at(-1)[0] <= step*1000+1000);
  assert.ok(clip.seconds > 0 && clip.seconds < 27.5);
  if (clip.period) assert.ok(clip.period < clip.seconds, key);
  const counts = [], central = [];
  const drift = new Map(motion[key].map(([t,n,x,y,v]) => [t,{n,x,y,v}]));
  const speeds = [], estimates = [], offsets = [], lateral = [];
  assert.equal(drift.size, motion[key].length);
  let tracked = 0;
  const distances = [], frameDistances = [];
  for (let index = 0; index < count; index++) {
    const [pts, dup, n, shadow, core, ...xy] = rows[index];
    assert.ok(xy.length%2 === 0 && xy.length <= 12 && core <= n && shadow >= 0 && shadow <= 255);
    assert.ok(xy.every((p,i) => Number.isInteger(p) && p >= 0 && p < (i%2 ? 448 : 384)));
    assert.ok(dup === 0 || (index > 0 && dup === 1));
    const seconds = pts / 1e6 - clip.start;
    const expected = (offset+index*step)/1000;
    const delta = Math.abs(seconds-expected)*1000;
    largest = Math.max(largest,delta);
    assert.ok(delta < 1.05,key+' PTS error '+delta);
    if (index) assert.ok(Math.abs((pts-rows[index-1][0])/1000-step)<1.15, key+' PTS gap');
    const forward = nextFrame(clip, expected);
    assert.ok(forward > expected && Math.abs(forward - (index+1 === count ? clip.seconds : expected+step/1000)) < 1e-7);
    total++;
    duplicates += dup;
    const dots = [];
    const recorded = drift.get(pts);
    if (recorded) {
      assert.ok(!dup && recorded.n >= 6 && recorded.v >= 40 && recorded.v <= 270);
      tracked++;
    }
    const moving = [], dx = [];
    const push = (x,y,speed,angle) => {
      if (recorded && x>0 && x<432 && y/1.125>110 && y/1.125<385 && speed/1.125>40 && speed/1.125<270) {
        moving.push(speed/1.125);
        dx.push(Math.cos(angle)*speed/1.125);
      }
      assert.ok(Number.isFinite(x+y));
      if (x>=0 && x<=432 && y>=0 && y<=504) dots.push(x/1.125, y/1.125);
    };
    if (ice) patternAt(seconds,rank,(_,x,y,a,scale,v)=>push(x,y,v,a+Math.PI/2),section);
    else chart.visit(seconds,(shape,_,r,x,y,a,v) => {
      if (shape !== 'guide' && shape !== 'beam' && r > 0) push(x,y,v,a);
    });
    if (recorded && moving.length >= 6) {
      const speed = quantile(moving,.5);
      speeds.push(recorded.v);
      estimates.push(speed);
      offsets.push(Math.abs(speed-recorded.v));
      lateral.push(quantile(dx,.5));
    }
    let near = 0;
    for (let i = 0; i < dots.length; i+=2) {
      if ((dots[i]-192)**2 + (dots[i+1]-90)**2 < 93**2) near++;
    }
    central.push(near);
    counts.push(dots.length / 2);
    const distance = xy.length ? errors(xy, dots) : null;
    frameDistances.push(distance ?? Infinity);
    if (distance !== null) {
      distances.push(distance);
      usable++;
    }
    if (key === traceKey) {
      const value = moving.length >= 6 ? Math.round(quantile(moving,.5)) : '';
      trace.push([index+1,pts,seconds.toFixed(6),dup,n,dots.length/2,xy.length/2,distance?.toFixed(2),
        recorded?.v,value,clip.study === 'stop' ? Number(shadow<100) : '',
        clip.study === 'stop' ? Number(stopped(chart,seconds)) : '',
        frozen[key]?.[index][1],frozen[key]?.[index][2],bursts[key]?.[index][1],no === 2 ? bursts[key]?.[index][2] : '',bursts[key]?.[index][no === 2 ? 3 : 2]].join(','));
    }
  }
  assert.equal(tracked,drift.size,key+' 速度时间戳缺失');
  tracks += tracked;
  compared += speeds.length;
  const speedSummary = !speeds.length ? '—' :
    [speeds.length, Math.round(quantile(speeds,.5)), Math.round(quantile(estimates,.5)), Math.round(quantile(offsets,.5))].join(' / ');
  if (!traceKey && process.argv.includes('--speed')) console.log(key, Math.round(100*speeds.length/count),speedSummary);
  if (no === 17 || no === 21) {
    const sign = no === 17 ? -1 : 1;
    assert.ok(sign*quantile(motion[key].map(row=>row[2]),.5)>30 && sign*quantile(lateral,.5)>30, key+' 横向漂移');
  }
  const stop = clip.study === 'stop';
  const freeze = clip.study === 'freeze';
  const burst = clip.study === 'burst';
  const marks = no === 10 ? checkChime(chart,rows,frameDistances) :
    no === 2 ? checkAlternation(chart,rows,clip) : burst ? checkBursts(key,rank,rows,clip) : stop ? checkStop(chart,rows,clip) : freeze ? checkFreeze(key,rank,rows,clip) : '—';
  let score = '—';
  if (clip.period && !stop) {
    const all = compare(rows, counts, clip, 2), middle = compare(rows,central,clip,4);
    score = [all.overlap,all.recurrence,all.match].map(fmt).join(' / ');
    if (!traceKey && process.argv.includes('--scores')) console.log(key,score,fmt(middle.recurrence),fmt(middle.match));
    if (clip.study === 'cadence' || no === 2) {
      assert.ok(clip.period >= 1 && all.overlap >= .25 && all.recurrence >= .8 && all.match >= .8, key+' 密度对照不成立');
      if (!burst) densityCount++;
    }
  }
  const state = no === 10 ? '旋向往返 '+clip.period+' s' : no === 2 ? '蓝青交替' : burst ? (no === 4 ? '十一波时序' : '八波时序') : freeze ? '冻结周期' : stop ? '时停周期' : clip.study === 'cadence' ? '密度对照 '+clip.period+' s' :
    clip.period ? '候选 '+clip.period+' s' : '区间取样';
  const diagnostic = [0.5,0.9].map(q => quantile(distances,q).toFixed(1)).join(' / ');
  report.push([key, state, source, interval, distances.length+'/'+count, diagnostic, speedSummary, score, marks]);
}
assert.equal(Object.keys(previous).length + Object.keys(samples).length + absent.length, fields.length);
assert.equal(measuredStops,12);
assert.equal(measuredIce,4);
assert.equal(measuredBursts,7);
assert.equal(rotations,4);
assert.equal(densityCount,21);
assert.deepEqual(absent,pending);
if (traceKey) {
  assert.equal(trace.length,samples[traceKey].length);
  console.log('frame,pts_us,simulation_s,possible_duplicate,peaks,particles,probes,nearest_px,observed_px_s,simulated_px_s,dimmed,stopped,still_white,blue,blue_origin_1,cyan_origin_1,blue_origin_2');
  console.log(trace.join('\n'));
} else console.log({tracks, compared, total, usable, duplicates, maxStepErrorMs: +largest.toFixed(4), measuredStops, measuredIce, measuredBursts, rotations, densityCount, absent});
if (!traceKey && process.argv.includes('--report')) {
  const timing = measuredStops+measuredIce+measuredBursts+rotations;
  const candidates = Object.values(windows).filter(clip=>clip.period).length - timing - densityCount;
  const pendingCount = Object.keys(windows).length - timing - densityCount - candidates;
  const intro = [
    '# 《红魔乡》原版 132 档实机对照记录','',
    '由 `node scripts/check-th06-cycles.mjs --report` 从录像样点和网站当前模拟生成。每一行对应一张符卡的一个难度。时间以原片分 P 为准，单位为秒。','',
    '实机取样只说明有同档录像。出弹、冻结、时停、密度和分层位置各自独立核对，任何一项通过都不足以证明首轮所有弹层完整还原。下列测量包含参与拟合的原片。','',
    '本批 '+Object.keys(samples).length+' 档共 '+total+' 帧，其中 '+usable+' 帧有亮点坐标，'+duplicates+' 帧疑似重复。还原时间戳的最大偏差为 '+largest.toFixed(3)+' 毫秒。另有 '+Object.keys(previous).length+' 档使用[此前的分层取样](th06-demos.md)，缺同档证据的有 '+absent.join('、')+'。','',
    '新增档位中，'+timing+' 档核对了特定事件从一轮到下一轮的时序，'+densityCount+' 档只做密度对照，'+candidates+' 档有待核的候选间隔，'+pendingCount+' 档尚未确认周期。','',
    '- '+measuredBursts+' 档出弹时序记录两组首波峰值时间。No. 2 核对八波蓝青交替及下轮起手，No. 4 核对首轮十一波至下轮首波，No. 5 核对连续两组各八波。括号内为所测波峰与模拟的最大帧差。只检查出弹节奏，数量和落向未逐颗核对。',
    '- No. 10 四档核对七色弹列的首轮往返。事件列依次为原片中起手、第一次换向和再次换向的拟合时刻。每 48 批换向一次，发射点持续下降。另见[逐帧配对方法](th06-demos.md#彩虹的风铃)。',
    '- '+measuredIce+' 档冻结周期记录冻结、蓝弹出现、静止亮点减少和下一次冻结的绝对时间。逐帧对照模拟中白弹的冻结状态，静止亮点的阈值与蓝弹起点见[提取方法](th06-demos.md)。单颗白弹的随机方向没有逐颗比对。',
    '- 时停周期记录背景持续变暗、恢复、下一次持续变暗的绝对时间。每帧比较模拟中的停顿状态，结论只适用于时停节奏。',
    '- '+measuredStops+' 档有时停周期记录，'+densityCount+' 档仅标注密度对照。密度列依次列出下一轮能比较的比例、原片两轮的相关系数、原片首轮与模拟的相关系数。比较时取全场亮点数和模拟粒子数，按原片时间步长做 7 帧滑动平均，计算皮尔逊相关系数。仅当候选周期至少 1 秒、下一轮至少可比较四分之一、两项相关系数均不低于 0.8，才考虑显示密度对照。阈值是本站筛查标准。亮点包含噪声，相关性高也可能来自起手时画面逐渐变密。',
    '- 候选秒数来自录像中相邻发射波、颜色或亮点分布变化。子波也可能重复，未证明整套动作复现。区间取样只标示可以逐帧检查的范围。',
    '- 速度列为可比较的帧数、实机速度中位数、模拟速度中位数、逐帧速度绝对差的中位数。单位为原场地像素每秒。'+tracks+' 帧有至少六条连续亮点轨迹，'+compared+' 帧同时有足够的模拟粒子可比。空白表示没有可靠速度样本。最近邻追踪在密集、遮挡和快速运动时可能低估速度。',
    '- 亮点距离为每帧样点到模拟最近弹心的中位距离，再取全段 P50 和 P90，单位为 384 × 448 场地像素。缺弹的帧按场地对角线计。原片可能测到自机射击、特效或背景，密集弹幕也容易匹配到邻弹。此列用于定位偏差，不能替代逐层弹道核验。','',
    '| 编号与难度 | 对照范围 | 实机 | 取样区间 | 有点帧 / 总帧 | 亮点距离 | 速度（帧 / 实 / 模 / 差） | 密度（比例 / 跨轮 / 模拟） | 事件时刻 |',
    '|---|---|---|---:|---:|---:|---:|---:|---:|',
  ];
  writeFileSync('docs/th06-cycles.md',[...intro,...report.map(row=>'| '+row.join(' | ')+' |'),''].join('\n'));
}
