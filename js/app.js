'use strict';
/* NEXUS app shell (splash, home, search, menu) + GREEN section.
   Text lives in js/i18n.js (TX, CROP_TX, GL). Data: Supabase when config.js is filled, else this device. */

// ---------- basics ----------
const $=s=>document.querySelector(s),IMG='assets/img/',CUR='Rs';
// Demo mode keeps its own copy of everything under a "demo_" prefix, so it never touches a real account. Settings shared by both stay unprefixed.
const GLOBAL_K=new Set(['nx_lang','nx_sfx','g_voice','nx_seen','nx_demo','nx_langset']);
let KP=(()=>{try{return localStorage.getItem('nx_demo')?'demo_':''}catch(e){return''}})();
const kk=k=>GLOBAL_K.has(k)?k:KP+k;
const store={get(k,d=null){try{const v=localStorage.getItem(kk(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(kk(k),v)}catch(e){}},json(k){try{return JSON.parse(localStorage.getItem(kk(k)))}catch(e){return null}},del(k){try{localStorage.removeItem(kk(k))}catch(e){}},keys(p){try{const q=KP+p;return Object.keys(localStorage).filter(k=>k.startsWith(q)).map(k=>k.slice(KP.length))}catch(e){return[]}}};
const CFG=()=>window.GREEN_CFG||{};
const LANGS=[['en','English','English'],['ru','Roman Urdu','Roman Urdu'],['ur','اردو','Urdu'],['pa','پنجابی','Punjabi · Shahmukhi']],LI={en:0,ru:1,ur:2,pa:3};
const initLang=()=>{let l=store.get('nx_lang');if(!l){const o=store.get('g_lang');l=o=='en'?'en':o=='ur'?'ur':/^ur/i.test(navigator.language||'')?'ur':'ru'}return LI[l]==null?'ru':l};
const mo=new Date().getMonth()+1;
const S={lang:initLang(),scr:'splash',hist:[],auth:0,has:0,sel:null,bz:0,acSet:0,ld:null,mp:{},city:DIST0,fields:[],fid:null,err:'',f:{},cur:null,crop:null,acres:5,costs:{},mi:0,tab:'m',pv:null,bk:{},off:0,prio:{water:2,income:2,soil:2},ex:null,bks:[],loc:1,pos:null,q:'',hq:'',after:null,ov:null,ovd:null,ddl:0,F:null,busy:0,season:(mo>=10||mo<=1)?'r':'k'};
let SB=null,UID='local',SFX_ON=store.get('nx_sfx')!='off',VOICE_ON=store.get('g_voice')!='off';

const T=(k,...a)=>{const r=TX[k];if(!r){console.warn('i18n:',k);return k}const s=r[LI[S.lang]]??r[0];return a.length?s.replace(/\{(\d)\}/g,(_,i)=>a[i]):s};
const P=a=>Array.isArray(a)?(a[LI[S.lang]]??a[0]):a;
const isR=()=>S.lang=='ur'||S.lang=='pa';
const nm=o=>isR()&&o.u?o.u:o.n;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// pictures that come from other users are only shown if they are a plain image (photo taken in the app) or a file in this project's public storage
const safeImg=u=>{u=String(u||'');if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u))return u;const b=(CFG().supabaseUrl||'').replace(/\/+$/,'');return b&&u.startsWith(b+'/storage/v1/object/public/')&&/^[\w\-.:\/%?=&]+$/.test(u)?u:''};
const rs=n=>CUR+' '+Math.round(n).toLocaleString('en-US');
const ic=(n,c='')=>`<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const buzz=p=>{if(SFX_ON)try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---------- crops, providers, places ----------
// [id, img|emoji, season, water 1-3, heat 1-3, legume, deep roots, family, seed, fert, water Rs, labour (per acre), yield kg/acre, price Rs/kg, synonyms]
const CR=Object.fromEntries([
['wheat','wheat','r',2,1,0,0,'c',6000,14000,5000,20000,1000,88,'gandum kanak kank wheat'],
['rice','rice','k',3,2,0,0,'c',5000,18000,22000,25000,1200,112,'chawal chol munji rice paddy dhan'],
['bajra','bajra','k',1,3,0,0,'c',1500,3500,2000,8000,600,60,'bajra millet'],
['cotton','cotton','k',3,3,0,1,'m',6000,22000,17000,30000,700,170,'cotton kapas kapah phutti'],
['moong','moong','k',1,2,1,0,'l',3200,5500,1200,4000,300,210,'moong mung daal dal moongi'],
['sarson','sarson','r',1,1,0,1,'b',2500,9000,4000,12500,450,190,'sarson mustard sarhon canola'],
['maize','🌽','b',2,2,0,0,'c',7000,20000,11000,22000,2000,55,'maize makai makki corn chhalli'],
['barseem','🌿','r',2,1,1,0,'l',4000,6000,4000,6000,6000,10,'barseem berseem clover fodder chara']
].map(a=>[a[0],{img:a[1],s:a[2],w:a[3],h:a[4],leg:a[5],deep:a[6],fam:a[7],c:a.slice(8,12),y:a[12],p:a[13],syn:a[14]}]));
const cn=id=>id=='empty'?T('empty'):P(CROP_TX[id].n);
// sample providers (shown until real providers sign up; they answer requests automatically in demo mode)
const PV=[{id:'ali',t:'m',n:'Ali Tractor',u:'علی ٹریکٹر',img:'tractor',svc:'tractor',unit:'hour',r:1500,km0:7,km:7,vno:'LHR-4521',rt:4.8,jobs:126,ver:1,ph:'+920000000001',sim:1},
{id:'riaz',t:'m',n:'Riaz Harvester',u:'ریاض ہارویسٹر',img:'harv',svc:'harvester',unit:'acre',r:4500,km0:11,km:11,vno:'FSD-2290',rt:4.6,jobs:58,ver:1,ph:'+920000000002',sim:1},
{id:'tariq',t:'m',n:'Tariq Thresher',u:'طارق تھریشر',svc:'thresher',unit:'hour',r:2500,km0:6,km:6,vno:'RWP-7713',rt:4.5,jobs:31,ver:0,ph:'+920000000007',sim:1},
{id:'usman',t:'w',n:'Usman Workers Team',u:'عثمان ورکرز ٹیم',img:'w1',svc:'katai',unit:'day',r:1500,km0:3,km:3,team:6,rt:4.7,jobs:88,ver:1,ph:'+920000000003',sim:1},
{id:'ahmed',t:'w',n:'Ahmed Harvest Team',u:'احمد ہارویسٹ ٹیم',img:'w2',svc:'chunai',unit:'day',r:1100,km0:5,km:5,team:8,rt:4.4,jobs:40,ver:0,ph:'+920000000004',sim:1},
{id:'khan',t:'t',n:'Khan Goods Transport',u:'خان گڈز ٹرانسپورٹ',svc:'shahzore',unit:'trip',r:3000,km0:9,km:9,vno:'ICT-5530',rt:4.6,jobs:73,ver:1,ph:'+920000000005',sim:1},
{id:'bilal',t:'t',n:'Bilal Truck Service',u:'بلال ٹرک سروس',svc:'mazda',unit:'trip',r:6000,km0:14,km:14,vno:'GRW-1188',rt:4.3,jobs:22,ver:0,ph:'+920000000006',sim:1}];
const VK={},OVX={};
const MD=[...DIST.map(d=>({n:d.n+' Mandi',u:d.u+' منڈی',lat:d.lat,lon:d.lon,km:0})),{n:'Taxila Mandi',u:'ٹیکسلا منڈی',lat:33.7463,lon:72.8397,km:0}];
const CITY=DIST;
const pic=(id,c='')=>CR[id].img.length>3?`<img class="${c}" src="${IMG}${CR[id].img}.jpg" alt="" loading="lazy" decoding="async">`:`<div class="em ${c}">${CR[id].img}</div>`;
const iso=d=>d.toISOString().slice(0,10);
const ds=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const fd=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?new Date(v+'T12:00').toLocaleDateString(isR()?'ur-PK':'en-GB',{weekday:'short',day:'numeric',month:'short',numberingSystem:'latn'}):esc(v);
const ftm=v=>TX['tm_'+v]?T('tm_'+v):esc(v);
const lv=(v,a,b,rev)=>{const i=v<a?0:v<b?1:2;return[T(['lv_lo','lv_md','lv_hi'][i]),(rev?['r','y','g']:['g','y','r'])[i]]};

// ---------- feedback: sounds, haptics, toast ----------
let AC=null;
const tone=(f,t,d,ty='sine',g=.12,f2)=>{const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(AC.destination);o.start(t);o.stop(t+d+.05)};
const SF={tap:t=>tone(620,t,.05,'triangle',.06),sel:t=>{tone(740,t,.07,'sine',.09);tone(1110,t+.06,.09,'sine',.07)},go:t=>tone(320,t,.16,'sine',.05,640),back:t=>tone(560,t,.14,'sine',.05,300),open:t=>tone(480,t,.12,'sine',.05,820),pop:t=>tone(880,t,.12,'sine',.08),toggle:t=>tone(1000,t,.05,'square',.03),mic:t=>{tone(660,t,.1,'sine',.1);tone(990,t+.1,.12,'sine',.1)},err:t=>{tone(220,t,.16,'sawtooth',.05);tone(170,t+.14,.2,'sawtooth',.05)},ok:t=>{[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.4,'sine',.13));tone(2093,t+.4,.5,'triangle',.04)}};
function sfx(n){if(!SFX_ON)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();SF[n](AC.currentTime)}catch(e){}}
function toast(m,type='info'){const e=$('#toast');e.innerHTML=`<i>${type=='ok'?'✓':type=='err'?'!':'i'}</i><span>${esc(m)}</span>`;e.className='on '+type;clearTimeout(toast.t);toast.t=setTimeout(()=>e.className=type,2800);if(type=='err'){sfx('err');buzz([60,40,60])}else if(type=='ok'){sfx('pop');buzz(20)}}
async function withBusy(el,fn){if(el&&el.classList.contains('busy'))return;el&&el.classList.add('busy');try{return await fn()}finally{el&&el.classList.remove('busy')}}

// ---------- database: Supabase (rows protected by RLS) + copy on this device ----------
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
// Supabase is used only when config.js has keys and the app is not in demo mode. Accounts need a real sign-in (Google or SMS code); there are no anonymous users.
const ONLINE=()=>!!(CFG().supabaseUrl&&CFG().supabaseKey&&!KP);
async function sbInit(){if(!ONLINE())return;if(!window.supabase)await loadScript('assets/vendor/supabase/supabase.js');
SB=supabase.createClient(CFG().supabaseUrl,CFG().supabaseKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}});
const{data:{session}}=await SB.auth.getSession();UID=session?session.user.id:'local';
SB.auth.onAuthStateChange((ev,ss)=>{if(ss)UID=ss.user.id;else if(ev=='SIGNED_OUT'){const was=S.auth;UID='local';if(was&&!logout.busy)logout(1)}})}
const sbUser=async()=>{if(!SB)return null;try{const{data:{session}}=await SB.auth.getSession();return session?session.user:null}catch(e){return null}};
const TB=k=>k.startsWith('b_')?'bookings':'profiles';
async function sv(k,o){store.set('g_'+k,JSON.stringify(o));if(!SB||UID=='local')return;try{const{error}=await SB.from(TB(k)).upsert(k.startsWith('b_')?{id:UID+':'+k,user_id:UID,data:o}:{id:UID,data:o});if(error)throw error}catch(e){toast(T('t_dbOff'))}}
async function ld(k){try{if(SB&&UID!='local'){const{data,error}=await SB.from(TB(k)).select('data').eq('id',UID).maybeSingle();if(!error)return data?data.data:null}}catch(e){}return store.json('g_'+k)}
async function lbk(){let a=store.keys('g_b_').map(k=>store.json(k)).filter(Boolean);try{if(SB&&UID!='local'){const{data,error}=await SB.from('bookings').select('data').eq('user_id',UID).order('created_at',{ascending:false}).limit(100);if(!error)a=(data||[]).map(r=>r.data)}}catch(e){}S.bks=a.filter(b=>b&&typeof b=='object').sort((x,y)=>(y.ts||0)-(x.ts||0))}
async function loadRef(){if(!SB)return;try{const{data}=await SB.from('mandi_prices').select('*').order('price_date',{ascending:true});(data||[]).forEach(r=>S.mp[r.crop+'|'+r.mandi]={p:+r.price_per_kg,d:r.price_date})}catch(e){}}
async function boot(p){S.f=p;S.auth=1;S.has=1;store.set('g_auth','1');if(S.f.dist!=null&&DIST[S.f.dist])S.city=+S.f.dist;await loadFields();await lbk();if(typeof onBoot=='function')onBoot()}

// ---------- NASA POWER (public, no key) ----------
const hav=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const here=()=>S.auth&&S.pin?S.pin:S.loc&&S.pos?S.pos:[CITY[S.city].lat,CITY[S.city].lon];
function geo(){const h=here();if(typeof placeSamples=='function')placeSamples();MD.forEach(m=>m.km=Math.max(1,Math.round(hav(h,[m.lat,m.lon])*1.3)));MD.sort((a,b)=>a.km-b.km);PV.forEach(p=>{if(p.lat)p.km=Math.max(1,Math.round(hav(h,[p.lat,p.lon])*1.3))})}
const mpr=(m,k)=>S.mp[S.crop+'|'+m.n]?.p??k.price;
const isDry=F=>F.wetA<-.04||F.rr<.9||F.wet<.3;
const ymd=d=>iso(d).replace(/-/g,''),mean=a=>{a=a.filter(x=>typeof x=='number'&&x>-900);return a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN};
async function pw(kind,ps,s,e,lat,lon){const c=new AbortController(),to=setTimeout(()=>c.abort(),30000);try{const r=await fetch(`https://power.larc.nasa.gov/api/temporal/${kind}/point?parameters=${ps}&community=ag&longitude=${lon.toFixed(3)}&latitude=${lat.toFixed(3)}&start=${s}&end=${e}&format=json`,{signal:c.signal});if(!r.ok)throw new Error(T('e_nasaCode',r.status));return(await r.json()).properties.parameter}finally{clearTimeout(to)}}
async function climate(){const[lat,lon]=here(),now=new Date(),y=now.getFullYear(),key=`g_pw_${lat.toFixed(1)}_${lon.toFixed(1)}`;
const c=store.json(key);if(c&&Date.now()-c.ts<216e5)return c.F;
const[m,d]=await Promise.all([pw('monthly','T2M,PRECTOTCORR,GWETROOT',y-9,y,lat,lon),pw('daily','T2M,T2M_MAX,T2M_MIN,PRECTOTCORR,GWETROOT',ymd(new Date(now-33*864e5)),ymd(new Date(now-3*864e5)),lat,lon)]);
const cm=now.getMonth()+1,rec=[1,2,3].map(i=>{let mm=cm-i,yy=y;if(mm<1){mm+=12;yy--}return[yy,mm]}),ry=Math.min(...rec.map(r=>r[0])),rm=rec.map(r=>r[1]);
const V=(p,f)=>Object.keys(p).filter(k=>k.slice(4)!='13'&&f(+k.slice(0,4),+k.slice(4))).map(k=>p[k]),RC=(yy,mm)=>rec.some(r=>r[0]==yy&&r[1]==mm),BS=(yy,mm)=>yy<ry&&rm.includes(mm);
const F={live:1,lat,lon,tA:mean(V(m.T2M,RC))-mean(V(m.T2M,BS)),rr:mean(V(m.PRECTOTCORR,RC))/mean(V(m.PRECTOTCORR,BS)),wet:mean(V(m.GWETROOT,RC)),wetA:mean(V(m.GWETROOT,RC))-mean(V(m.GWETROOT,BS))};
const sr=p=>Object.keys(p).filter(k=>k.slice(4)!='13'&&p[k]>-900).sort().slice(-24).map(k=>p[k]);F.sT=sr(m.T2M);F.sR=sr(m.PRECTOTCORR);F.sW=sr(m.GWETROOT);const dv=k=>Object.values(d[k]).filter(x=>x>-900);F.t30=mean(dv('T2M'));F.rain30=dv('PRECTOTCORR').reduce((a,b)=>a+b,0);F.frost=dv('T2M_MIN').filter(x=>x<=2).length;F.heat=dv('T2M_MAX').filter(x=>x>=40).length;
const ks=Object.keys(d.T2M).filter(k=>d.T2M[k]>-900);F.asof=ks.length?ks[ks.length-1].replace(/(\d{4})(\d\d)(\d\d)/,'$1-$2-$3'):'';
if([F.tA,F.rr,F.wet,F.wetA,F.t30].some(x=>!isFinite(x)))throw new Error(T('e_nasaGap'));
store.set(key,JSON.stringify({ts:Date.now(),F}));return F}
const spark=(a,c)=>{const mn=Math.min(...a),mx=Math.max(...a),w=100/(a.length-1);return`<svg class=sp viewBox="0 0 100 32" preserveAspectRatio=none width=100% height=40><polyline fill=none stroke="${c}" stroke-width=2 vector-effect=non-scaling-stroke points="${a.map((v,i)=>(i*w).toFixed(1)+','+(30-(mx==mn?15:(v-mn)/(mx-mn)*28)).toFixed(1)).join(' ')}"/></svg>`};
const wxCard=F=>{const sg=n=>(n>=0?'+':'')+n.toFixed(1);return`<div class="card wx"><b>${F.demo?T('wx_demo'):isDry(F)?T('wx_dry'):T('wx_ok')}</b><div class="chips st"><span class=chip>🌡 ${T('wx_t',sg(F.tA))}</span><span class=chip>🌧 ${T('wx_r',Math.round(F.rr*100))}</span><span class=chip>💧 ${T('wx_w',Math.round(F.wet*100))}</span><span class=chip>🧊 ${T('wx_f',F.frost)}</span><span class=chip>🔥 ${T('wx_h',F.heat)}</span></div>${F.sT?`<div class=sps>${[['🌡 '+T('wx_st'),F.sT,'#c2410c'],['🌧 '+T('wx_sr'),F.sR,'#0369a1'],['💧 '+T('wx_sw'),F.sW,'#15803d']].map(x=>`<div><small class=mut>${x[0]}</small>${spark(x[1],x[2])}</div>`).join('')}</div>`:''}<div class=mut>🛰 ${F.demo?T('wx_demo_src'):T('wx_src',F.asof,F.lat.toFixed(2)+', '+F.lon.toFixed(2))}</div></div>`};

