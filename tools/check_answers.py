# Run from the main folder: python tools/check_answers.py
# Needs Node.js, and: pip install rdkit numpy
# Recalculates every calc / num / order answer of World 2 with RDKit and NumPy
import json,subprocess,math,numpy as np
from rdkit import Chem
from rdkit.Chem import GraphDescriptors as G,rdMolDescriptors as R,Descriptors as D
C=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');eval(['js/brand.js','js/content.js','js/content2.js'].map(f=>fs.readFileSync(f,'utf8')).join('')+';console.log(JSON.stringify({L:LEVELS2,P:POOL2}))')"]))
its=[(l['id'],i) for l in C['L'] for i in l['items']]+[('exam '+k,i) for k,v in C['P'].items() for i in v]
L=lambda s:np.array([float(x) for x in s.split(',')]); W=lambda s:Chem.GetDistanceMatrix(Chem.MolFromSmiles(s)).sum()/2
def val(it,c):
    k,_,a=c.partition(':'); m=Chem.MolFromSmiles(it['mol']) if it.get('mol') else None
    if k=='x': return eval(a,{'log10':math.log10})
    if k=='hbd': return R.CalcNumLipinskiHBD(m)
    if k=='hba': return R.CalcNumLipinskiHBA(m)
    if k=='rot': return R.CalcNumRotatableBonds(m)
    if k=='deg': return m.GetAtomWithIdx(int(a)).GetDegree()
    if k=='term':
        i,j=map(int,a.split('-')); assert m.GetBondBetweenAtoms(i,j); return (m.GetAtomWithIdx(i).GetDegree()*m.GetAtomWithIdx(j).GetDegree())**-.5
    if k=='randic': return G.Chi1(Chem.MolFromSmiles(a) if a else m)
    if k=='dv': z,v,h=map(int,a.split(',')); return (v-h)/(z-v-1)
    if k=='A': return m.GetNumAtoms()
    if k in('P1','P2'): return len(Chem.FindAllPathsOfLengthN(m,int(k[1])))
    if k=='k1': return G.Kappa1(m)
    if k=='k2': return G.Kappa2(m)
    if k in('tA','tB','tC','tan','dice','cos'):
        x,y=[np.array([int(t) for t in r[1]]) for r in it['rows'][:2]]; A,B,c=x.sum(),y.sum(),(x&y).sum()
        return dict(tA=A,tB=B,tC=c,tan=c/(A+B-c),dice=2*c/(A+B),cos=c/math.sqrt(A*B))[k]
    if k=='mean': return L(a).mean()
    if k=='sd': return L(a).std()
    if k in('cen','sca'): v,i=a.split(':');v=L(v);return (v-v.mean())[int(i)]/(v.std() if k=='sca' else 1)
    if k=='cov': x,y=map(L,a.split('|'));return ((x-x.mean())*(y-y.mean())).mean()
    if k=='scree': return next(i+1 for i in range(9) if sum(it['scree'][:i+1])>=int(a))
    if k=='ator': return sum([558.7>500,6.3>5,4>5,7>10])
    if k=='none': return sum([734>500,2.6>5,7>5,14>10])
n=bad=0
for w,i in its:
    for l,a,c in i.get('fields',[]):
        n+=1; v=val(i,c)
        if abs(v-a)>.0051: bad+=1; print('BAD',w,i['q'],l,a,v)
    if i['t']=='num':
        n+=1; v=val(i,i['code'])
        if v!=i['a']: bad+=1; print('BAD',w,i['q'],i['a'],v)
    if i.get('sum'):
        n+=1
        if W(i['mol'])!=i['sum']: bad+=1; print('BAD W',i['mol'],W(i['mol']))
    if i.get('nn'):
        n+=1; q=int(i['rows'][0][1],2); t={r[0]:bin(q&int(r[1],2)).count('1')/bin(q|int(r[1],2)).count('1') for r in i['rows'][1:]}; print('nn',t)
        if max(t,key=t.get)!=i['opts'][0][0]: bad+=1; print('BAD nn')
    if i.get('scree') and sum(i['scree'])!=100: bad+=1; print('BAD scree sum',i['scree'])
w=[W(s) for s in ['CCCCCC','CC(C)CCC','CC(C)(C)CC']]; k=[G.Kappa2(Chem.MolFromSmiles(s)) for s in ['CCCCC','CC(C)CC','CC(C)(C)C']]; print(w,k)
a=Chem.MolFromSmiles('CC(C)c1c(C(=O)Nc2ccccc2)c(-c2ccccc2)c(-c2ccc(F)cc2)n1CCC(O)CC(O)CC(=O)O');print(D.MolWt(a),D.MolLogP(a))
print(n,'answers checked, wrong:',bad)
