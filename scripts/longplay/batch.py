from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,sys,subprocess,re
root=Path(sys.argv[1])
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
def plan(k):
    r=subprocess.run(['node','scripts/longplay/plan.mjs',str(root),k],capture_output=True,text=True,encoding='utf-8')
    (root/f'{k}.result').write_text(r.stdout+r.stderr,encoding='utf-8')
    print(r.stdout.rstrip() if not r.returncode else k+' ERR '+r.stderr[:280],flush=True)
with ThreadPoolExecutor(7) as pool:
    list(pool.map(plan,[k for k in sheet if len(sys.argv)<3 or re.fullmatch(sys.argv[2],k)]))
