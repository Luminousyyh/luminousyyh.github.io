"""Recompute article II's mass and cost bounds from the accompanying table.
Python 3.10+, standard library. See the article for the sampling protocol.
"""
import csv
import math
from pathlib import Path

source = Path(__file__).with_name('sphere-128.csv')
if not source.exists():
    source = Path(__file__).resolve().parents[2] / 'blog/data/sphere-128.csv'
with source.open(encoding='utf-8', newline='') as f:
    rows = list(csv.DictReader(f))
n = len(rows)
N = sum(int(r['count']) for r in rows)
a = [float(r['a']) for r in rows]
lo = [float(r['lower']) for r in rows]
hi = [float(r['upper']) for r in rows]
counts = [int(r['count']) for r in rows]
x = [tuple(float(r[f'x{i+1}']) for i in range(128)) for r in rows]
b = [float(r['w'])-math.fsum(v*v for v in point) for point,r in zip(x,rows)]
assert n == 256 and N == 4194304 and math.isclose(sum(a),1)
assert all(0 < L < k/N < H < 1 for L,k,H in zip(lo,counts,hi))

# Direct tail sums check both Clopper--Pearson endpoints without any library.
def tail(p,k,step):
    term=math.exp(math.lgamma(N+1)-math.lgamma(k+1)-math.lgamma(N-k+1)
                  +k*math.log(p)+(N-k)*math.log1p(-p))
    total=term
    while term>total*1e-15:
        if step==1:
            term*=(N-k)/(k+1)*p/(1-p)
        else:
            term*=k/(N-k+1)*(1-p)/p
        k+=step
        total+=term
    return total

for L,k,H in zip(lo,counts,hi):
    for actual in [tail(L,k,1),tail(H,k,-1)]:
        assert math.isclose(actual, .05/(2*n), rel_tol=1e-6)
bounds = [max(abs(ai-L),abs(ai-H)) for ai,L,H in zip(a,lo,hi)]
delta = [k/N-ai for k,ai in zip(counts,a)]
radius = max(2*math.dist(xi,xj)+bj-bi for xi,bi in zip(x,b) for xj,bj in zip(x,b))
Utv = math.fsum(bounds)/2
print('max error (pp)', 100*max(map(abs,delta)))
print('simultaneous upper bound (pp)', 100*max(bounds))
print('labels outside intervals (1-based)',[i+1 for i in range(n) if not lo[i]<=a[i]<=hi[i]])
print('empirical TV',math.fsum(map(abs,delta))/2)
print('upper bound on TV',Utv)
print('maximum slack',radius)
print('upper bound on repaired plan cost gap',Utv*radius)
assert .09726 < Utv*radius < .09727