// ---------- crop maths + ranking ----------
const dk=id=>S.costs[id]=S.costs[id]||{seed:CR[id].c[0],fert:CR[id].c[1],water:CR[id].c[2],labour:CR[id].c[3],price:CR[id].p};
const calc=()=>{const c=CR[S.crop],k=dk(S.crop),cost=(k.seed+k.fert+k.water+k.labour)*S.acres,kg=c.y*S.acres;return{cost,kg,inc:kg*k.price,k}};
const prof=id=>{const c=CR[id];return c.y*c.p-c.c.reduce((a,b)=>a+b,0)};
function rank(){const F=S.F,dry=isDry(F),hot=F.tA>1,pv=CR[S.cur],w=S.prio;
return Object.entries(CR).filter(([id,c])=>id!=S.cur&&(c.s=='b'||c.s==S.season)).map(([id,c])=>{const fc=pv&&c.fam!=pv.fam;
const sc=w.water*(3-c.w)*(dry?2:1)+(hot?c.h:0)+w.soil*((c.leg?2:0)+(c.deep?1:0)+(pv?(fc?1:-2):0))+w.income*prof(id)/20000;
return{id,sc,dry,hot,bn:[c.leg&&'bn_leg',c.deep&&'bn_deep',fc&&'bn_fam'].filter(Boolean),rk:['rk_check',c.w>2&&'rk_water'].filter(Boolean)}}).sort((a,b)=>b.sc-a.sc).slice(0,3)}

