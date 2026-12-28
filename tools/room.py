"""Makes room on G, the one big object: tests/room-test.js says when that is needed.
   python3 tools/room.py          says what could go
   python3 tools/room.py go       moves it: G.name becomes G._.name in js, tests and tools
What goes: names that a single file uses (and the tests), and names that only the drawing files use (js/60 and up), as long as they are not one of the doors everybody goes through."""
import collections, glob, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOORS = set('_ C S P T helper ui view game sound claude icon far sky ground cores PAL Px rgb defIcon defBuild defAnimal'.split())
js = sorted(glob.glob(HERE + '/js/*.js'))
rest = sorted(glob.glob(HERE + '/tests/*.js') + glob.glob(HERE + '/tools/*.js'))
text = {f: open(f, encoding='utf8').read() for f in js + rest}
number = lambda f: int(os.path.basename(f)[:2]) if os.path.basename(f)[:2].isdigit() else 0

used, made = collections.defaultdict(collections.Counter), collections.defaultdict(set)
for f in js:
    for m in re.finditer(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))G\.([A-Za-z_$][\w$]*)', text[f]): used[m.group(1)][f] += 1
    for m in re.finditer(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))G\.([A-Za-z_$][\w$]*) = (?!=)', text[f]): made[m.group(1)].add(f)
# somebody may ask for these by their text, as in G[k]
asked = set()
for f in js + rest:
    if re.search(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))G\[', text[f]): asked.update(m.group(1) for m in re.finditer(r"['\"]([A-Za-z_$][\w$]*)['\"]", text[f]))
there = set(m.group(1) for f in js for m in re.finditer(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))G\._\.([A-Za-z_$][\w$]*)', text[f]))

go = [k for k in made if k not in DOORS and k not in asked and (len(used[k]) == 1 or (all(number(f) >= 60 for f in used[k]) and sum(used[k].values()) < 60))]
new = {k: k[1:] if k.startswith('_') and len(k) > 1 else k for k in go}
twice = [n for n, c in collections.Counter(list(new.values()) + list(there)).items() if c > 1]
for k in go:
    if new[k] in twice: new[k] = k
go = [k for k in go if new[k] not in there]
print(len(made), 'names on G,', len(there), 'on G._,', len(go), 'could go:', ' '.join(sorted(go)))
if 'go' in sys.argv and go:
    look = re.compile(r'(?<![\w$])(?:(?<=\.\.\.)|(?<!\.))G\.(' + '|'.join(sorted(map(re.escape, go), key=len, reverse=True)) + r')(?![\w$])')
    n = 0
    for f in js + rest:
        out, c = look.subn(lambda m: 'G._.' + new[m.group(1)], text[f])
        if c: open(f, 'w', encoding='utf8').write(out); n += c
    print('Moved, in', n, 'places. Now node --check every file, and the whole round of tests.')
