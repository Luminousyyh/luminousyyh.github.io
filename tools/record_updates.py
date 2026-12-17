"""CPU teaching example. Run with the Luminousyyh/CoRE repository on PYTHONPATH."""
import json
import torch
import random
from pathlib import Path
from crrm_lab.common import TRM_ROOT
from crrm_lab.models import LabPool, LabUpdate
from repairs.xrrm_paper_protocol_v1.protocol import Config
from repairs.xrrm_paper_protocol_v2.model import load_trm_inner, token_loss

def count_solutions(a):
    if 0 not in a:
        return 1
    def choices(i):
        r,c=divmod(i,9)
        used=set(a[r*9:r*9+9]+a[c::9]+[a[x*9+y] for x in range(r//3*3,r//3*3+3) for y in range(c//3*3,c//3*3+3)])
        return set(range(1,10))-used
    _,idx,d=min((len(opts),i,opts) for i,v in enumerate(a) if not v for opts in [choices(i)])
    total=0
    for v in d:
        a[idx]=v
        total+=count_solutions(a)
        a[idx]=0
        if total>=2:break
    return total

def sudoku():
    rng=random.Random(2903)
    def perm(items):return rng.sample(items,len(items))
    def axis():return [3*g+i for g in perm(range(3)) for i in perm(range(3))]
    digits=perm(range(1,10))
    rows,cols=axis(),axis()
    target=[digits[(3*r+r//3+c)%9] for r in rows for c in cols]
    clues=target.copy()
    for i in perm(range(81)):
        clues[i]=0
        if count_solutions(clues)!=1:clues[i]=target[i]
        if clues.count(0)==51:break
    assert count_solutions(clues)==1 and clues.count(0)==51
    return target,clues

def pack(a):return ''.join(str(x) for x in a)
def run():
    torch.set_num_threads(1)
    torch.manual_seed(17)
    cfg=Config(seed=17,hidden_size=64,num_heads=4,h_cycles=3,l_cycles=2,l_layers=1,
               puzzle_emb_ndim=64,puzzle_emb_len=1,batch_size=1,
               train_candidates=3,train_max_steps=1,total_updates=512,
               lr=0.003,puzzle_emb_lr=0.001,weight_decay=0.05,
               warmup_updates=8,forward_dtype="float32",diagnostic_adamw=True).validate()
    target,clues=sudoku()
    batch=dict(inputs=torch.tensor([clues])+1,labels=torch.tensor([target])+1,puzzle_identifiers=torch.tensor([0]))
    cache=[]
    class RecordingPool(LabPool):
        def reasoning_step(self,*args,**kwargs):
            result=super().reasoning_step(*args,**kwargs)
            cache.append(result[1].detach().clone())
            return result
    inner,_=load_trm_inner(TRM_ROOT,cfg,{"seq_len":81,"vocab_size":11,"num_puzzle_identifiers":1})
    pool=RecordingPool(inner,cfg,winner_rule="min").train()
    update=LabUpdate(pool,cfg)
    pool.bind_update_counter(lambda:update.update)
    rows=[]
    for turn in range(cfg.total_updates):
        cache.clear()
        step=pool.training_step(batch,pool.initial_carry(3,"cpu"),3)
        explore,replay=cache
        losses=token_loss(explore,batch['labels'].expand(3,-1))
        w=int(step.winner.item())
        assert w==int(losses.argmin())
        loss=float(step.task_loss.detach())
        assert abs(loss-token_loss(replay,batch['labels']).item())<1e-9
        assert abs(loss-losses[w].item())<0.0001
        pred=(replay.argmax(-1)[0]-1).clamp_min(0).tolist()
        err=sum(v!=u for v,u in zip(pred,target))
        result=update(step)
        assert result.update == turn+1
        rows.append([round(loss,7),round(float(step.loss.detach()),7),w,pack(pred),*[round(float(x),7) for x in losses]])
        if turn<3 or turn%20==19:print(turn+1,round(loss,5),err,w,flush=True)
    out=dict(seed=17,clues=pack(clues),target=pack(target),steps=rows)
    file=Path(__file__).with_name("updates.js")
    file.write_text("// Single-board CoRe CPU demonstration, not a benchmark. One row per optimizer update.\n"
                    "// [task loss, task + Q loss, winner index, pre-update replay prediction (0 = non-digit), exploration losses 0/1/2]\n"
                    "const coreUpdates = "+json.dumps(out,separators=(',',':'))+";\n",encoding='utf8')
    print('recorded',len(rows),'torch',torch.__version__)
if __name__=="__main__":run()