// ---------- voice guide: 1) recorded clip  2) Azure voice via Supabase  3) the phone's own voice ----------
let spk=0,curAudio=null,VC={};const vcache={},heard=new Set();
fetch('assets/voice/clips.json').then(r=>r.ok?r.json():{}).then(j=>{VC=j||{}}).catch(()=>{});
const vlang=()=>S.lang=='en'?'en':S.lang=='pa'?'pa':'ur';
const canAutoplay=()=>!navigator.userActivation||navigator.userActivation.hasBeenActive;
function stopSpeak(){spk++;try{speechSynthesis.cancel()}catch(e){}if(curAudio){curAudio.pause();curAudio=null}}
async function playSrc(src,id){if(id!=spk)return;curAudio=new Audio(src);await curAudio.play()}
function needTap(){const b=$('#suno');if(b)b.hidden=false}
// o = [en, ur, pa]; key = recorded clip name. Roman Urdu users hear Urdu; Punjabi falls back to the Urdu voice reading Shahmukhi
async function speak(o,key){const id=++spk,vl=vlang(),ur=vl!='en',text=vl=='en'?o[0]:vl=='pa'&&o[2]?o[2]:o[1],c=window.GREEN_CFG||{};
if(key&&(VC[vl]||[]).includes(key)){try{return await playSrc(`assets/voice/${vl}/${key}.mp3`,id)}catch(e){if(e&&e.name=='NotAllowedError')return needTap()}}
if(c.supabaseUrl&&SB){try{const k=(ur?'u':'e')+text;if(!vcache[k]){const ss=(await SB.auth.getSession()).data.session,r=await fetch(c.supabaseUrl+'/functions/v1/tts',{method:'POST',headers:{'Content-Type':'application/json',apikey:c.supabaseKey,Authorization:'Bearer '+(ss?ss.access_token:c.supabaseKey)},body:JSON.stringify({text,lang:ur?'ur':'en'})});if(!r.ok)throw 0;vcache[k]=URL.createObjectURL(await r.blob())}return await playSrc(vcache[k],id)}catch(e){if(e&&e.name=='NotAllowedError')return needTap()}}
try{const vs=speechSynthesis.getVoices(),uv=ur&&vs.find(v=>/^ur/i.test(v.lang)),ev=vs.find(v=>/en[-_](IN|PK)/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang)),u=new SpeechSynthesisUtterance(uv||!ur?text:o[0]);u.voice=uv||ev||null;u.lang=uv?uv.lang:ev?ev.lang:'en-IN';u.rate=.92;u.pitch=1.05;if(ur&&!uv&&!speak.w){speak.w=1;toast(T('t_noUrVoice'))}if(id==spk)speechSynthesis.speak(u)}catch(e){}}
function guide(s,force){if(VK[s])s=VK[s]();if((!VOICE_ON&&!force)||!GL[s])return;if(s=='rec'&&!S.F)return;if(!force&&!canAutoplay())return needTap();const g=s=='rec'?GL.rec(S.F,rank()[0].id):GL[s]();clearTimeout(guide.t);stopSpeak();heard.add(s);if(s=='home'){const b=$('#suno');if(b)b.hidden=true}guide.t=setTimeout(()=>speak(g,s=='rec'?(S.F.demo?'rec_demo':null):s),force?0:450)}
const guideOnce=s=>{if(!heard.has(s))guide(s)};
function setVoice(v){VOICE_ON=v;store.set('g_voice',v?'on':'off');if(!v)stopSpeak();else guide(S.scr,1)}

// ---------- speech input ----------
const UDIG={'۰':0,'۱':1,'۲':2,'۳':3,'۴':4,'۵':5,'۶':6,'۷':7,'۸':8,'۹':9,'٠':0,'١':1,'٢':2,'٣':3,'٤':4,'٥':5,'٦':6,'٧':7,'٨':8,'٩':9};
const latinDigits=s=>String(s||'').replace(/[۰-۹٠-٩]/g,c=>UDIG[c]);
const NUMW={sifar:0,zero:0,'صفر':0,aik:1,ek:1,one:1,'ایک':1,do:2,two:2,'دو':2,teen:3,three:3,'تین':3,char:4,chaar:4,four:4,'چار':4,paanch:5,panch:5,five:5,'پانچ':5,che:6,chay:6,six:6,'چھ':6,saat:7,seven:7,'سات':7,aath:8,eight:8,'آٹھ':8,nau:9,nine:9,'نو':9,das:10,ten:10,'دس':10,'اک':1,panj:5,'پنج':5,'تن':3,'چھے':6,'ست':7,'اٹھ':8};
const toNum=s=>{const t=latinDigits(s).toLowerCase().trim(),d=t.match(/\d+(?:\.\d+)?/);if(d)return d[0];const w=t.split(/\s+/).find(x=>NUMW[x]!=null);return w?String(NUMW[w]):''};
const dg=s=>latinDigits(s).replace(/\D/g,'');
function listen(cb,el){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast(T('t_noVoiceIn'),'err');clearTimeout(guide.t);stopSpeak();try{listen.r&&listen.r.abort()}catch(e){}const r=listen.r=new SR();r.lang=S.lang=='en'?'en-IN':'ur-PK';r.interimResults=false;r.maxAlternatives=1;if(el)el.classList.add('lis');sfx('mic');buzz(15);
r.onresult=e=>{sfx('pop');cb(e.results[0][0].transcript)};r.onerror=e=>toast(T(/not-allowed|service-not-allowed/.test(e.error)?'t_micDenied':e.error=='no-speech'?'t_noSpeech':'t_micErr'),'err');r.onend=()=>document.querySelectorAll('.lis').forEach(x=>x.classList.remove('lis'));try{r.start()}catch(e){r.onend()}}

