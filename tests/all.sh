#!/bin/bash
# The full round: every test, a few at a time, the longest first. About ten minutes.
#   bash tests/all.sh [folder for the logs] [how many at once, 3 without it] [only=part of a name]
# Every test leaves <folder>/<name>.log and one line in <folder>/done. The script ends well only if all of them did.
cd "$(dirname "$0")/.." || exit 1
E=${1:-$(mktemp -d)}; N=${2:-3}; ONLY=${3#only=}; export WORLDS="$PWD/tests/worlds"; W=$WORLDS; mkdir -p "$E"; E=$(cd "$E" && pwd); rm -f "$E"/*.log "$E"/done; : > "$E/done"
node tools/make-offline.js > "$E/make-offline.log" 2>&1
one() { local n="$1" c="$2" t0=$(date +%s); timeout 240 bash -c "$c" > "$E/$n.log" 2>&1; echo "$n: exit $? ($(( $(date +%s) - t0 )) s)" >> "$E/done"; }
while IFS='|' read -r n c; do [ -z "$n" ] && continue; [ -n "$ONLY" ] && [[ "$n" != *$ONLY* ]] && continue; while [ "$(jobs -rp | wc -l)" -ge "$N" ]; do wait -n; done; one "$n" "$c" < /dev/null & done <<LIST
lands|node tests/lands-test.js
settle|node tests/settle-test.js part=reasons,walk,fail
settle2|node tests/settle-test.js part=again,names,limits,save
settle3|node tests/settle-test.js part=words,many,old
names|node tests/names-test.js
diplomacy|node tests/diplomacy-test.js part=terms,talks,war,word,post
diplomacy2|node tests/diplomacy-test.js part=border,house
diplomacy3|node tests/diplomacy-test.js part=later,old
diplomacy4|node tests/diplomacy-test.js part=save,peaceful,whisper,words
speeds|node tests/speeds-page.js secs=14
lands-old|node tests/lands-test.js from=$W/y91a.txt
cores|node tests/cores-test.js part=same
cores2|node tests/cores-test.js part=text,events,twice,broken,save
cores-page|node tests/cores-page.js secs=6
long-day|node tests/longday-test.js
attack|node tests/attack-test.js saves=1
attack-rush|node tests/attack-test.js from="The Garden" to=Longshore rush=1
attack-page|node tests/attack-page.js $E/attack only=watch speed=3
meeting|node tests/meeting-test.js
meeting-steps|node tests/meeting-test.js steps=8 part=beaten,through,missed,friends,off,saved,news
meeting-page|node tests/meeting-test.js part=beaten steps=8 keep=$E/m && node tests/meeting-page.js $E/m-beaten $E/meeting
heist|node tests/heist-test.js from=$W/w5.txt
ways|node tests/ways-test.js part=bend,straight,flow,days,lost,save,wish
ways-old|node tests/ways-test.js part=old,trips
boats|node tests/boats-test.js part=over,choice,two,bridge,cut,save,trips,again,words
trips|node tests/trips-test.js
boats-left|node tests/boats-test.js part=left,years
faction|node tests/faction-tab.js $W/y91b.txt $E/faction.png
lands-new|node tests/world-check.js 120 1
seed|node tests/seed-page.js $E/seed.png
child|node tests/child-page.js $W/y91b.txt $E/child.png
menu|node tests/menu-page.js $W/y91b.txt $E/menu.png
chatter|node tests/chatter-test.js
fire|node tests/fire-test.js
chatter-page|node tests/chatter-page.js $W/w5.txt $E/chatter.png
gear|node tests/gear-test.js part=tools,carry,ways,leave,wait,old,save
gear-sum|node tests/gear-test.js part=sum
hints1|node tests/hints-test.js part=1/2 from=$W/y91b.txt
hints2|node tests/hints-test.js part=2/2 from=$W/y91b.txt
history|node tests/history-test.js years=36
claude|node tests/claude-page.js
town-tab|node tests/town-tab.js $W/y91b.txt $E/town.png
grave|node tests/grave-page.js $W/y91b.txt $E/grave.png
whisper|node tests/whisper-page.js $W/y91b.txt $E/whisper.png
rest|node tests/rest-test.js from=$W/y91b.txt
realms|node tests/realms-test.js seed=5 years=70 limit=45
sky|node tests/sky-test.js
sky-around|node tests/sky-around.js
switch|node tests/war-switch.js $W/f1.txt
journey|node tests/year-jump.js $W/s2.txt 50 $E/journey
idols|node tests/idols-test.js part=1
causes|node tests/causes-test.js $W/s2.txt years=4 limit=25
politics|node tests/politics-test.js seed=6 years=50 limit=45
feuds|node tests/feuds-test.js from=$W/w5.txt years=6 limit=25 force=1
ground|node tests/ground-test.js
knowing|node tests/knowing-test.js from=$W/w5.txt years=8 limit=30
w66|node tests/old-live.js $W/w66.txt
speed|node tests/old-world.js $W/f7.txt $E/speed zoom=2
trades-kinds|node tests/trades-test.js part=kinds world=$W/w5.txt
trades-stops|node tests/trades-test.js part=stops,save world=$W/w5.txt
scarce-old|node tests/scarce-test.js from=$W/w1.txt
culture|node tests/culture-test.js from=$W/s7.txt years=8 limit=20
climate-old|node tests/climate-test.js old=$W/s4.txt secs=15
warsave|node tests/war-save.js $W/f1.txt years=3
morals|node tests/morals-test.js seed=3 years=30 limit=30
woes|node tests/woes-test.js
passes|node tests/passes-test.js
items|node tests/more-items-test.js
herds|node tests/herds-test.js
wild|node tests/wild-test.js part=lands,words,warn,ready,same,firsttwo,calm,night
wild2|node tests/wild-test.js part=fight,snake,bees,herds,shy,learn,hunt,dream,save,old,tame
wheels|node tests/wheels-test.js part=items,made,pace,ground,band,fight,race
wheels2|node tests/wheels-test.js part=town,line,save,lost,hint,old,years
works|node tests/works-test.js from=$W/w5.txt years=3 limit=30
page|node tests/real-page.js
goals|node tests/goals-test.js
offline|node tests/offline.js
sounds|node tests/sounds-test.js
recorded-page|node tests/recorded-page.js
sounds-page|node tests/sounds-page.js secs=20 world=$W/w5.txt
save|node tests/save-test.js 10
climate|node tests/climate-test.js
nature|node tests/nature-test.js
usedup|node tests/usedup-test.js part=last,trees,banks,water,birds,old,learn,sow,custom,dreams,words
usedup2|node tests/usedup-test.js part=towns,travel,moves,save,cores,first
y30|node tests/old-live.js $W/y30.txt
dream|node tests/dream-test.js
voice|node tests/voice-test.js
under|node tests/under-test.js
talk|node tools/talk-check.js
sense|node tests/sense-test.js
catalog|node tools/check-catalog.js
tree|node tools/tree-check.js
brain|node tests/brain-test.js
room|node tests/room-test.js
pieces-of-day|node tests/pieces-of-day-test.js
sandbox|node tests/sandbox-page.js
pieces|node tests/pieces-test.js
twice|node tests/twice-test.js
orchard|node tests/orchard-test.js
dawn|node tests/dawn-test.js
heal|node tests/heal-test.js
walls|node tests/walls-test.js
uproot|node tests/uproot-test.js part=roots,gaps
uproot2|node tests/uproot-test.js part=wall
wild-art|node tests/wild-art-test.js
weeks|node tests/weeks-test.js
upkeep|node tests/upkeep-test.js
fault|node tests/fault-test.js part=healthy,feast,step
fault2|node tests/fault-test.js part=choose,down,journey,listener
fault3|node tests/fault-test.js part=chore,animal,storm,list,strict
fault-page|node tests/fault-page.js shot=$E/fault.png
damage|node tests/damage-test.js seed=1 times=120
damage2|node tests/damage-test.js seed=2 times=60 world=$W/y91b.txt
LIST
wait; n=$(wc -l < "$E/done"); bad=$(grep -vc "exit 0 " "$E/done"); grep -v "exit 0 " "$E/done"; echo "$((n - bad)) of $n passed. The logs are in $E"; [ "$bad" = 0 ]
