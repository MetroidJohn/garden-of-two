# From four tapes (long WAV files with all recordings one after the other) to the sounds of the game: cut, mixed, and named after the places where they are heard.
#   python3 tools/recordings.py <folder with *tape_1.wav to *tape_4.wav> <where to>      writes sounds/* and table.txt, the table for js/76-recorded.js. Needs numpy and ffmpeg.
# The recordings come from a collection that may be used in a finished game, but not handed on as sounds: neither the tapes nor sounds/ belong into a public repository.
import json,struct,glob,os,subprocess,wave,shutil,sys
import numpy as np
SR=22050; U=sys.argv[1].rstrip('/')+'/'; TO=sys.argv[2].rstrip('/'); OUT=TO+'/sounds'
C={n:(v[0]-1,v[1],v[2],v[3]) for n,v in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/recordings.json'))['cuts'].items()}
def tape(i):
    b=open(sorted(glob.glob(U+'*tape_%d.wav'%i))[0],'rb').read(); return np.frombuffer(b[44:44+struct.unpack('<I',b[40:44])[0]],dtype='<i2').astype(np.float64)/32768
T=[tape(i) for i in (1,2,3,4)]
LOOPLEN=dict(fire_1=132300,brook_1=132300,sea_1=154350,wind_trees_1=143325,rain_1=132300,crickets_1=132300,frogs_1=132300,market_1=154350,mill_1=132300,factory_1=130710,street_1=143325,cave_drips_1=154350,bees_1=88200)
def src(n):
    t,i,l,x=C[n]; l=LOOPLEN.get(n,l+max(0,min(x,2000))); return T[t][i:i+l].copy()
def fade(x,a=0.003,b=0.04):
    x=x.copy(); n=min(len(x)//2,int(a*SR)); m=min(len(x)//2,int(b*SR))
    if n: x[:n]*=np.linspace(0,1,n)
    if m: x[-m:]*=np.linspace(1,0,m)**1.5
    return x
def top(x,db=-1.5): p=np.max(np.abs(x)) or 1; return x/p*10**(db/20)
def env(x,w=0.01): k=int(w*SR); return np.sqrt(np.convolve(x*x,np.ones(k)/k,'same'))
def part(n,a,b=None,fi=0.004,fo=0.06): x=src(n); return fade(x[int(a*SR):int(b*SR) if b else None],fi,fo)
def whole(n,most=None,fo=0.05): x=src(n); return fade(x if not most or len(x)<=most*SR else x[:int(most*SR)],0.002,fo if not most else max(fo,0.08))
def onsets(x,least=0.22):
    e=env(x,0.012); d=np.maximum(0,np.diff(np.log(e+1e-3*np.max(e)),prepend=np.log(e[0]+1e-3*np.max(e)))); k=int(0.03*SR); s=np.convolve(d,np.ones(k),'same'); s*=np.minimum(1,np.concatenate([e[k:],np.full(k,e[-1])])/(0.25*np.max(e))); o=[]; order=np.argsort(-s)
    for i in order[:SR*3]:
        if s[i]<0.25*np.max(s): break
        if all(abs(i-j)>least*SR for j in o): o.append(int(i))
        if len(o)>14: break
    return sorted(o)
def strokes(n,k,L):                       # single blows or strokes out of a longer take, the strongest first
    x=src(n); o=onsets(x) or [0]; r=[]
    for a,i in enumerate(o):
        s=max(0,i-int(0.02*SR)); e=min(len(x),s+int(L*SR), (o[a+1]-int(0.025*SR)) if a+1<len(o) else len(x))
        if e-s>min(L,0.3)*0.55*SR: r.append((np.sum(x[s:e]**2),s,e))
    r=[q for q in r if q[2]-q[1]>=0.24*SR] or r; r=sorted(sorted(r,reverse=True)[:k],key=lambda q:q[1])
    return [fade(x[s:e],0.004,0.06) for _,s,e in r] or [whole(n,L)]
def chunks(n,k,L,a=0.12,b=0.12):          # pieces of something that goes on
    x=src(n); l=int(L*SR); lo=int(a*SR); hi=max(lo,len(x)-int(b*SR)-l); r=[]
    for s in np.linspace(lo,hi,k).astype(int): e=np.abs(x[s:s+l]); s+=max(0,int(np.argmax(e>0.12*e.max()))-200); r.append(fade(x[s:s+l],0.012,0.08))          # not into a pause
    return r
def pitch(x,semi): r=2**(semi/12); i=np.arange(0,len(x)-1,r); return np.interp(i,np.arange(len(x)),x)
def low(x,hz,times=2):
    a=np.exp(-2*np.pi*hz/SR); y=x.copy()
    for _ in range(times):
        o=np.empty_like(y); z=0.0
        for i in range(len(y)): z=(1-a)*y[i]+a*z; o[i]=z
        y=o
    return y
def high(x,hz,times=1):
    for _ in range(times): x=x-low(x,hz,1)
    return x
def echo(x,d,g,n=3):
    y=np.zeros(len(x)+int(d*SR)*n); y[:len(x)]=x
    for k in range(1,n+1): y[int(d*SR)*k:int(d*SR)*k+len(x)]+=x*g**k
    return y
def mix(*l):                              # (sound, when, how loud in dB)
    n=max(int(t*SR)+len(x) for x,t,g in l); y=np.zeros(n)
    for x,t,g in l: i=int(t*SR); y[i:i+len(x)]+=top(x)*10**(g/20)
    return y
def loop(n,cross=0.35):                   # the end runs into the beginning, so that nobody hears where it starts again
    x=src(n); k=int(cross*SR); y=x[:-k].copy(); w=np.linspace(0,1,k); y[:k]=x[:k]*np.sqrt(w)+x[-k:]*np.sqrt(1-w); return y
def radio(n,most=2.6): x=high(low(whole(n,most,0.3),2600,2),420,2); r=np.random.default_rng(5); return top(x)+0.018*r.standard_normal(len(x))
def takes(n,k,most=None,skip=()): return [whole('%s_%d'%(n,i+1),most) for i in range(k) if i+1 not in skip]
R={
 'step_grass':takes('step_grass',4,.3),'step_earth':takes('step_dirt',4,.34),'step_paved':takes('step_stone',4,.3),'step_snow':takes('step_snow',4,.45),'step_wood':takes('step_wood',4,.36),'step_water':takes('step_water',4,.42),'climb':takes('step_gravel',4,.36),
 'cart':[part('cart_1',a,a+.78,.03,.1) for a in (1.3,2.0,2.7)],'horse_walk':[part('horse_walk_1',0,1.12),part('horse_walk_1',1.1,2.19),part('horse_walk_2',0,1.48)],'bicycle':takes('bicycle_bell',1),
 'chop':takes('axe_wood',3),'treefall':takes('tree_fall',2),'saw':[part('saw_wood_1',0,.62,.01,.1),part('saw_wood_1',1.05,1.67,.01,.1),part('saw_wood_2',0,.6,.01,.1),part('saw_wood_2',1.12,1.72,.01,.1)],'split':takes('wood_split',4,.85),'pry':takes('wood_split',4,.9,(1,4)),
 'dig':strokes('dig_1',1,.75)+takes('dig',3,.62,(1,)),'hoe':takes('hoe',3,.36),'watering':chunks('pour_water_1',2,.62)+chunks('pour_water_2',1,.62),'knap':takes('stone_on_stone',3,.42),'pick':takes('pick_rock',3,.6),
 'scrape':[part('scrape_1',0,.52,.01,.1),part('scrape_1',.62,1.14,.01,.1),part('scrape_2',0,.55,.01,.1),part('scrape_2',.64,1.19,.01,.1)],'knead':sum([strokes('wet_clay_%d'%i,2,.5) for i in (1,2,3)],[]),'wheel':chunks('pottery_wheel_1',3,.75),'weave':strokes('loom_1',2,.5),'stitch':chunks('sewing_machine_1',3,.62),
 'hammer':takes('hammer_wood',3,.32),'chisel':takes('chisel_stone',3),'anvil':takes('hammer_anvil',4),'bellows':[part('bellows_1',0,1.06,.02,.15),part('bellows_1',1.06,2.2,.02,.15)],'grind':chunks('grind_1',2,.62)+chunks('grind_2',2,.62),'fry':chunks('sizzle_1',2,.95)+chunks('sizzle_2',2,.95),
 'shear':strokes('scissors_1',3,.32),'cast':takes('cast_line',1),'bite':takes('fish_splash',2,.9),'net':takes('net_splash',2),'splash':takes('fish_splash',2,.8)+[whole('net_splash_2',1.0)],'bowdraw':takes('rope',2,.7),'arrow':takes('bow_release',2,.65),
 'write':chunks('writing_1',2,.62,.05,.05)+chunks('writing_2',2,.6,.05,.05),'print':chunks('printing_press_1',2,.95,.05,.3)+chunks('printing_press_2',1,.9,.1,.3),'type':chunks('typewriter_1',2,.55,.03,.5)+chunks('typewriter_2',2,.45,.02,.02),
 'telephone':takes('telephone_ring',2),'camera':takes('camera_shutter',2,.6),'twist':chunks('rustle_basket_1',2,.42,.02,.02)+chunks('rustle_basket_2',2,.42,.02,.02),'radio':[radio('piano_1'),radio('fiddle_1'),radio('accordion_1')],
 'laugh/w':takes('laugh_woman',3,2.0),'laugh/m':takes('laugh_man',3,2.0),'kids':takes('children_play',2,2.6),'cry/w':takes('sob',2),'sigh/w':takes('sigh',3,None,(2,)),'sigh/m':takes('sigh',3,None,(1,3)),'yawn/m':takes('yawn',2),'snore':takes('snore',3),
 'cough/m':takes('cough',1),'cough/w':takes('cough',2,None,(1,)),'babycry':takes('baby_cry',2),'babylaugh':takes('baby_laugh',2),'whistle':takes('whistle',1),'kiss':takes('kiss',1),'shout/w':takes('shout',3,None,(1,2)),'shout/m':takes('shout',4,None,(3,)),
 'eat':sum([strokes('eat_crunch_%d'%i,1,.42) for i in (1,2,3,4)],[]),'sip':[whole('drink_2'),part('drink_3',0,.85)],'drink':strokes('drink_1',2,.62),'door':takes('door_close',3)+[whole('door_open_1'),whole('door_open_3')],'lid':takes('lid',2),
 'setdown_soft':takes('put_down',3,.5),'setdown_stone':takes('stone_fall',3,.7),'coins':takes('coins',4),'shake':takes('clap',2),'cloth':takes('cloth',3,.8),
 'cowhorn':takes('war_horn',2),'trumpets':takes('trumpet_call',2),'siren':takes('siren',1),'answer':[echo(low(pitch(src('war_horn_2'),-3),850,2),.31,.45)],'friends':[echo(pitch(src('war_horn_1'),4),.22,.3,2)],
 'march':takes('march',1),'alarmbell':takes('alarm_bell',1),'lowdrum':takes('drum_low',4),'peace':takes('peace_bells',2),'cheer':takes('cheer',3,2.8),'free':[mix((src('peace_bells_2'),0,0),(src('cheer_2'),1.1,-3))],
 'clash':takes('sword_clash',4,.85),'whack':takes('shield_hit',2,.5),'thud':takes('punch',4),'shot':takes('musket',3),'boom':takes('cannon',2),'horses_off':takes('horse_leave',1),'horses_in':takes('horse_arrive',1),'coinfall':takes('coin_roll',2),
 'envoy':[mix((src('trumpet_short_1'),0,0),(src('horse_pass_1'),2.3,-3))],'treaty':[mix((src('writing_2'),0,-4),(src('seal_1'),1.35,0))],'tear':takes('paper_tear',3),'law':takes('knocks',2),'fanfare':takes('fanfare',1),'gong':takes('gong',1),'topple':takes('rockfall',2,None,(1,)),
 'murmur':[part('murmur_1',.2,2.3,.1,.4),part('murmur_2',.2,2.3,.1,.4)],'verdict':[mix((src('knocks_2'),0,0),(part('murmur_2',0,1.9,.15,.7),1.05,-6))],'town':[mix((src('hammer_wood_1'),0,-1),(src('hammer_wood_2'),.34,-2),(src('hammer_wood_3'),.68,0),(src('cheer_2'),1.0,-2))],
 'shipbell':takes('ship_bell',1),'shiphorn':takes('ship_horn',2),'find':takes('sparkle',2),'gush':takes('water_gush',1),'cavein':takes('cave_in',2),'breakthrough':[mix((src('rockfall_1'),0,0),(part('cave_wind_1',0,3.0,.6,1.0),.7,-7))],'oil':takes('oil_gurgle',2),
 'stones_fall':[mix((src('stone_fall_1'),0,0),(src('stone_fall_2'),.34,-1),(src('stone_fall_3'),.72,0))],'hum':chunks('bees_1',2,1.4),'swarm':chunks('bees_1',2,2.1),'station_whistle':takes('steam_whistle',1),
 'beast_goat':takes('goat',2),'beast_sheep':takes('sheep',2),'beast_pig':takes('pig',3,None,(2,)),'beast_boar':takes('pig',2,None,(1,)),'beast_wolf':takes('wolf_howl',2),'beast_horse':takes('horse_whinny',3),'beast_snort':takes('horse_snort',3),'beast_cow':takes('cow',3),'beast_dog':takes('dog_bark',3),'beast_rooster':takes('rooster',2),
 'thunder':takes('thunder_far',1),'thunder_near':takes('thunder_near',2),'clock_strike':takes('clock_strike',1),'clock':takes('clock_tick',1),'knock_glass':takes('glass_clink',2),'pour':takes('pour_water',2,1.7),'winch':takes('winch',2,1.6),'steam':[part('steam_train_1',1.0,3.2,.2,.5)],
 'steam_whistle':takes('factory_whistle',1),'motor':takes('car_start',2,3.2),'generator':takes('electric_hum',1),'bulb':takes('light_switch',2),'beep':takes('computer_beep',2),'television':[part('television_static_1',0,1.6,.02,.3)],'fridge':takes('refrigerator_hum',1),'siren_test':[part('siren_1',0,2.4,.01,.7)],
 # disasters and battles, which had only simple sounds so far
 'quake':takes('quake',1),'volcano':takes('volcano',1),'blast':takes('explosion',3),'twister':takes('twister',1),'blizzard':takes('blizzard_wind',2),'flood':takes('flood',1),'bigfire':takes('big_fire',1),'rocks':takes('rockfall',2),'battle':takes('battle_cry',3),'applause':takes('applause',2),
}
LOOPS={'fire':'fire_1','river':'brook_1','sea':'sea_1','trees':'wind_trees_1','rain':'rain_1','crickets':'crickets_1','frogs':'frogs_1','waterwheel':'mill_1','mill':'windmill_1','forge':'forge_1','market':'market_1','factory':'factory_1','street':'street_1'}
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT); table=[]; size=0; info=[]
def wav(p,x):
    with wave.open(p,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(top(x),-1,1)*32767).astype('<i2').tobytes())
for k,l in list(R.items())+[(k,[loop(n)]) for k,n in LOOPS.items()]:
    ext=''
    for i,x in enumerate(l):
        base=k.replace('/','-')+'_%d'%(i+1); p=OUT+'/'+base; long=len(x)>.75*SR and k not in LOOPS
        if long: wav(p+'.tmp.wav',x); subprocess.run(['ffmpeg','-v','error','-y','-i',p+'.tmp.wav','-ac','1','-c:a','libmp3lame','-b:a','56k',p+'.mp3'],check=True); os.remove(p+'.tmp.wav'); size+=os.path.getsize(p+'.mp3'); ext+='m'
        else: wav(p+'.wav',x); size+=os.path.getsize(p+'.wav'); ext+='w'
        info.append((base,round(len(x)/SR,2)))
    table.append(k+':'+ext)
open(TO+'/table.txt','w').write(' '.join(table))
print(len(table),'places,',len(info),'files, %.1f MB, %.0f s'%(size/1048576,sum(q[1] for q in info)))