// ---------- sign-up form ----------
const FD=[['name','f_name','text','Ahmed Khan'],['village','f_village','text','Chakri'],['land','f_land','number','5'],['mobile','f_mobile','tel','03001234567']];
const VL={name:v=>/^[\p{L} .'-]{2,40}$/u.test((v||'').trim()),village:v=>(v||'').trim().length>1,land:v=>+latinDigits(v)>0&&+latinDigits(v)<=5000,mobile:v=>/^0?3\d{9}$/.test(dg(v).replace(/^92/,''))};
const fdl=()=>FD.filter(f=>!(S.signP&&!S.auth&&f[0]=='land'));
const okf=()=>fdl().every(([k])=>VL[k](S.f[k]));
const chk=()=>{const b=$('#ok');if(b)b.disabled=!okf();fdl().forEach(([k])=>{const e=$('#e_'+k);if(e)e.textContent=S.f[k]&&!VL[k](S.f[k])?T('f_check'):''})};
function parse(x){const f=S.f;x=latinDigits(x);(x.match(/\d[\d\- ]{8,}\d/g)||[]).map(dg).forEach(n=>{if(n.length>=10&&n.length<=12)f.mobile=n});let m=x.match(/(?:naam|name|نام|ناں)\s+(?:is\s+)?(.+?)(?:\s+(?:hai|he|ہے|اے|gaon|village|گاؤں|گاوں|پنڈ|pind)|[,،]|$)/i);if(m)f.name=m[1].trim();m=x.match(/(?:gaon|gaun|village|pind|گاؤں|گاوں|پنڈ)\s+(.+?)(?:\s+(?:hai|he|ہے|اے|\d)|[,،]|$)/i);if(m)f.village=m[1].trim();m=x.match(/(\S+)\s*(?:acre|ekar|ekr|ایکڑ|کلے|killay)/i);if(m){const n=toNum(m[1]);if(n)f.land=n}}

// ---------- background network art (splash + home) ----------
function netSVG(seed,cls){let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pts=[];
for(let i=0;i<26;i++){const top=i<13;pts.push([rnd()*400,top?rnd()*260:540+rnd()*260])}
let L='',C='';pts.forEach((p,i)=>{pts.map((q,j)=>[j,Math.hypot(p[0]-q[0],p[1]-q[1])]).filter(([j,d])=>j>i&&d<150).slice(0,2).forEach(([j,d])=>{L+=`<line x1="${p[0]|0}" y1="${p[1]|0}" x2="${pts[j][0]|0}" y2="${pts[j][1]|0}" style="--l:${d|0};--d:${(i*.05).toFixed(2)}s"/>`});C+=`<circle cx="${p[0]|0}" cy="${p[1]|0}" r="${(1.6+rnd()*2.6).toFixed(1)}" style="--d:${(.2+i*.05).toFixed(2)}s"/>`});
return`<svg class="net ${cls}" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${L}${C}</svg>`}

// ---------- search (home) ----------
const normz=s=>latinDigits(String(s||'')).toLowerCase().normalize('NFKD').replace(/[̀-ًͯ-ٰٟ]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[هة]/g,'ہ').replace(/[أإ]/g,'ا').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const allL=k=>TX[k].join(' ');
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return p[b.length]}
let SIDX=null;
function buildIndex(){const it=[],add=(id,em,title,sub,keys,run)=>it.push({id,em,title,sub,run,tk:[...new Set(normz(title+' '+keys).split(' ').filter(Boolean))]});
const pg=T('s_page'),cr=T('s_crop'),st=T('s_setting'),sec=T('s_section'),md=T('s_mandi');
add('green','🌾','GREEN',sec+' · '+T('h_green_sub'),allL('h_green_sub')+' green kheti farm farming zameen fasal crops کھیتی',()=>A.green());
add('vamo','🚐','VAMO',sec+' · '+T('h_vamo_sub'),allL('h_vamo_sub')+' vamo transport pick drop van gaari ride safar سواری گاڑی',()=>A.vamo());
add('crop','🌱',T('crop_title'),'GREEN · '+pg,allL('crop_title')+' '+allL('s_k_crop'),()=>openG('crop'));
add('rec','🛰',T('rec_title'),'GREEN · '+pg,allL('rec_title')+' '+allL('s_k_rec'),()=>openG('rec'));
add('cost','💰',T('cost_title'),'GREEN · '+pg,allL('cost_title')+' '+allL('s_k_cost'),()=>openG('cost'));
add('mandi','⚖️',T('mandi_title'),'GREEN · '+pg,allL('mandi_title')+' '+allL('s_k_mandi'),()=>openG('mandi'));
add('bk_m','🚜',T('bk_m'),'GREEN · '+T('book_title'),allL('bk_m')+' '+allL('book_title')+' tractor harvester machine thresher',()=>{S.tab='m';S.ld=null;openG('book')});
add('bk_w','👷',T('bk_w'),'GREEN · '+T('book_title'),allL('bk_w')+' '+allL('book_title')+' mazdoor labour labor workers kaam',()=>{S.tab='w';S.ld=null;openG('book')});
add('bk_t','🚚',T('bk_t'),'GREEN · '+T('book_title'),allL('bk_t')+' '+allL('book_title')+' truck pickup transport loader',()=>{S.tab='t';openG('book')});
add('guide','📖',T('guide_title'),'GREEN · '+pg,allL('guide_title')+' '+allL('s_k_guide'),()=>openG('guide'));
add('bks','📋',T('m_bks'),'GREEN · '+pg,allL('m_bks')+' booking slip receipt',()=>openG('bks'));
add('prof','👤',T('m_prof'),'GREEN · '+pg,allL('m_prof')+' profile account naam',()=>openG('prof'));
if(!S.auth){add('signup','✍️',T('signup'),'GREEN · '+pg,allL('signup')+' register account banayein',()=>{S.after=null;openG('welcome')});add('login','🔑',T('login'),'GREEN · '+pg,allL('login')+' sign in',()=>A.login())}
else add('out','🚪',T('m_out'),st,allL('m_out')+' sign out',()=>A.askout());
add('lang','🌐',T('m_lang'),st,allL('m_lang')+' english urdu roman punjabi پنجابی اردو language zaban',()=>{S.ddl=1;A.menu()});
add('sound','🔔',T('m_sound'),st,allL('m_sound')+' sound awaz mute volume vibration',()=>A.menu());
add('voice','🗣',T('m_voice'),st,allL('m_voice')+' voice guide awaz',()=>A.menu());
Object.keys(CR).forEach(id=>add('c_'+id,CR[id].img.length>3?`<img src="${IMG}${CR[id].img}.jpg" alt="">`:CR[id].img,cn(id),'GREEN · '+cr,CROP_TX[id].n.join(' ')+' '+CR[id].syn,()=>{S.cur=id;S.q='';openG('crop')}));
add('c_empty','🟫',T('empty'),'GREEN · '+cr,allL('empty')+' khali empty fallow',()=>{S.cur='empty';openG('crop')});
MD.forEach(m=>add('m_'+m.n,'📍',nm(m),'GREEN · '+md,m.n+' '+m.u+' mandi market',()=>{S.mi=Math.max(0,MD.indexOf(m));S.miName=m.n;openG('mandi')}));
if(typeof fieldsIndex=='function')fieldsIndex(add);if(typeof pvIndex=='function')pvIndex(add);
SIDX=it}
function search(q){const qt=normz(q).split(' ').filter(Boolean);if(!qt.length)return[];
return SIDX.map(it=>{let s=0;for(const t of qt){let b=0;for(const k of it.tk){if(k==t){b=10;break}if(k.startsWith(t))b=Math.max(b,7);else if(t.length>2&&k.includes(t))b=Math.max(b,4);else if(t.length>3&&lev(k,t)<=(t.length>6?2:1))b=Math.max(b,3)}if(!b)return null;s+=b}if(normz(it.title).startsWith(qt.join(' ')))s+=6;return{it,s}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,8).map(x=>x.it)}
const hl=(title,q)=>{const t=normz(q).split(' ').filter(Boolean).sort((a,b)=>b.length-a.length)[0],i=t?title.toLowerCase().indexOf(t):-1;return i<0?esc(title):esc(title.slice(0,i))+'<mark>'+esc(title.slice(i,i+t.length))+'</mark>'+esc(title.slice(i+t.length))};
function renderRes(){const box=$('#sres');if(!box)return;const q=S.hq.trim(),clr=$('[data-a=hqclr]');if(clr)clr.hidden=!q;
if(!S.sopen){box.innerHTML='';$('#app').classList.remove('sop');return}$('#app').classList.add('sop');
const row=(it,i)=>`<button class="sri rp ${i==S.sk?'on':''}" data-a=pick data-v="${esc(it.id)}" role=option><span class=e>${it.em}</span><span class=tx><b>${q?hl(it.title,q):esc(it.title)}</b><small>${esc(it.sub)}</small></span>${ic('back','fwd')}</button>`;
if(!q){const rc=(store.json('nx_recent')||[]).map(id=>SIDX.find(x=>x.id==id)).filter(Boolean),pop=['c_wheat','m_'+MD[0].n,'bk_m','rec'].map(id=>SIDX.find(x=>x.id==id)).filter(Boolean);S.res=rc.length?rc:pop;box.innerHTML=`<div class=sres role=listbox><div class=shead>${T(rc.length?'s_recent':'s_popular')}</div>${S.res.map(row).join('')}</div>`;return}
S.res=search(q);box.innerHTML=`<div class=sres role=listbox>${S.res.length?`<div class=shead>${T('s_results',S.res.length)}</div>`+S.res.map(row).join(''):`<div class=snone><div>🔍</div><b>${T('s_none',esc(q))}</b><small>${T('s_try')}</small></div>`}</div>`}
function runPick(id){const it=SIDX.find(x=>x.id==id);if(!it)return;const r=[id,...(store.json('nx_recent')||[]).filter(x=>x!=id)].slice(0,5);store.set('nx_recent',JSON.stringify(r));S.sopen=0;S.hq='';const i=$('#hq');if(i){i.value='';i.blur()}renderRes();it.run()}

// ---------- GREEN screens ----------
const tile=(id,im)=>`<button class="tile rp ${S.cur==id?'sel':''}" data-a=cur data-v=${id}>${im}<b>${cn(id)}</b>${S.cur==id?`<span class=tk>${ic('check')}</span>`:''}</button>`;
const tiles=()=>{const q=normz(S.q);return(q?'':tile('empty',`<div class=em>${FLD}</div>`))+(Object.keys(CR).filter(id=>!q||normz(CROP_TX[id].n.join(' ')+' '+CR[id].syn).includes(q)).map(id=>tile(id,pic(id))).join('')||`<p class="mut c" style="grid-column:1/-1">${T('no_crop')}</p>`)};
const BAG='<svg viewBox="0 0 64 64" width="60" height="60"><path d="M20 22C8 34 6 52 18 58C26 62 38 62 46 58C58 52 56 34 44 22Z" fill="#1f8f45"/><path d="M22 23L17 7C23 12 28 8 32 5C36 8 41 12 47 7L42 23Z" fill="#14702f"/><circle cx="32" cy="44" r="10" fill="none" stroke="#fff" stroke-width="3"/><circle cx="32" cy="44" r="4" fill="#fff"/></svg>';
const FLD='<svg viewBox="0 0 60 40" width="72" height="48"><rect width="60" height="40" rx="6" fill="#d9b98a"/><path d="M-5 30L25 5M5 40L40 5M20 40L55 5M35 40L65 5" stroke="#8b5e34" stroke-width="3"/></svg>';
const wl=w=>T(['','w_lo','w_md','w_hi'][w]);
const rcard=(r,i,big)=>{const c=CR[r.id],cost=c.c.reduce((a,b)=>a+b,0),p=prof(r.id),w=lv(c.w,2,3),k=lv(cost,30000,60000),f=lv(p,30000,50000,1),F=S.F,open=S.ex==r.id;
return`<div class="card cc rp ${big?'best':''} ${S.sel==r.id?'sel':''}" data-a=sel data-v=${r.id}>${pic(r.id)}<div><div class=ch><b>${cn(r.id)}</b><button class="ib rp" data-a=sayc data-v=${r.id} aria-label="${T('listen')}">${ic('vol')}</button></div>${i?`<span class=mut>${T('rec_n',i+1)}</span>`:`<span class=tag>★ ${T('rec_best')}</span>`}<div class=ms><div class=m>💧<br>${T('m_water')}<br><b class=${w[1]}>${w[0]}</b></div><div class=m>💰<br>${T('m_cost')}<br><b class=${k[1]}>${k[0]}</b></div><div class=m>📈<br>${T('m_profit')}<br><b class=${f[1]}>${f[0]}</b></div></div><div class=mut>~ ${rs(p)} / ${T('acre')}</div><button class=lnk data-a=ex data-v=${r.id}>${T(open?'hide':'why')}</button></div></div>${open?`<div class="card ev"><b>${T('ev_l')}:</b> ${T('ev_line',F.demo?T('ev_demo'):'NASA POWER',T(r.dry?'ev_dry':'ev_norm'),Math.round(F.rr*100),Math.round(F.wet*100),r.hot?T('ev_hot',F.tA.toFixed(1)):'',wl(c.w))}<br><b>${T('bn_l')}:</b> ${r.bn.map(x=>T(x)).join('; ')||'—'}<br><b>${T('rk_l')}:</b> ${r.rk.map(x=>T(x)).join('; ')}<br><small class=mut>${T('how')}</small><br><b>${T('gaps_l')}:</b> ${T('gaps')}<br><b>${T('conf_l')}:</b> ${T(F.demo?'conf_none':'conf_med')}. ${T('conf_ask')}</div>`:''}`};
const SC={
welcome:()=>({t:T('au_title'),st:T(SB?'au_sub':'su_sub'),b:authBody()}),
form:()=>({t:T(S.auth?'f_edit':'f_title'),st:T('f_sub'),b:(S.voice?`<div class="card vc"><b>${ic('mic')} ${T('f_heard')}</b><div>${esc(S.heard||T('f_say'))}</div><button class="b s rp" data-a=all>${ic('mic')} ${T('f_all')}</button></div>`:'')+fdl().map(([k,l,ty,ph])=>`<label class=fl><small>${T(l)}</small><div><input data-f=${k} type=${ty=='tel'?'tel':'text'} inputmode=${ty=='text'?'text':ty=='tel'?'tel':'decimal'} value="${esc(S.f[k])}" placeholder="${ph}" autocomplete=${k=='name'?'name':k=='mobile'?'tel':'off'} dir=auto${k=='mobile'&&S.vphone?' readonly':''}><button type=button class="ib mic rp" data-a=mic data-v=${k} aria-label="${T('speak')}">${ic('mic')}</button></div><em id=e_${k}></em></label>`).join('')+`<label class=fl><small>${T('f_dist')}</small><div><select data-f=dist aria-label="${T('f_dist')}">${DIST.map((d,i)=>`<option value=${i} ${i==(S.f.dist??S.city)?'selected':''}>${esc(nm(d))}</option>`).join('')}</select></div></label><p class="mut c">🔒 ${T('f_priv')}</p>`,f:`<button class="b o rp" data-a=read>${ic('vol')} ${T('f_read')}</button><button class="b rp" id=ok data-a=ok ${okf()?'':'disabled'}>${ic('check')} ${T(S.auth?'save':'confirm')}</button>`}),
crop:()=>({t:T('crop_title'),st:T('crop_sub'),b:`<div class="card lc"><span class=pin>📍</span><div><b>${S.pos&&S.loc?T('loc_gps'):nm(CITY[S.city])}</b><div class=mut>${T(S.loc?'loc_on':'loc_off')}</div>${S.loc?'':`<select data-city aria-label="${T('loc_city')}">${CITY.map((c,i)=>`<option value=${i} ${i==S.city?'selected':''}>${esc(nm(c))}</option>`).join('')}</select>`}</div><button class="tg ${S.loc?'on':''}" data-a=loc role=switch aria-checked=${!!S.loc} aria-label="${T('loc_l')}"></button></div><div class=sr>${ic('search')}<input id=q data-q placeholder="${T('crop_search')}" value="${esc(S.q)}" autocomplete=off><button class="ib mic rp" data-a=mic data-v=q aria-label="${T('speak')}">${ic('mic')}</button></div><div class=chips><span class=mut>${T('season_l')}</span><button class="chip rp ${S.season=='r'?'on':''}" data-a=season data-v=r>${T('rabi')}</button><button class="chip rp ${S.season=='k'?'on':''}" data-a=season data-v=k>${T('kharif')}</button></div><div class=gr id=grid>${tiles()}</div>`,f:`<button class="b rp ${S.cur?'pulse':''}" id=nx data-a=next ${S.cur?'':'disabled'}>${T('next_step')} ${ic('back','fwd')}</button>`}),
rec:()=>{if(S.busy)return{t:T('rec_title'),b:`<div class=ob><div class=or><i>🛰</i></div><span>🌍</span></div><p class=c><b id=stp>${T('ld_1')}</b></p><div class=bar><i></i></div><p class="c mut">${T('ld_note')}</p>`};
if(!S.F)return{t:T('rec_title'),b:`<div class=al>⚠️ <b>${T('e_nasa')}</b><div class=mut>${esc(S.err)}</div><div class=mut>${T('e_nasa_sub')}</div></div>`,f:`<button class="b o rp" data-a=demo2>${T('use_demo')}</button><button class="b rp" data-a=retry>${T('retry')}</button>`};
const rc=rank(),cc=CR[S.cur];if(!(CR[S.sel]&&(S.sel==S.cur||rc.some(r=>r.id==S.sel))))S.sel=rc[0].id;
return{t:T('rec_title'),st:typeof fieldSub=='function'?fieldSub():T('rec_sub'),b:`${typeof fcBanner=='function'?fcBanner():''}<div class=bestl>★ ${T('rec_best_l')}</div>${rcard(rc[0],0,1)}${rc.length>1?`<button class="lnk more2 rp" data-a=recmore>${T(S.rmore?'rec_less':'rec_more',rc.length-1)}</button>`:''}${S.rmore?rc.slice(1).map((r,i)=>rcard(r,i+1)).join(''):''}<details class="card wxd"><summary>☁️ ${T('wx_details')}</summary>${wxCard(S.F)}<div class=chips><span class=mut>${T('care')}</span>${[['water','p_water'],['income','p_income'],['soil','p_soil']].map(([k,n])=>`<button class="chip rp ${S.prio[k]==3?'on':''}" data-a=prio data-v=${k}>${T(n)}</button>`).join('')}</div><div class="card cc ${cc?'rp':''} ${cc&&S.sel==S.cur?'sel':''}" ${cc?`data-a=sel data-v=${S.cur}`:''} style="display:block">🌾 <b>${T('now_grow')}:</b> ${cn(S.cur)}${cc?' – '+T('uses_w',wl(cc.w)):''}</div></details><p class=mut>${T('rec_note')}</p>`,f:`<button class="b rp" data-a=pick2 data-v=${S.sel}>${T('select_x',cn(S.sel))}</button>`}},
det:()=>{const Tl=(a,im,k,s)=>`<button class="tile rp" data-a=go data-v=${a}>${im}<b>${T(k)}</b><small>${T(s)}</small></button>`;
return{t:cn(S.crop),st:T('det_sub'),b:`<div class=hz>${pic(S.crop,'hero')}</div><div class=gr>${Tl('cost',`<div class=em>${BAG}</div>`,'cost_title','cost_s')}${Tl('mandi',`<img src="${IMG}mandi.jpg" alt="">`,'mandi_title','mandi_s')}${Tl('book',`<img src="${IMG}tractor.jpg" alt="">`,'book_title','book_s')}${Tl('guide',`<img src="${IMG}guide.jpg" alt="">`,'guide_title','guide_s')}</div>`,f:`<button class="b rp" data-a=use>${ic('check')} ${T('use_crop')}</button>`}},
cost:()=>{const k=dk(S.crop);return{t:T('cost_title'),st:cn(S.crop),b:`<div class=stp><button class=rp data-a=ac data-v=-1 aria-label="−">−</button><span>${S.acres} ${T('acre')}</span><button class=rp data-a=ac data-v=1 aria-label="+">+</button></div><div class=card><p class=mut>${T('per_acre')}</p>${[['seed','🌱','c_seed'],['fert','🧴','c_fert'],['water','💧','c_water'],['labour','👷','c_labour'],['price','⚖️','c_price']].map(([x,e,l])=>`<label class=row><span>${e} ${T(l)}</span><input type=number inputmode=numeric data-c=${x} value="${k[x]}"></label>`).join('')}</div><div class=tot><span>${T('tot_cost')}</span><span id=tc></span></div><div class="card kv2"><span>${T('exp_inc')}</span><b id=ti></b></div><div class="tot p"><span>${T('profit')}</span><span id=tp></span></div><p class=mut>${T('est_note')}</p>`,f:`<button class="b rp" data-a=save>${T('save')}</button>`}},
mandi:()=>{const x=calc(),m=MD[S.mi],pr=mpr(m,x.k),tr=m.km*60,net=x.kg*pr-x.cost-tr;return{t:T('mandi_title'),st:T('mandi_sub'),b:`<img class=hero src="${IMG}mandi.jpg" alt="">${MD.slice(0,Math.max(5,S.mi+1)).map((d,i)=>`<button class="card cc rp ${i==S.mi?'sel':''}" data-a=mi data-v=${i} style="display:block;text-align:start"><b>${i==S.mi?'✔ ':''}${esc(nm(d))}</b> ${i==0?`<span class=tag>${T('nearest')}</span>`:''}<div class=sb><span>📍 ${d.km} km</span><b>${CUR} ${mpr(d,x.k).toFixed(0)} / kg${S.mp[S.crop+'|'+d.n]?'':` (${T('est')})`}</b></div></button>`).join('')}<div class="card sb"><span>🚚 ${T('transport')}</span><b>− ${rs(tr)}</b></div><div class="tot p"><span>${T('net_profit')}</span><span>${rs(net)}</span></div>`,f:`<a class="b rp" target=_blank rel=noopener href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.n)}">🧭 ${T('route')}</a><button class="b o rp" data-a=truck>${T('book_truck')}</button>`}},
guide:()=>{const g=CROP_TX[S.crop].g,dry=S.F&&isDry(S.F);return{t:T('guide_title'),st:cn(S.crop),b:`<img class=hero src="${IMG}guide.jpg" alt=""><button class="big rp" data-a=play><i>▶</i><b>${T('play_guide')}</b></button>${[['🌱','g_sow'],['💧','g_water'],['🌾','g_harv']].map(([e,l],i)=>`<div class=card><b>${e} ${T(l)}</b><div>${P(g[i])}</div></div>`).join('')}${dry?`<div class=al>⚠️ ${T('dry_warn')}</div>`:''}`}},
prof:()=>({t:T('m_prof'),b:`<div class="card c"><div class=av>${esc((S.f.name||'?')[0].toUpperCase())}</div><h2>${esc(S.f.name)}</h2><div class=mut>📍 ${esc(S.f.village)}</div></div><div class=card>${[S.f.land?['f_land',esc(S.f.land)+' '+T('acre')]:null,['f_mobile',esc(S.f.mobile)],['f_dist',DIST[S.f.dist]?esc(nm(DIST[S.f.dist])):'—'],['m_fields',(S.fields||[]).length],['m_bks',S.bks.length]].filter(Boolean).map(([k,v])=>`<div class=kv><b>${T(k)}</b><span>${v}</span></div>`).join('')}</div>`,f:`<button class="b rp" data-a=edit>${ic('pen')} ${T('f_edit')}</button>`}),
login:()=>SC.welcome(),
otp:()=>({t:T('o_title'),st:T('o_sub',esc(S.otp.phone)),b:`<input id=otp class=otpi inputmode=numeric autocomplete=one-time-code maxlength=8 placeholder="••••••" dir=ltr aria-label="${T('o_title')}"><div class=c><button class=lnk data-a=resend id=rsd disabled>${T('o_resend_in',60)}</button></div><div class=c><button class=lnk data-a=chg>${T('o_change')}</button></div>`,f:`<button class="b rp" data-a=verify>${T('o_verify')}</button>`}),
bks:()=>({t:T('m_bks'),b:S.bks.length?S.bks.map(b=>`<div class=card><b>${esc(b.n)}</b> · ${esc(b.id)}<div class=mut>${fd(b.date)}, ${ftm(b.time)} · ${b.q||T('hours',b.hrs)} · ${rs(b.total)}</div></div>`).join(''):`<div class=empty><div>📋</div><b>${T('no_bks')}</b></div>`})};
const slipRows=b=>[[T('sl_id'),b.id],[T('sl_pv'),b.n],[T('date'),fd(b.date).replace(/&#\d+;/g,'')+', '+(TX['tm_'+b.time]?T('tm_'+b.time):b.time)],[T('sl_hrs'),b.q||b.hrs],[T('sl_place'),b.place],[T('sl_total'),rs(b.total)]].concat(b.vno?[[T('sl_vno'),b.vno]]:[]).concat(b.route?[[T('sl_route'),b.route]]:[]);
const okAnim=()=>`<div class=okw><svg viewBox="0 0 100 100" width=140 height=140><circle class=fl cx=50 cy=50 r=46 fill="#1f8f45"/><circle class=rg cx=50 cy=50 r=46 fill=none stroke="#8fd6a5" stroke-width=4 /><path class=ck d="M28 52l16 16 30-34" fill=none stroke=#fff stroke-width=9 stroke-linecap=round stroke-linejoin=round /></svg>${Array.from({length:26},(_,i)=>{const a=i/26*6.283,d=90+Math.random()*80;return`<i class=cf style="--x:${Math.cos(a)*d|0}px;--y:${Math.sin(a)*d|0}px;--c:${['#1f8f45','#f59e0b','#0ea5a5','#e11d48','#8b5cf6'][i%5]};animation-delay:${(.35+Math.random()*.2).toFixed(2)}s"></i>`}).join('')}</div>`;

// ---------- page frames ----------
function homeHTML(){return`<div class=nx>${netSVG(11,'still')}<header class=nh><button class="hamb rp" data-a=menu aria-label="${T('menu')}">${ic('menu')}</button><div class=brand><img src="${IMG}nexus-mark.webp" alt="" width=42 height=42>NEXUS</div></header>
<div class=srch><div class=sbox>${ic('search','si')}<input id=hq type=search enterkeyhint=search autocomplete=off spellcheck=false placeholder="${T('h_search')}" aria-label="${T('h_search')}" value="${esc(S.hq)}" dir=auto><button class=sx2 data-a=hqclr aria-label="${T('clear')}" ${S.hq?'':'hidden'}>${ic('close')}</button><button class="smic rp" data-a=hmic aria-label="${T('speak')}">${ic('mic')}</button></div><div id=sres></div></div><button id=suno class="suno rp" data-a=suno ${VOICE_ON&&!heard.has('home')?'':'hidden'}>${ic('vol')} ${T('suno')}</button>
<div class=cards><button class="hc hcb rp" data-a=green><span class=im><img src="${IMG}green-farmer.webp" alt="" fetchpriority=high width=720 height=540></span><span class=lb><b class=h2>GREEN</b><span class=p>${T('h_green_sub')}</span>${typeof homeGreenLine=='function'?homeGreenLine():''}<span class=cta>${ic('back','fwd')}</span></span></button><button class="vstrip rp" data-a=vamo><img src="${IMG}vamo-van.webp" alt="" loading=lazy width=96 height=66><span><b>VAMO</b><small>${T('h_vamo_sub')}</small></span><em class=soon>${T('soon')}</em></button></div></div>${fabHTML()}`}
const fabHTML=()=>`<div class=fab><button class=rp data-a=hear aria-label="${T('replay')}">${ic('replay')}</button><button class="rp ${VOICE_ON?'':'off'}" data-a=mute aria-label="${T('m_voice')}">${ic(VOICE_ON?'vol':'voloff')}</button></div>`;
function greenHTML(){const s=SC[S.scr]();if(s.bare)return`<main class=bare>${s.b}</main>${fabHTML()}`;const tb=typeof tripBanner=='function'?tripBanner():'';return`<header class=gh><button class="hb rp" data-a=back aria-label="${T('back')}">${ic('back','bk')}</button><img class=glogo src="${IMG}green-logo.webp" alt="GREEN" data-a=ghome><button class="hb rp" data-a=menu aria-label="${T('menu')}">${ic('menu')}</button></header><main class="${S.anim?'in':''}">${s.t?`<div class=pt><h1>${s.t}</h1>${s.st?`<p>${s.st}</p>`:''}</div>`:''}${tb}${s.b}</main>${s.f?`<footer class="${s.f3?'f3':''}">${s.f}</footer>`:''}${fabHTML()}`}
function R(){const nx=S.scr=='home';document.body.className=nx?'nxb':'gnb';const m=$('meta[name=theme-color]');if(m)m.content=nx?'#0b2a5a':'#ffffff';
$('#app').innerHTML=(nx?homeHTML():greenHTML())+(KP&&typeof demoBar=='function'?demoBar():'');document.body.classList.toggle('demo',!!KP);if(nx)renderRes();
if(S.anim){S.anim=0;const mn=$('main');if(mn)[...mn.children].forEach((e,i)=>e.style.animationDelay=Math.min(i,9)*50+'ms')}
if(S.scr=='cost')upd();if(S.scr=='form')chk();if(S.scr=='otp')otpTimer();if(typeof afterR=='function')afterR()}
function ovR(){const o=$('#ovl');let h='';const k=S.ov;
if(k=='menu')h=menuHTML();
else if(k=='vamo')h=`<div class=ov data-a=close><div class="sh vs" data-a=nop role=dialog><span class=vim><img src="${IMG}vamo-van.webp" alt=""><span class=soon>${T('soon')}</span></span><h2>VAMO</h2><p>${T('vamo_msg')}</p><button class="b nvb rp" data-a=close>${T('ok')}</button></div></div>`;
else if(k=='confirm'){const d=S.ovd=='del';h=`<div class=ov data-a=close><div class="sh c" data-a=nop role=alertdialog><div class="cfi ${d?'dg':''}">${ic(d?'trash':'logout')}</div><b class=cft>${T(d?'c_del':'c_out')}</b><p class=mut>${T(d?'c_del_sub':'c_out_sub')}</p><div class=row2><button class="b o rp" data-a=close>${T('cancel')}</button><button class="b rp ${d?'dang':''}" data-a=${d?'del':'out'}>${T(d?'m_del':'m_out')}</button></div></div></div>`}
else if(k=='contact'){const p=PV.find(x=>x.id==S.ovd);h=`<div class=ov data-a=close><div class=sh data-a=nop role=dialog><b class=cft>${esc(nm(p))}</b>${p.ph?`<div class=row2><a class="b rp" href="tel:${esc(p.ph)}">📞 ${T('call')}</a><a class="b o rp" href="sms:${esc(p.ph)}?body=${encodeURIComponent(T('sms',rs(S.off||p.r),T('u_'+(p.unit||'hour'))))}">💬 ${T('msg')}</a></div>`:''}<div class=card><div class=mut>${T('asking',rs(p.r),T('u_'+(p.unit||'hour')))}</div><div class=stp><button class=rp data-a=of data-v=-50>−</button><span>${rs(S.off||p.r)}</span><button class=rp data-a=of data-v=50>+</button></div></div><button class="b rp" data-a=bk data-v="${esc(p.id)}">📨 ${T('book_x',esc(nm(p)))}</button></div></div>`}
else if(OVX[k])h=OVX[k]();
o.innerHTML=h;document.body.classList.toggle('lock',!!k);if(typeof afterOv=='function')afterOv()}
function menuHTML(){const it=(a,i,l,x='')=>`<button class="mi rp" data-a=${a}>${ic(i)}<span>${l}</span>${x}</button>`,sw=(a,i,l,on)=>`<button class="mi rp" data-a=${a} role=switch aria-checked=${on}>${ic(i)}<span>${l}<small>${T(on?'on':'off')}</small></span><i class="tg ${on?'on':''}"></i></button>`,cl=LANGS.find(l=>l[0]==S.lang);
return`<div class="ov l" data-a=close><aside class=dr data-a=nop role=dialog aria-label="${T('menu')}"><div class=dh><div class=av>${S.auth?esc((S.f.name||'?')[0].toUpperCase()):ic('person')}</div><div class=dn><b>${S.auth?esc(S.f.name):T('guest')}</b><small>${S.auth?esc([S.f.village,S.f.land&&S.f.land+' '+T('acre')].filter(Boolean).join(' · ')):T('guest_sub')}</small></div><button class="hb rp" data-a=close aria-label="${T('close')}">${ic('close')}</button></div>
${S.auth?'':`<div class=row2><button class="b s rp" data-a=msignup>${T('signup')}</button><button class="b o s rp" data-a=login>${T('login')}</button></div>`}
${S.scr!='home'&&S.F&&!S.F.demo?`<div class=al>☀️ ${T('wx_avg',S.F.t30.toFixed(1))}<div class=mut>NASA POWER · ${S.F.asof}</div></div>`:''}
<nav>${it('nxhome','home',T('m_home'))}${it('green','leaf','GREEN')}${typeof menuPv=='function'?menuPv(it):''}${it('vamo','van','VAMO',`<em class=sn>${T('soon')}</em>`)}${S.auth&&S.mode!='p'?it('fields','leaf',T('m_fields')):''}${S.auth?it('prof','person',T('m_prof'))+it('bks','list',T('m_bks')):''}</nav>
<div class=msec>${T('m_settings')}</div>
<button class="mi rp dd ${S.ddl?'open':''}" data-a=ddl aria-expanded=${!!S.ddl}>${ic('globe')}<span>${T('m_lang')}<small>${cl[1]}</small></span>${ic('chev','cv')}</button>
${S.ddl?`<div class=ddm role=listbox>${LANGS.map(l=>`<button class="lgi rp ${S.lang==l[0]?'on':''}" data-a=setlang data-v=${l[0]} role=option aria-selected=${S.lang==l[0]}><span><b class="${l[0]=='ur'||l[0]=='pa'?'nas':''}">${l[1]}</b><small>${l[2]}</small></span>${S.lang==l[0]?ic('check'):''}</button>`).join('')}</div>`:''}
${sw('sx',SFX_ON?'vol':'voloff',T('m_sound'),SFX_ON)}${sw('vg','voice',T('m_voice'),VOICE_ON)}
${S.auth&&!KP?`<div class=msec></div>`+it('askdel','trash',T('m_del'))+it('askout','logout',T('m_out')):''}
<div class=msec>${T('m_more')}</div>${CFG().support?it('help','help',T('m_help')):''}${CFG().demo!==false?(KP?it('demo','swap',T('dm_switch'))+it('demoexit','logout',T('dm_exit')):it('demo','swap',T('dm_try'))):''}<div class=legal><a href="privacy.html" target=_blank rel=noopener>${T('privacy')}</a> · <a href="terms.html" target=_blank rel=noopener>${T('terms')}</a></div><div class=ver>NEXUS · v2.0${KP?' · DEMO':''}</div></aside></div>`}
const upd=()=>{const x=calc();[['#tc',x.cost],['#ti',x.inc],['#tp',x.inc-x.cost]].forEach(([i,v])=>{const e=$(i);if(e){tw(e,e._v||0,v);e._v=v}})};
function tw(el,a,b){const k=el._k=(el._k||0)+1,t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/650),e=1-Math.pow(1-p,3);el.textContent=rs(a+(b-a)*e);if(p<1&&el._k==k)requestAnimationFrame(f)})(t0)}

// ---------- sign-in: Google (free) and/or SMS code (needs an SMS provider). config.js: google:true|false, otp:true|false ----------
const OTP=()=>!!(SB&&CFG().otp);
const GOOG=()=>!!(SB&&CFG().google!==false);
const e164=m=>'+92'+dg(m).replace(/^(92|0)/,'');
const ph0=p=>p?'0'+String(p).replace(/\D/g,'').replace(/^92/,''):'';
const otpErr=e=>{const m=String(e&&e.message||e).toLowerCase();return T(/already|registered|exists/.test(m)?'o_exists':/signup|not found|not allowed/.test(m)?'o_noacc':/expired|invalid|token/.test(m)?'o_bad':/rate|security|seconds|too many/.test(m)?'o_wait':'o_fail')};
async function sendCode(){const ph=e164(S.otp.phone),tok=typeof captcha=='function'?await captcha():'';const r=await SB.auth.signInWithOtp({phone:ph,options:{shouldCreateUser:true,captchaToken:tok||undefined}});if(typeof captchaReset=='function')captchaReset();if(r.error)throw r.error;S.otp.at=Date.now();webOtp()}
function webOtp(){if(!('OTPCredential'in window))return;try{webOtp.c&&webOtp.c.abort()}catch(e){}const c=webOtp.c=new AbortController();navigator.credentials.get({otp:{transport:['sms']},signal:c.signal}).then(o=>{const i=$('#otp');if(o&&i){i.value=o.code;A.verify(null,$('[data-a=verify]'))}}).catch(()=>{})}
function otpTimer(){clearInterval(otpTimer.i);const f=()=>{const b=$('#rsd');if(!b)return clearInterval(otpTimer.i);const s=60-Math.floor((Date.now()-(S.otp.at||0))/1000);b.disabled=s>0;b.textContent=s>0?T('o_resend_in',s):T('o_resend')};f();otpTimer.i=setInterval(f,1000);setTimeout(()=>$('#otp')?.focus(),300)}
async function finishSignup(){if(S.vphone)S.f.mobile=S.vphone;await sv('profile',S.f);S.f0=null;S.has=1;S.auth=1;S.pendingProfile=0;store.set('g_auth','1');if(S.f.dist!=null&&DIST[S.f.dist])S.city=+S.f.dist;buildIndex();toast(T('t_welcome'),'ok');if(typeof onBoot=='function')onBoot();afterAuth()}
// after an online sign-in (Google or SMS): load the account, or ask for the few missing details
async function signedIn(u){UID=u.id;S.vphone=ph0(u.phone);const p=await ld('profile');
if(p){S.pendingProfile=0;await boot(p);buildIndex();toast(T('t_welcomeBack',p.name||''),'ok');afterAuth()}
else{const md=u.user_metadata||{};S.pendingProfile=1;S.f={mobile:S.vphone||'',name:String(md.full_name||md.name||'').slice(0,40),dist:S.city};S.voice=0;toast(T('o_complete'));go('form',0,['home'])}}
const GICON='<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function authBody(){const on=!!SB,dm=CFG().demo!==false;let h='<div class=auth>';
if(on&&GOOG())h+=`<button class="b gbtn rp" data-a=google>${GICON}<span>${T('au_google')}</span></button><p class="mut c sm">${T('au_google_sub')}</p>`;
if(on&&OTP())h+=`${GOOG()?`<div class=ya>${T('or')}</div>`:''}<label class=fl><small>${T('f_mobile')}</small><div><input id=lph type=tel inputmode=tel autocomplete=tel placeholder="03001234567" value="${esc(S.otp?.phone||'')}" dir=ltr maxlength=14><button type=button class="ib mic rp" data-a=micph aria-label="${T('speak')}">${ic('mic')}</button></div></label><button class="b o rp" data-a=sendc>💬 ${T('o_send')}</button><div id=ts class=ts></div>`;
if(on&&!GOOG()&&!OTP())h+=`<div class=al>⚠️ ${T('au_none')}</div>`;
if(!on)h+=`<div class=al>📱 ${T('au_local')}</div><div class=su><button class="orb" data-a=su data-v=1 aria-label="${T('su_voice')}"><i class=bars><b></b><b></b><b></b></i>${ic('mic')}<i class=bars><b></b><b></b><b></b></i><span class=bdg>${ic('leaf')}</span></button><b class=ol>${T('su_voice')}</b><span class=pill>${T('su_voice_sub')}</span><div class=ya>${T('or')}</div><button class="orb t" data-a=su aria-label="${T('su_type')}">${ic('pen')}<span class=bdg>${ic('doc')}</span></button><b class=ol>${T('su_type')}</b><span class=pill>${T('su_type_sub')}</span></div>${S.has?`<div class=lgc>${T('su_have')} <button class=lnk data-a=login>${T('login')}</button></div>`:''}`;
if(dm)h+=`<button class="dmc rp" data-a=demo><i>🧪</i><span><b>${T('dm_try')}</b><small>${T('dm_try_sub')}</small></span>${ic('back','fwd')}</button>`;
return h+`<p class="mut c sm">🔒 ${T('au_terms')} <a href="terms.html" target=_blank rel=noopener>${T('terms')}</a> · <a href="privacy.html" target=_blank rel=noopener>${T('privacy')}</a></p></div>`}

// ---------- navigation ----------
const NEED_AUTH=new Set(['rec','det','field','fields','cost','mandi','guide','book','conf','prof','bks']),NEED_CROP=new Set(['cost','mandi','guide']);
function go(s,back,root){if(s=='det')s='field';if(S.newF&&['fields','field','home'].includes(s)&&typeof abortNewF=='function')abortNewF();
if(s=='welcome'&&S.pendingProfile&&SB&&UID!='local'){S.f=S.f&&S.f.mobile!=null?S.f:{mobile:S.vphone||'',dist:S.city};s='form'}
if(!S.auth&&NEED_AUTH.has(s)){S.after=s;if(S.scr!='welcome')toast(T('t_signupFirst'));s='welcome'}
else if((s=='field'||s=='book'||NEED_CROP.has(s))&&S.auth&&!S.fid&&typeof needField=='function'){s=needField(s)}
else if(NEED_CROP.has(s)&&!S.crop){toast(T('t_cropFirst'));s=S.cur?'rec':'crop'}
if(s=='rec'&&!S.cur){toast(T('t_curFirst'));s='crop'}
if(s=='mandi'||s=='book')geo();if(s=='book'&&typeof onBook=='function')onBook();if(s=='mandi'&&S.miName){S.mi=Math.max(0,MD.findIndex(m=>m.n==S.miName));S.miName=null}
if(root)S.hist=Array.isArray(root)?root.filter(x=>x!=s):[];else if(!back&&S.scr!=s)S.hist.push(S.scr);
S.scr=s;S.ov=null;S.ddl=0;S.sopen=0;ovR();scrollTo(0,0);const L=s=='rec'&&!(back&&S.F);if(L)S.busy=1;S.anim=1;R();
sfx(back?'back':s=='done'?'ok':'go');if(s=='done')buzz([30,50,30,50,120]);if(s=='home'){stopSpeak();guideOnce('home')}else guide(s);if(L)loadRec();if(s=='crop')askGeo()}
const openG=s=>go(s,0,S.scr=='home'?['home']:null);
function afterAuth(){let t=S.after;if(t=='rec'&&S.cur&&typeof commitCrop=='function')commitCrop();if(!t)t=S.mode=='p'&&S.pp?'pdash':typeof fieldsHome=='function'?fieldsHome():S.crop?'field':S.cur?'rec':'crop';S.after=null;S.signP=0;go(t,0,t=='crop'||t=='fields'||t[0]=='p'?['home']:['home','fields'])}
function askGeo(){if(!S.loc||S.pos||askGeo.d||!navigator.geolocation)return;askGeo.d=1;navigator.geolocation.getCurrentPosition(p=>{S.pos=[p.coords.latitude,p.coords.longitude];if(S.scr=='crop')R()},()=>{S.loc=0;if(S.scr=='crop')R()},{timeout:15000,maximumAge:6e5})}
async function loadRec(){S.busy=1;S.err='';R();const st=['ld_1','ld_2','ld_3','ld_4'];let q=0;const iv=setInterval(()=>{const e=$('#stp');if(e)e.textContent=T(st[++q%4])},1500);try{S.F=await climate()}catch(e){S.F=null;S.err=e&&e.name=='AbortError'?T('e_slow'):e instanceof TypeError||!navigator.onLine?T('e_net'):String(e&&e.message||e)}clearInterval(iv);S.busy=0;S.anim=1;if(S.scr!='rec')return;R();if(S.F){sfx('pop');guide('rec')}else sfx('err')}

// ---------- actions ----------
const A={nop(){},
back(){if(S.ov){S.ov=null;S.ddl=0;sfx('back');return ovR()}if(S.sopen){S.sopen=0;$('#hq')?.blur();return renderRes()}if(S.scr=='form'&&S.f0){S.f=S.f0;S.f0=null}const p=S.hist.pop();if(p)go(p,1);else if(S.scr!='home')go('home',1,true)},
menu(){S.ov='menu';S.sopen=0;renderRes();sfx('open');ovR();guideOnce('menu')},close(){if(S.ov=='vamo'||S.ov=='menu')stopSpeak();S.ov=null;S.ddl=0;ovR()},suno(){guide('home',1)},
ddl(){S.ddl=!S.ddl;ovR()},
setlang(d){if(d.v==S.lang){S.ddl=0;return ovR()}S.lang=d.v;store.set('nx_lang',d.v);applyLang();buildIndex();R();ovR();toast(T('t_lang'),'ok');if(VOICE_ON&&S.scr!='home')guide(S.scr,1)},
sx(){SFX_ON=!SFX_ON;store.set('nx_sfx',SFX_ON?'on':'off');ovR();if(SFX_ON){sfx('toggle');buzz(15)}},
vg(){setVoice(!VOICE_ON);ovR();if(S.scr!='home')R()},mute(){setVoice(!VOICE_ON);R();toast(T(VOICE_ON?'t_vOn':'t_vOff'))},hear(){guide(S.scr,1)},
nxhome(){go('home',0,true)},green(){const t=S.auth&&S.crop?'det':'crop';go(t,0,['home'])},ghome(){go(S.auth&&S.crop?'det':'crop',0,['home'])},
vamo(){S.ov='vamo';sfx('open');ovR();guide('vamo')},
hmic(d,el){listen(x=>{S.hq=x;const i=$('#hq');if(i)i.value=x;S.sopen=1;S.sk=0;renderRes()},el)},hqclr(){S.hq='';const i=$('#hq');if(i){i.value='';i.focus()}S.sk=0;renderRes()},pick(d){runPick(d.v)},
msignup(){S.after=null;S.ov=null;ovR();go('welcome',0,S.scr=='home'?['home']:null)},
su(d){if(S.has&&!S.auth&&!SB){toast(T('t_hasAcc'));return A.login()}S.voice=!!d.v;S.f={dist:S.city};S.heard='';go('form');if(S.voice)setTimeout(()=>A.all(null,$('[data-a=all]')),350)},
async login(d,el){if(SB){S.ov=null;ovR();return go('welcome',0,S.scr=='home'?['home']:null)}await withBusy(el,async()=>{const p=await ld('profile');if(!p){toast(T('t_noAcc'),'err');if(S.scr!='welcome'){S.ov=null;ovR();go('welcome')}return}await boot(p);buildIndex();toast(T('t_welcomeBack',p.name||''),'ok');if(S.scr=='home'){S.ov=null;ovR();return}afterAuth()})},
google(d,el){if(!SB)return;el&&el.classList.add('busy');try{sessionStorage.setItem('nx_after',JSON.stringify({after:S.after,cur:S.cur,season:S.season,pos:S.pos,city:S.city,mode:S.mode,signP:S.signP,newF:S.newF}))}catch(e){}SB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}}).then(({error})=>{if(error){el&&el.classList.remove('busy');toast(T('o_fail'),'err')}})},
mic(d,el){const k=d.v;listen(x=>{if(k=='q'){S.q=x;$('#q').value=x;$('#grid').innerHTML=tiles();return}S.f[k]=k=='mobile'?dg(x):k=='land'?toNum(x):x.trim().replace(/[۔.]$/,'');const i=$(`[data-f=${k}]`);if(i)i.value=S.f[k];chk()},el)},
all(d,el){listen(x=>{S.heard=x;parse(x);R()},el)},
read(){const f=S.f;speak([0,2,3].map(j=>`${TX.f_name[j]}: ${f.name||''}. ${TX.f_village[j]}: ${f.village||''}. ${TX.f_land[j]}: ${f.land||''}. ${TX.f_mobile[j]}: ${dg(f.mobile).split('').join(' ')}. ${TX.f_ok_q[j]}`))},
async ok(d,el){if(!okf())return toast(T('f_fix'),'err');if(S.vphone)S.f.mobile=S.vphone;S.f.mobile=dg(S.f.mobile).replace(/^92/,'0');S.f.land=S.f.land?String(+latinDigits(S.f.land)):'';S.f.name=String(S.f.name||'').trim().slice(0,40);S.f.village=String(S.f.village||'').trim().slice(0,40);const first=!S.auth;await withBusy(el,async()=>{
if(first)return finishSignup();await sv('profile',S.f);if(S.f.dist!=null&&DIST[S.f.dist])S.city=+S.f.dist;S.f0=null;toast(T('t_saved'),'ok');A.back()})},
micph(d,el){listen(x=>{const i=$('#lph');if(i)i.value=dg(x)},el)},
async sendc(d,el){const ph=$('#lph')?.value||'';if(!VL.mobile(ph))return toast(T('o_badnum'),'err');S.otp={phone:dg(ph).replace(/^92/,'0'),mode:'login'};await withBusy(el,async()=>{try{await sendCode();toast(T('o_sent'),'ok');go('otp')}catch(e){toast(otpErr(e),'err')}})},
async verify(d,el){const code=latinDigits($('#otp')?.value||'').replace(/\D/g,'');if(code.length<4)return toast(T('o_bad'),'err');await withBusy(el,async()=>{try{const{data,error}=await SB.auth.verifyOtp({phone:e164(S.otp.phone),token:code,type:'sms'});if(error)throw error;S.verified=1;await signedIn(data.user||data.session.user)}catch(e){toast(otpErr(e),'err');const i=$('#otp');if(i){i.value='';i.focus()}}})},
async resend(d,el){await withBusy(el,async()=>{try{await sendCode();toast(T('o_sent'),'ok');otpTimer()}catch(e){toast(otpErr(e),'err')}})},
chg(){A.back()},
loc(){S.loc=!S.loc;sfx('toggle');if(S.loc&&navigator.geolocation){askGeo.d=0;askGeo()}else S.pos=null;R()},
season(d){S.season=d.v;R()},
cur(d,el){S.cur=d.v;sfx('sel');buzz(12);$('#grid').innerHTML=tiles();const n=$('#nx');if(n){n.disabled=false;n.classList.add('pulse')}},
next(){if(!S.cur)return toast(T('t_curFirst'),'err');S.ex=null;if(!S.auth){S.after='rec';return go('rec')}if(typeof commitCrop=='function')commitCrop();go('rec')},
recmore(){S.rmore=!S.rmore;R()},
prio(d){S.prio={water:2,income:2,soil:2};S.prio[d.v]=3;if(S.F)R()},ex(d){S.ex=S.ex==d.v?null:d.v;R()},sel(d){S.sel=d.v;sfx('sel');R()},retry(){loadRec()},
demo2(){S.F={demo:1,tA:2,rr:.8,wet:.3,wetA:-.1,t30:20,rain30:5,frost:0,heat:0,asof:'',lat:0,lon:0};R()},
pick2(d){if(!CR[d.v])return;S.crop=d.v;if(typeof saveField=='function')saveField();toast(T('t_cropSaved'),'ok');go('field',0,S.fields.length>1?['home','fields']:['home'])},
go(d){if(d.v=='book')S.ld=null;go(d.v)},
async use(d,el){await withBusy(el,()=>saveField());toast(T('t_cropSaved'),'ok')},
ac(d){const mx=5000;S.acSet=1;S.acres=Math.min(mx,Math.max(.5,S.acres+ +d.v*.5));R()},
async save(d,el){await withBusy(el,()=>saveField());toast(T('t_saved'),'ok')},
mi(d){S.mi=+d.v;sfx('sel');R()},truck(){const x=calc(),m=MD[S.mi];S.ld={kg:x.kg,m};S.tab='t';go('book')},
play(){speak(GL.grow(S.crop),'grow_'+S.crop)},
sayc(d){speak(GL.name(d.v),'name_'+d.v)},tab(d){S.tab=d.v;R()},ct(d){S.ov='contact';S.ovd=d.v;sfx('open');ovR()},
of(d){const p=PV.find(x=>x.id==S.ovd);S.off=Math.max(50,(S.off||p.r)+ +d.v);ovR()},
dt(d){S.bk.date=d.v;R()},tm(d){S.bk.time=d.v;R()},
async slip(d,el){await withBusy(el,async()=>{const b=S.slip,rows=slipRows(b),c=document.createElement('canvas'),H=150+rows.length*56;c.width=640;c.height=H;const x=c.getContext('2d'),rtl=isR(),fam=rtl?'"Noto Naskh Arabic",serif':'Nunito,sans-serif';try{await document.fonts.load('24px '+fam)}catch(e){}x.fillStyle='#fff';x.fillRect(0,0,640,H);x.fillStyle='#1f8f45';x.fillRect(0,0,640,80);x.fillStyle='#fff';x.font='bold 30px Nunito,sans-serif';x.fillText('GREEN · '+T('slip'),24,52);x.direction=rtl?'rtl':'ltr';x.textAlign=rtl?'right':'left';x.fillStyle='#12301f';x.font='24px '+fam;rows.forEach((r,i)=>x.fillText(r[0]+': '+r[1],rtl?616:24,135+i*56));x.fillStyle='#5d6f64';x.font='16px Nunito,sans-serif';x.textAlign='left';x.direction='ltr';x.fillText('NEXUS · GREEN',24,H-18);
const bl=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([bl],`GREEN-${b.id}.png`,{type:'image/png'});
try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'GREEN '+b.id});return toast(T('t_saved'),'ok')}}catch(e){if(e&&e.name=='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);toast(T('t_slip'),'ok')})},
prof(){openG('prof')},bks(){openG('bks')},edit(){S.f0={...S.f};S.voice=0;go('form')},
askdel(){S.ov='confirm';S.ovd='del';sfx('open');ovR()},askout(){S.ov='confirm';S.ovd='out';sfx('open');ovR()},
async del(d,el){await withBusy(el,async()=>{if(SB&&UID!='local'){try{const{error}=await SB.functions.invoke('delete-account',{method:'POST'});if(error)throw error}catch(e){return toast(T('t_delfail'),'err')}}wipeUser();store.keys('g_').forEach(store.del);S.has=0;await logout(1);toast(T('t_deleted'),'ok')})},
out(){logout();toast(T('t_out'),'ok')}};
const wipeUser=()=>{['g_profile','g_fields','g_fid','g_pp','g_rq','g_nf','g_pin','g_mode','g_auth'].forEach(store.del);store.keys('g_b_').forEach(store.del);S.has=0};
async function logout(q){logout.busy=1;store.set('g_auth','0');if(typeof onLogout=='function')onLogout();if(SB){try{await SB.auth.signOut()}catch(e){}}if(SB||KP)wipeUser();UID='local';S.verified=0;Object.assign(S,{f:{},cur:null,crop:null,bks:[],hist:[],F:null,auth:0,sel:null,ov:null,off:0,ld:null,after:null,costs:{},fields:[],fid:null,pin:null,vphone:'',pendingProfile:0,newF:0});buildIndex();logout.busy=0;go('home',0,true)}
function applyLang(){const h=document.documentElement;h.lang={en:'en',ru:'ur-Latn',ur:'ur',pa:'pnb'}[S.lang];h.dir=isR()?'rtl':'ltr'}

// ---------- events ----------
const RIP='.rp';
document.addEventListener('pointerdown',e=>{const el=e.target.closest(RIP);if(!el||el.disabled)return;const r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;el.appendChild(s);setTimeout(()=>s.remove(),600)},{passive:true});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const a=el.dataset.a;if(!A[a])return;if(!['nop','hear','cur','sel','mi','menu','vamo','ct','sx','askdel','askout','hmic','mic','all','back','close'].includes(a)){sfx('tap');buzz(8)}else if(a=='close'||a=='back')buzz(6);A[a](el.dataset,el)});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.f){S.f[el.dataset.f]=el.value;chk()}else if(el.dataset.c){S.costs[S.crop][el.dataset.c]=Math.max(0,+el.value||0);upd()}else if(el.dataset.q!==undefined){S.q=el.value;$('#grid').innerHTML=tiles()}else if(el.dataset.city!==undefined){S.city=+el.value;S.pos=null;S.F=null}else if(el.id=='otp'){el.value=latinDigits(el.value).replace(/\D/g,'');if(el.value.length>=6)A.verify(null,$('[data-a=verify]'))}else if(el.id=='hq'){S.hq=el.value;S.sopen=1;S.sk=0;renderRes()}});
document.addEventListener('focusin',e=>{if(e.target.id=='hq'&&!S.sopen){S.sopen=1;S.sk=0;renderRes()}});
document.addEventListener('keydown',e=>{if(e.target.id=='hq'&&S.res){if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();S.sk=Math.max(0,Math.min(S.res.length-1,(S.sk||0)+(e.key=='ArrowDown'?1:-1)));renderRes()}else if(e.key=='Enter'){e.preventDefault();const it=S.res[S.sk||0];if(it){sfx('go');runPick(it.id)}else sfx('err')}else if(e.key=='Escape'){S.sopen=0;e.target.blur();renderRes()}}else if(e.key=='Escape'&&S.ov)A.close()});
document.addEventListener('pointerdown',e=>{if(S.sopen&&S.scr=='home'&&!e.target.closest('.srch')){S.sopen=0;renderRes()}});
try{history.replaceState({n:1},'');history.pushState({n:2},'');addEventListener('popstate',()=>{if(S.ov||S.sopen||S.hist.length||S.scr!='home'){A.back();history.pushState({n:2},'');return}if(Date.now()-(S.bk2||0)<2000)return history.back();S.bk2=Date.now();toast(T('t_exit'));history.pushState({n:2},'')})}catch(e){}

