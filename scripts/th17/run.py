from concurrent.futures import ThreadPoolExecutor
import sys,subprocess
from pathlib import Path
root=Path(sys.argv[1])
mode=sys.argv[2]
def run(n):
    res=subprocess.run(['node','scripts/th17/build.mjs',str(root),mode,str(n)],capture_output=True,text=True,encoding='utf8')
    print(n,'ERROR',res.stderr[:600],flush=True) if res.returncode else print(res.stdout.strip()or str(n),flush=True)
    return res.returncode
with ThreadPoolExecutor(7) as pool:
    codes=list(pool.map(run,sys.argv[3:]or range(1,102)))
sys.exit(max(codes))
