// Keep the measured timestamps and counts independent of the reconstructed
// trajectories. All 222 ranks now have dedicated motion models.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { sample } from './observations.mjs';

const root=process.argv[2], output=join(root,'fits');
mkdirSync(output,{recursive:true});
for(const id of process.argv.slice(3)){
  const no=Number(id);
  const {part,times,hist}=sample(readFileSync(join(root,no+'.raw')));
  writeFileSync(join(output,no+'.json'),JSON.stringify({no,part,times,hist,result:[]}));
}