// ---------- start: splash, restore login, then home ----------
(async()=>{applyLang();buildIndex();const sp=$('#splash'),first=!store.get('nx_seen');if(sp){if(first){sp.insertAdjacentHTML('afterbegin',netSVG(7,'anim'));sp.querySelector('.sp-sub').textContent=T('tagline')}else sp.classList.add('quick')}
const t0=Date.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
await wait(0);// trip.js and more.js are loaded now
const lp=store.json('g_profile');if(lp&&store.get('g_auth')=='1'){S.f=lp;S.auth=1;S.has=1;if(lp.dist!=null&&DIST[lp.dist])S.city=+lp.dist;S.pp=store.json('g_pp');loadFieldsLocal();lbk()}else if(lp)S.has=1;
buildIndex();await wait(Math.max(0,(first?(reduce?600:2600):300)-(Date.now()-t0)));store.set('nx_seen','1');
S.scr='home';R();if(sp){sp.classList.add('out');setTimeout(()=>sp.remove(),600)}
if(!store.get('nx_langset')&&typeof openLang=='function')openLang();else guideOnce('home');
try{await sbInit()}catch(e){toast(T('t_dbOff'))}await loadRef();
if(SB){const u=await sbUser();let back=null;try{back=sessionStorage.getItem('nx_after');sessionStorage.removeItem('nx_after')}catch(e){}
 if(u&&back){try{const b=JSON.parse(back);Object.assign(S,{after:b.after||null,cur:b.cur||S.cur,season:b.season||S.season,pos:b.pos||S.pos,city:b.city??S.city,signP:b.signP||0,newF:b.newF||0});if(b.mode)S.mode=b.mode}catch(e){}await signedIn(u)}
 else if(u){const p=await ld('profile');if(p){S.has=1;await boot(p);buildIndex();if(S.scr!='home')R()}else{S.pendingProfile=1;if(S.auth){wipeUser();Object.assign(S,{auth:0,f:{},fields:[],fid:null});buildIndex();R()}}}
 else if(S.auth){wipeUser();Object.assign(S,{auth:0,f:{},fields:[],fid:null});buildIndex();R()}}
if(typeof afterStart=='function')afterStart()})();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
