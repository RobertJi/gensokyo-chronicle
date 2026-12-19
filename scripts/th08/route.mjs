// Generate a paper-crane path in the same field used by the browser.
// JavaScript offline on Node, no dynamic pathfinding in the player.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { solve } from './plan.mjs';
import { unpack } from '../../src/lib/th08/motion.ts';
const root=process.argv[2];
mkdirSync(join(root,'paths'),{recursive:true});
for(const id of process.argv.slice(3)){
  const bytes=readFileSync(join(root,'compiled',id+'.bin'));
  const c=unpack(new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2));
  const best=solve(c);
  writeFileSync(join(root,'paths',id+'.json'),JSON.stringify(best));
  console.log(id,best.hz,best.min.toFixed(2),best.at.toFixed(2),best.hits);
}
