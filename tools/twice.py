"""Functions of G that a second file defines without calling the first: usually two people had the same idea for a name.   python3 tools/twice.py"""
import re,os,sys
J=(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))+'/js/'; d={}
for f in sorted(os.listdir(J)):
    if not f.endswith('.js'): continue
    s=open(J+f,encoding='utf8').read(); s=re.sub(r"/\*.*?\*/",lambda m:'\n'*m.group(0).count('\n'),s,flags=re.S)
    for m in re.finditer(r"\bG\.((?:_\.)?\w+)\s*=\s*(?!=)([^\n]{0,400})",s): d.setdefault(m.group(1),[]).append((f,s.count('\n',0,m.start())+1,m.group(2),s[max(0,m.start()-260):m.start()]))
for k in sorted(d):
    fn=[x for x in d[k] if 'function' in x[2][:40] or '=>' in x[2][:60]]
    if len(fn)<2: continue
    rest=fn[1:]; plain=[x for x in rest if not re.search(r"(=\s*G\."+k+r"\b)",x[3])]
    if plain: print(k,[(x[0],x[1]) for x in fn])
