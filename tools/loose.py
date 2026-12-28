"""Names that are called and never defined, defined and never used, events nobody hears.   python3 tools/loose.py"""
import re,os,sys
J=(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))+'/js/'; src={f:open(J+f,encoding='utf8').read() for f in sorted(os.listdir(J)) if f.endswith('.js')}
defs={}; uses={}
for f,s in src.items():
    c=re.sub(r"/\*.*?\*/",lambda m:'\n'*m.group(0).count('\n'),s,flags=re.S); c=re.sub(r"(?<![:'\"\\])//[^\n]*",'',c)
    for m in re.finditer(r"\bG\.((?:_\.)?\w+)\s*=(?!=)",c): defs.setdefault(m.group(1),set()).add(f)
    for m in re.finditer(r"\bG\.((?:_\.)?\w+)\b(?!\s*=(?!=))",c): uses.setdefault(m.group(1),[]).append((f,c.count('\n',0,m.start())+1,c[max(0,m.start()-60):m.end()+30]))
core=set(re.findall(r"\b(\w+):\s*function",src['00-core.js']))
print('called, never defined:')
for k in sorted(uses):
    if k not in defs and k not in core and k != '_':
        l=uses[k]; un=[u for u in l if not re.search(r"(G\."+k+r"\s*(\?|&&|\|\|)|&&\s*G\."+k+r"\b|if \(!?G\."+k+r"\b|typeof G\."+k+")",u[2])]
        print(' ',k,len(l),'uses,',len(un),'without a guard', un[0][:2] if un else '')
print('defined, never used:',', '.join(sorted(k+' ('+'/'.join(x.replace('.js','') for x in defs[k])+')' for k in defs if k not in uses and not k.startswith('_'))))
em=set(); on=set()
for f,s in src.items():
    em|=set(re.findall(r"G\.emit\('([\w-]+)'",s)); on|=set(re.findall(r"G\.on\('([\w-]+)'",s))
print('listened to, never sent:',sorted(on-em)); print('sent, nobody listens:',sorted(em-on))
