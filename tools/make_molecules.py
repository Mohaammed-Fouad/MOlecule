# Redraws every molecule used in the puzzles and writes js/mols.js.
# Run from the main folder after adding a molecule: python tools/make_molecules.py
# Needs Node.js, and: pip install rdkit selfies
import json,re,subprocess
from rdkit import Chem
from rdkit.Chem import AllChem,rdCIPLabeler
from rdkit.Chem.EnumerateStereoisomers import EnumerateStereoisomers as ES
C=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');eval(['js/brand.js','js/content.js','js/content2.js'].map(f=>fs.readFileSync(f,'utf8')).join('')+';console.log(JSON.stringify({LEVELS:[...LEVELS1,...LEVELS2],POOL:{...POOL1,...POOL2}}))')"]))
items=[(l['id'],i) for l in C['LEVELS'] for i in l['items']]+[(k,i) for k,v in C['POOL'].items() for i in v]
smi=sorted({i.get('s') or i.get('mol') for _,i in items if i.get('s') or i.get('mol')}|{s for _,i in items for n,s in i.get('mols',[])})
out={}
for s in smi:
    m=Chem.MolFromSmiles(s); AllChem.Compute2DCoords(m); c=m.GetConformer()
    kek=Chem.Mol(m); Chem.Kekulize(kek,clearAromaticFlags=True)
    w=Chem.MolFromMolBlock(Chem.MolToMolBlock(m)) # round trip check
    assert Chem.MolToSmiles(w)==Chem.MolToSmiles(m),s
    Chem.WedgeMolBonds(kek,kek.GetConformer())
    out[s]=dict(a=[[a.GetSymbol(),round(c.GetAtomPosition(a.GetIdx()).x/1.5,2),round(-c.GetAtomPosition(a.GetIdx()).y/1.5,2),a.GetFormalCharge()] for a in m.GetAtoms()],
      b=[[b.GetBeginAtomIdx(),b.GetEndAtomIdx(),int(b.GetBondTypeAsDouble())]+({Chem.BondDir.BEGINWEDGE:[1],Chem.BondDir.BEGINDASH:[6]}.get(b.GetBondDir(),[])) for b in kek.GetBonds()])
SM=['c1ccccc1','[#6]=O','[OX2H]','C(=O)[OX2H]','[#7]','[NX3H2]','Cl','[CH3]']
bits=lambda s:[int(Chem.MolFromSmiles(s).HasSubstructMatch(Chem.MolFromSmarts(q))) for q in SM]
BITS={i['mol']:bits(i['mol']) for _,i in items if i['t']=='bits'}
TAP={i['mol']+'|'+i['sm']:sorted({a for h in Chem.MolFromSmiles(i['mol']).GetSubstructMatches(Chem.MolFromSmarts(i['sm'])) for a in h}) for _,i in items if i.get('sm')}
assert all(TAP.values())
def block(s,name,charge=True):
    m=Chem.MolFromSmiles(s);AllChem.Compute2DCoords(m);m.SetProp('_Name',name);b=Chem.MolToMolBlock(m).rstrip('\n').split('\n');return b
g=block('[NH3+]CC(=O)[O-]','glycine'); bad=block('CCC(=O)N','propanamide'); k=next(i for i,l in enumerate(bad) if re.match(r'  3  5  1',l)); bad[k]=bad[k].replace('  3  5','  3  7')
ex=block('N#CCCO','3-hydroxypropanenitrile')
def rec(s,n,w): return block(s,n)+['>  <MW>',w,'','$$$$']
from rdkit.Chem.Descriptors import MolWt
R=lambda s,n:rec(s,n,'%.2f'%MolWt(Chem.MolFromSmiles(s)))
sdf=R('CO','methanol')+R('CCO','ethanol'); sdf3=R('CO','methanol')+R('CN','methylamine')+R('CC','ethane')
bl=lambda b,pat:next(i for i,l in enumerate(b) if re.match(pat,l))
FILES=dict(gly=g,bad=bad,ex=ex,sdf=sdf,sdf3=sdf3)
chg=next(l for l in g if l.startswith('M  CHG')).split(); pr=list(zip(chg[3::2],chg[4::2]))
ANS=dict(dbl=bl(g,r'  \d  \d  2'),neg=int(next(a for a,q in pr if q=='-1')),badline=k,end1=sdf.index('$$$$'),nb=int(ex[3][3:6]),tri=bl(ex,r'  \d  \d  3'),at4=7)
open('js/mols.js','w',encoding='utf8').write("\n// ---- Generated with RDKit: drawings, fragment bits, files ----\nconst MOLS="+json.dumps(out,separators=(',',':')).replace('},"','},\n"')+";\nconst BITS="+json.dumps(BITS)+";\nconst TAP="+json.dumps(TAP)+";\nconst FILES="+json.dumps(FILES,indent=0)+";\nconst ANS="+json.dumps(ANS)+";\n")
print('\n'.join(g)); print('\n'.join(bad)); print('\n'.join(ex)); print(ANS)
for s,b in BITS.items(): print(s,b)
def cip(s): return [x[1] for x in Chem.FindMolChiralCenters(Chem.MolFromSmiles(s),useLegacyImplementation=False)]
for s in smi:
    if '@' in s: print(s,cip(s))
for s in ['Br/C=C\\Br','CC/C=C\\CC','C/C=C/C','F/C=C/F']: print(s,[str(b.GetStereo()) for b in Chem.MolFromSmiles(s).GetBonds() if b.GetBondType()==Chem.BondType.DOUBLE])
for s in ['CC(O)C(N)C(=O)O','CC(N)C(=O)O']: print(s,'isomers',len(list(ES(Chem.MolFromSmiles(s)))))
print('bits→mol',[ (s,bits(s)) for s in ['Nc1ccccc1','Cc1ccccc1N','CNc1ccccc1','NC(=O)c1ccccc1']], bits('OC(=O)c1ccccc1O')==bits('OC(=O)c1ccc(O)cc1'))
import selfies; e=Chem.MolFromSmiles('CCO'); print(selfies.encoder('CCO'),Chem.MolToInchi(e),Chem.MolToInchiKey(e))
# CIP ranking of neighbours, by atomic-number exploration
for s,c in [('CC(N)C(=O)O',1),('OCC(O)C=O',2),('FC(Cl)Br',1),('CCC(C)O',2)]:
    m=Chem.AddHs(Chem.MolFromSmiles(s)); from rdkit.Chem import rdmolops
    Chem.AssignStereochemistry(m,cleanIt=True,force=True,flagPossibleStereoCenters=True)
    print(s,[ (n.GetSymbol(),n.GetTotalNumHs(includeNeighbors=True)) for n in sorted(m.GetAtomWithIdx(c).GetNeighbors(),key=lambda a:-int(a.GetProp('_CIPRank')))])
