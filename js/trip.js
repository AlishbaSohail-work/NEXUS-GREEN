'use strict';
/* GREEN marketplace: roles (Kisan / Machine / Truck / Mazdoor), requests, counter-offers, live tracking and the provider screens.
   With Supabase (config.js) requests and live location go between phones. Without it everything runs on this phone
   as a demo: sample providers answer the farmer, and sample farmers send requests to the provider. */

// ---------- pictures (drawn, so they stay sharp and light; swap for photos any time) ----------
const WH=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#263238"/><circle cx="${x}" cy="${y}" r="${(r*.56).toFixed(1)}" fill="#b0bec5"/><circle cx="${x}" cy="${y}" r="${(r*.2).toFixed(1)}" fill="#37474f"/>`;
const ART={
tractor:`<rect x="86" y="48" width="56" height="22" rx="6" fill="#e53935"/><rect x="128" y="30" width="5" height="20" rx="2" fill="#455a64"/><rect x="56" y="22" width="36" height="40" rx="4" fill="#c62828"/><rect x="61" y="27" width="26" height="20" rx="3" fill="#bbdefb"/><rect x="52" y="18" width="44" height="6" rx="3" fill="#8e1b1b"/><path d="M92 70h50" stroke="#8e1b1b" stroke-width="4"/>${WH(68,68,24)}${WH(132,78,13)}`,
harvester:`<rect x="34" y="30" width="84" height="40" rx="7" fill="#2e7d32"/><rect x="88" y="12" width="32" height="26" rx="4" fill="#1b5e20"/><rect x="92" y="16" width="24" height="15" rx="2" fill="#bbdefb"/><path d="M40 34L14 16" stroke="#1b5e20" stroke-width="7" stroke-linecap="round"/><rect x="116" y="58" width="40" height="16" rx="3" fill="#fbc02d"/><path d="M118 62h36M118 68h36" stroke="#f57f17" stroke-width="2"/><circle cx="136" cy="56" r="9" fill="none" stroke="#f9a825" stroke-width="3"/>${WH(58,74,17)}${WH(102,78,12)}`,
thresher:`<rect x="36" y="36" width="76" height="34" rx="5" fill="#ef6c00"/><path d="M48 36l12-20h28l10 20z" fill="#fb8c00"/><path d="M112 46q28-4 36-30" stroke="#6d4c41" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="14" y="56" width="24" height="6" rx="2" fill="#5d4037"/><path d="M52 50h44M52 58h44" stroke="#bf360c" stroke-width="3"/><circle cx="146" cy="12" r="3" fill="#e6c36a"/><circle cx="138" cy="6" r="2" fill="#e6c36a"/>${WH(58,76,13)}${WH(94,76,13)}`,
shahzore:`<rect x="26" y="46" width="78" height="24" rx="3" fill="#1e88e5"/><path d="M26 46h78" stroke="#0d47a1" stroke-width="4"/><path d="M104 32h20q12 0 14 14v24h-34z" fill="#f5f7f8" stroke="#90a4ae" stroke-width="2"/><rect x="109" y="37" width="20" height="13" rx="2" fill="#90caf9"/><rect x="104" y="58" width="34" height="4" fill="#1565c0"/>${WH(48,76,12)}${WH(122,76,12)}`,
mazda:`<rect x="14" y="20" width="96" height="50" rx="3" fill="#8d6e63"/><path d="M14 32h96M14 44h96M14 56h96" stroke="#6d4c41" stroke-width="3"/><path d="M110 24h22q12 0 14 16v30h-36z" fill="#fafafa" stroke="#9e9e9e" stroke-width="2"/><rect x="115" y="29" width="22" height="15" rx="2" fill="#90caf9"/>${WH(34,78,12)}${WH(62,78,12)}${WH(130,78,12)}`,
truck:`<rect x="12" y="22" width="96" height="50" rx="4" fill="#1e88e5"/><path d="M12 22l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8" fill="none" stroke="#fdd835" stroke-width="3"/><circle cx="36" cy="50" r="8" fill="#e53935"/><circle cx="60" cy="50" r="8" fill="#43a047"/><circle cx="84" cy="50" r="8" fill="#fb8c00"/><circle cx="36" cy="50" r="3" fill="#fff"/><circle cx="60" cy="50" r="3" fill="#fff"/><circle cx="84" cy="50" r="3" fill="#fff"/><path d="M108 32h24q11 0 13 14v26h-37z" fill="#fdd835"/><path d="M106 33q21-24 42 0z" fill="#e53935"/><circle cx="118" cy="24" r="2.5" fill="#fff"/><circle cx="127" cy="20" r="2.5" fill="#fff"/><circle cx="136" cy="24" r="2.5" fill="#fff"/><rect x="113" y="38" width="22" height="13" rx="2" fill="#90caf9"/>${WH(32,80,11)}${WH(58,80,11)}${WH(128,80,11)}`,
trolley:`<rect x="26" y="34" width="98" height="32" rx="3" fill="#43a047"/><path d="M26 44h98M26 54h98" stroke="#2e7d32" stroke-width="3"/><path d="M124 58l28 6" stroke="#37474f" stroke-width="6" stroke-linecap="round"/><path d="M36 34v-8M114 34v-8" stroke="#2e7d32" stroke-width="4"/>${WH(64,74,14)}${WH(92,74,14)}`};
const art=id=>`<svg viewBox="0 0 160 100" class=art aria-hidden=true><ellipse cx="80" cy="93" rx="70" ry="5" fill="#0002"/>${ART[id]||''}</svg>`;

// ---------- services ----------
const SVC={m:['tractor','harvester','thresher'],t:['shahzore','mazda','truck','trolley'],w:['katai','bijai','spray','loading','chunai','godi']};
const SDEF={tractor:['hour',1500],harvester:['acre',4500],thresher:['hour',2500],shahzore:['trip',3000],mazda:['trip',6000],truck:['trip',12000],trolley:['trip',2500],katai:['day',1500],bijai:['day',1200],spray:['day',1300],loading:['day',1200],chunai:['day',1000],godi:['day',1000]};
const WEM={katai:'🌾',bijai:'🌱',spray:'💦',loading:'📦',chunai:'☁️',godi:'⛏️'};
const UNITS=['hour','acre','trip','day'],SPD={m:20,t:35,w:15},NEAR={m:15,t:15,w:10},DSL={m:.3,t:.2,w:0},ACC=30,WAIT=30*60e3,FENCE=.15;
const VEM={m:'🚜',t:'🚚',w:'👷'};
const svPic=id=>`<div class=em>${WEM[id]||art(id)}</div>`;
const TYPE_IMG={m:`<img src="${IMG}tractor.jpg" alt="">`,t:`<div class="em tart">${art('truck')}</div>`,w:`<img src="${IMG}w1.jpg" alt="">`};
const fq=n=>String(+(+n).toFixed(1));
const qtx=(u,q)=>T('q_'+(UNITS.includes(u)?u:'trip'),fq(q));
const vpic=(p,c='')=>safeImg(p.vimg)?`<img class="${c}" src="${esc(safeImg(p.vimg))}" alt="">`:p.img?`<img class="${c}" src="${IMG}${p.img}.jpg" alt="" loading=lazy>`:`<div class="em ${c}">${WEM[p.svc]||art(p.svc)}</div>`;
const avat=(p,c='')=>safeImg(p.pimg)?`<img class="av ${c}" src="${esc(safeImg(p.pimg))}" alt="">`:`<div class="av ${c}">${esc((nm(p)||'?')[0].toUpperCase())}</div>`;
const vfb=p=>p.ver?` <span class=vf>✔ ${T('verified')}</span>`:'';
const stars=p=>p.jobs?`⭐ ${(+p.rt||0).toFixed(1)} (${p.jobs})`:`🆕 ${T('new_pv')}`;
const vname=r=>r.p.t=='w'?T('sv_w'):T('sv_'+r.p.svc);
const plate=v=>v?`<span class=plate dir=ltr>${esc(v)}</span>`:'';
const fnm=f=>isR()&&f.u?f.u:f.n;
const clock=ms=>new Date(ms).toLocaleTimeString(isR()?'ur-PK':'en-GB',{hour:'numeric',minute:'2-digit',numberingSystem:'latn'});
const hms=s=>{s=Math.max(0,Math.floor(s));return[s/3600|0,(s/60|0)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
const today=()=>iso(new Date());
const dayTx=d=>d==today()?T('today'):d==ds(1)?T('tmrw'):fd(d);
const gmaps=(to,via)=>`https://www.google.com/maps/dir/?api=1&destination=${to[0].toFixed(5)},${to[1].toFixed(5)}&travelmode=driving${via&&via.length?'&waypoints='+via.map(p=>p[0].toFixed(5)+','+p[1].toFixed(5)).join('%7C'):''}`;
const offset=(c,km,deg)=>{const r=deg*Math.PI/180;return[c[0]+km*Math.cos(r)/111,c[1]+km*Math.sin(r)/(111*Math.cos(c[0]*Math.PI/180))]};
const lerp=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
const brg=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)*47%360;
const bearing=(a,b)=>{const r=Math.PI/180,y=Math.sin((b[1]-a[1])*r)*Math.cos(b[0]*r),x=Math.cos(a[0]*r)*Math.sin(b[0]*r)-Math.sin(a[0]*r)*Math.cos(b[0]*r)*Math.cos((b[1]-a[1])*r);return(Math.atan2(y,x)/r+360)%360};
const fmt=(s,a)=>s.replace(/\{(\d)\}/g,(_,i)=>a[i]);

// ---------- requests: Supabase table "requests" + demo copies on this phone ----------
const PEND=new Set(['sent','counter']),FIN=new Set(['cancelled','declined','expired','rejected']),LIVE=['accepted','onway','arrived','working','done','paid'],JOB=['accepted','onway','arrived','working'];
let RQ=[];
const isLoc=r=>!SB||r.sim||r.simf;
const lget=()=>store.json('g_rq')||[];
const lsave=()=>store.set('g_rq',JSON.stringify(RQ.filter(isLoc).slice(-60)));
const byId=id=>RQ.find(r=>r.id==id);
const myF=()=>RQ.filter(r=>r.fid==UID);
const myP=()=>RQ.filter(r=>r.pid==UID);
const grpReqs=g=>myF().filter(r=>r.grp==g);
const mainReq=g=>grpReqs(g).find(r=>LIVE.includes(r.status)&&!r.fdone);
const grpOpen=g=>{const G=grpReqs(g);return G.length&&(mainReq(g)||G.some(r=>PEND.has(r.status)))};
const openGrps=()=>[...new Set(myF().filter(r=>!r.fdone&&!FIN.has(r.status)).map(r=>r.grp))].filter(grpOpen);
const addGrp=()=>S.addGrp&&!mainReq(S.addGrp)&&grpReqs(S.addGrp).length?S.addGrp:null;
// Everything that comes from the database or another phone is checked before it is shown: known values only, plain text, sane numbers.
const TIMES=['now','07','09','14'],num=(v,d=0)=>{v=+v;return isFinite(v)?v:d},str=(v,n=60)=>typeof v=='string'?v.slice(0,n):'';
function clean(r){r.unit=UNITS.includes(r.unit)?r.unit:'trip';r.crop=CR[r.crop]?r.crop:'';r.time=TIMES.includes(r.time)?r.time:'now';r.date=/^\d{4}-\d\d-\d\d$/.test(r.date||'')?r.date:today();
const P=r.p||{};r.p={...P,t:['m','t','w'].includes(P.t)?P.t:'m',svc:SDEF[P.svc]?P.svc:'tractor',unit:r.unit,n:str(P.n,40),u:str(P.u,40),vno:str(P.vno,14),vimg:safeImg(P.vimg),pimg:'',ver:P.ver?1:0,rt:num(P.rt),jobs:num(P.jobs),team:num(P.team),ph:str(P.ph,16)};
const F=r.f||{};r.f={n:str(F.n,40)||'—',u:str(F.u,40),village:str(F.village,40),villageU:str(F.villageU,40),ph:str(F.ph,16)};
['qty','rate','prate','counter','fqty','final','km'].forEach(k=>{if(r[k]!=null)r[k]=num(r[k])});r.route=str(r.route,80);return r}
const row2r=x=>{const d=x.data||{};return clean({id:x.id,fid:x.farmer_id,pid:x.provider_id,fld:x.field_id,grp:x.grp,status:x.status,ts:Date.parse(x.created_at),at:Object.fromEntries(Object.entries(x.at||{}).map(([k,v])=>[k,Date.parse(v)||+v])),p:{...(d.p||{}),id:x.provider_id},f:d.f||{},crop:d.crop,route:d.route,date:x.date,time:x.time,qty:x.qty,unit:x.unit,rate:x.rate,prate:x.list_rate??x.rate,counter:x.counter??undefined,fqty:x.final_qty??undefined,final:x.final_amount??undefined,km:x.km,fpaid:x.farmer_paid?1:0,ppaid:x.provider_paid?1:0,fdone:x.farmer_hidden?1:0,fr:x.farmer_rating||0,pfr:x.provider_rating||0})};
const keepLoc=(n,o)=>{if(o.pin&&!n.pin)n.pin=o.pin;if(o.p&&o.p.ph&&!n.p.ph)n.p.ph=o.p.ph;if(o.f&&o.f.ph&&!n.f.ph)n.f.ph=o.f.ph;if(o.loc&&!n.loc)n.loc=o.loc;if(o.fsk)n.fsk=o.fsk;return n};
// a new request goes through one database function, which checks it and fills in names, distance and the price list itself
async function rqNew(r){r.at=r.at||{sent:r.ts};if(isLoc(r)){r.id='L'+r.ts.toString(36)+Math.random().toString(36).slice(2,6);RQ.unshift(r);lsave();return r}
try{const{data,error}=await SB.rpc('send_request',{p_provider:r.pid,p_service:r.p.svc,p_field:r.fld||null,p_grp:r.grp,p_qty:r.qty,p_rate:r.rate,p_date:r.date,p_time:r.time,p_lat:r.pin[0],p_lon:r.pin[1],p_crop:r.crop||'',p_route:r.route||''});if(error)throw error;const n=keepLoc(row2r(Array.isArray(data)?data[0]:data),r);n.p={...r.p,...n.p,ph:n.p.ph||''};RQ.unshift(n);return n}catch(e){toast(T(/limit|too many/i.test(e&&e.message||'')?'t_reqlimit':'t_reqfail'),'err');return null}}
// own action: save, then redraw. Remote changes come through onChange instead. Online, only these columns can change; the database checks every step.
const UCOL={status:'status',counter:'counter',fqty:'final_qty',fpaid:'farmer_paid',ppaid:'provider_paid',fdone:'farmer_hidden'};
async function rqUpd(r,p){const now=Date.now(),st=p.status&&p.status!=r.status?p.status:null;
if(isLoc(r)){Object.assign(r,p);if(st)(r.at=r.at||{})[st]=now;lsave();refresh();return true}
const patch={};Object.keys(p).forEach(k=>{if(UCOL[k])patch[UCOL[k]]=['fpaid','ppaid','fdone'].includes(k)?!!p[k]:p[k]});
if(!Object.keys(patch).length){Object.assign(r,p);refresh();return true}
try{let q=SB.from('requests').update(patch).eq('id',r.id);if(st)q=q.eq('status',r.status);const{data,error}=await q.select().maybeSingle();if(error)throw error;
if(!data){await rqLoad();toast(T('t_changed'),'err');return false}const loc={fr:p.fr||r.fr,pfr:p.pfr||r.pfr};Object.assign(r,keepLoc(row2r(data),r));if(loc.fr)r.fr=loc.fr;if(loc.pfr)r.pfr=loc.pfr;refresh();return true}
catch(e){toast(T('t_dbOff'),'err');rqLoad();return false}}
// remote change: local demo (simSet) or Supabase (rqLoad)
function simSet(r,st,p={}){const old=r.status;Object.assign(r,p);r.status=st;(r.at=r.at||{})[st]=Date.now();lsave();onChange(r,old)}
async function rqLoad(){let a=RQ.filter(isLoc);
if(SB&&UID!='local'){try{const{data,error}=await SB.from('requests').select('*').or(`farmer_id.eq.${UID},provider_id.eq.${UID}`).order('created_at',{ascending:false}).limit(60);if(error)throw error;const old0=Object.fromEntries(RQ.map(r=>[r.id,r])),rows=(data||[]).map(x=>{const n=row2r(x),o=old0[n.id];return o?keepLoc(n,o):n});
try{const{data:C}=await SB.rpc('my_contacts');(C||[]).forEach(c=>{const r=rows.find(x=>x.id==c.request_id);if(!r)return;const ph=str(c.phone,16);if(r.fid==UID){if(ph)r.p.ph=ph}else if(ph)r.f.ph=ph;if(c.lat!=null&&c.lon!=null)r.pin=[num(c.lat),num(c.lon)]})}catch(e){}
const ids=rows.filter(r=>r.status=='onway'||r.status=='arrived').map(r=>r.id);if(ids.length){const{data:L}=await SB.from('locations').select('*').in('request_id',ids);(L||[]).forEach(l=>{const r=rows.find(x=>x.id==l.request_id);if(r)r.loc={lat:num(l.lat),lon:num(l.lon),at:Date.parse(l.at)}})}
const quiet=!rqLoad.done;rqLoad.done=1;const old=Object.fromEntries(RQ.map(r=>[r.id,r]));rows.forEach(r=>{const o=old[r.id];if(o){['fdone'].forEach(k=>{if(o[k])r[k]=o[k]})}});
RQ=[...a,...rows];rows.forEach(r=>{const o=old[r.id];if(!quiet&&(!o||o.status!=r.status))onChange(r,o&&o.status)});if(quiet||rows.some(r=>!old[r.id]||old[r.id].status!=r.status))refresh();else live()}catch(e){}}}
function rtSub(){if(!SB||rtSub.c||UID=='local')return;try{rtSub.c=SB.channel('green-'+UID).on('postgres_changes',{event:'*',schema:'public',table:'requests'},()=>rqLoad()).on('postgres_changes',{event:'*',schema:'public',table:'locations'},()=>rqLoad()).subscribe()}catch(e){}}

// ---------- providers list: Supabase "pv_profiles", else the samples in app.js ----------
const SAMPLE=PV.slice();
function placeSamples(c){c=c||S.pin||here();PV.forEach(p=>{if(p.sim){const q=offset(c,p.km0/1.3,brg(p.id));p.lat=q[0];p.lon=q[1]}})}
// Online: only real providers near the field, found by the database (it returns a distance, never their exact location). Offline/demo: the samples.
if(typeof ONLINE=='function'&&ONLINE())PV.length=0;
async function loadPV(){if(!SB)return;const c=S.pin||here();try{const{data,error}=await SB.rpc('nearby_providers',{p_lat:c[0],p_lon:c[1]});if(error)throw error;
const real=(data||[]).filter(x=>x.id!=UID).flatMap(x=>Object.entries(x.svc||{}).filter(([sv,v])=>SDEF[sv]&&v&&UNITS.includes(v.u)&&num(v.r)>0).map(([sv,v])=>({id:x.id+'|'+sv,uid:x.id,t:['m','t','w'].includes(x.type)?x.type:'m',n:str(x.name,40),u:str(x.name_ur,40),svc:sv,unit:v.u,r:num(v.r),vno:str(x.vno,14),vimg:safeImg(x.vimg),pimg:'',team:num(x.team),rt:num(x.rating),jobs:num(x.rated_n),ver:x.verified?1:0,ph:'',km:Math.max(1,Math.round(num(x.km,1)))})));
PV.splice(0,PV.length,...real);S.pvLoaded=1;if(S.scr=='book'||S.scr=='trip')R()}catch(e){S.pvLoaded=1}}
function onBook(){placeSamples();loadPV()}
const pubPv=p=>({id:p.uid||p.id,t:p.t,n:p.n,u:p.u,img:p.img||'',vimg:p.vimg||'',pimg:p.pimg||'',svc:p.svc,unit:p.unit,vno:p.vno||'',rt:p.rt||0,jobs:p.jobs||0,ver:p.ver||0,ph:p.ph||'',team:p.team||0});

// ---------- notifications: sound, vibration, voice, and a phone notification when the app is in the background ----------
function askNotif(){try{if('Notification'in window&&Notification.permission=='default')Notification.requestPermission().then(p=>{if(p=='granted'&&typeof pushSub=='function')pushSub();if(S.scr=='field')R()}).catch(()=>{})}catch(e){}}
function notify(k,a=[],big){const txt=T(k,...a);toast(txt,big?'ok':'info');sfx(big?'ok':'pop');buzz(big?[120,60,120,60,200]:[60,40,60]);
if(VOICE_ON)speak([0,2,3].map(j=>fmt(TX[k][j],a)));
try{if(document.hidden&&'Notification'in window&&Notification.permission=='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(g=>g.showNotification('GREEN',{body:txt,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:k,renotify:true,vibrate:[120,60,120]}))}catch(e){}}
const NF=new Set(store.json('g_nf')||[]);
const nfOnce=(id,k)=>{const x=id+k;if(NF.has(x))return false;NF.add(x);store.set('g_nf',JSON.stringify([...NF].slice(-200)));return true};
function onChange(r,old){const P=r.p||{},F=r.f||{};
if(r.fid==UID){const n=nm(P);
if(r.status=='accepted'){notify('n_acc',[n],1);autoCancel(r)}
else if(r.status=='counter')notify('n_counter',[n,rs(r.counter)],1);
else if(r.status=='declined')notify('n_dec',[n]);
else if(r.status=='onway'){notify(P.t=='w'?'n_way_w':'n_way',[vname(r)],1);if(S.scr!='trip'&&S.mode!='p'&&!['form','otp','welcome','login'].includes(S.scr)){S.grp=r.grp;go('trip')}}
else if(r.status=='arrived'&&nfOnce(r.id,'arr'))notify(P.t=='w'?'n_arr_w':'n_arr',[vname(r),P.vno||''],1);
else if(r.status=='working')notify('n_work',[]);
else if(r.status=='done')notify('n_done',[rs(r.final||r.rate*r.qty)],1)}
if(r.pid==UID){const n=fnm(F);
if(r.status=='sent'&&!old)notify('n_new',[n,fq(pkm(r))],1);
else if(r.status=='cancelled'&&old)notify('n_fcan',[n]);
else if(r.status=='accepted'&&old=='counter')notify('n_facc',[n],1);
else if(r.status=='rejected')notify('n_frej',[n])}
refresh()}
function autoCancel(r){grpReqs(r.grp).filter(x=>x.id!=r.id&&PEND.has(x.status)).forEach(x=>rqUpd(x,{status:'cancelled'}))}

// ---------- ETA, live location, demo simulation ----------
function etaOf(r){if(!r.loc||!r.pin)return null;const km=hav([r.loc.lat,r.loc.lon],r.pin)*1.3;return{km,min:km/SPD[r.p.t]*60}}
const pbase=()=>S.ppos||(S.pp&&S.pp.area?[S.pp.area.lat,S.pp.area.lon]:here());
const pkm=r=>r.pin?hav(pbase(),r.pin)*1.3:(r.km||0);
const workH=r=>{const t=(r.at||{}).working;if(!t)return 0;const h=(Date.now()-t)/3.6e6;return r.sim?Math.min(r.unit=='hour'?r.qty:r.unit=='day'?r.qty*8:1,(Date.now()-t)/30000*(r.unit=='hour'?r.qty:r.unit=='day'?r.qty*8:1)):h};
const costNow=r=>r.unit=='hour'?workH(r)*r.rate:r.unit=='day'?Math.max(1,Math.ceil(workH(r)/8))*r.rate:r.qty*r.rate;
function simStep(){const now=Date.now();let mv=0;
RQ.forEach(r=>{const a=r.at||(r.at={});
if(r.sim&&r.fid==UID){
 if(r.status=='sent'&&now-a.sent>5000){if(r.p.id=='riaz'||r.p.id=='bilal')simSet(r,'counter',{counter:Math.round(r.rate*1.1/50)*50});else simSet(r,'accepted')}
 else if(r.status=='accepted'&&now-a.accepted>6000){const d=Math.max(r.km||5,2)/1.3;simSet(r,'onway',{sim:{s:offset(r.pin,d,brg(r.p.id)),t0:now}})}
 else if(r.status=='onway'&&r.sim.s){const s=r.sim.s,dist=hav(s,r.pin),f=Math.min(1,(now-r.sim.t0)/1000*ACC*SPD[r.p.t]/3600/1.3/dist),pos=lerp(s,r.pin,f);
  if(navigator.onLine){r.loc={lat:pos[0],lon:pos[1],at:now};mv=1}if((1-f)*dist*1.3<=FENCE)simSet(r,'arrived',{loc:{lat:r.pin[0],lon:r.pin[1],at:now}})}
 else if(r.status=='arrived'&&now-a.arrived>6000)simSet(r,'working');
 else if(r.status=='working'&&now-a.working>30000)simSet(r,'done',{final:r.qty*r.rate,fqty:r.qty})}
if(r.simf&&r.pid==UID){
 if(r.status=='counter'&&now-a.counter>5000)simSet(r,'accepted',{rate:r.counter});
 else if(r.status=='onway'&&S.trk==r.id&&r.ds){const dist=hav(r.ds.s,r.pin),f=Math.min(1,(now-r.ds.t0)/1000*ACC*SPD[r.p.t]/3600/1.3/dist);S.ppos=lerp(r.ds.s,r.pin,f);S.phead=bearing(r.ds.s,r.pin);if((1-f)*dist*1.3<=FENCE)arrive(r)}}});
if(mv){simStep.n=(simStep.n||0)+1;if(simStep.n%5==0)lsave()}}
function etaAlerts(){myF().forEach(r=>{if(r.status!='onway')return;const e=etaOf(r);if(e&&e.min<=NEAR[r.p.t]&&nfOnce(r.id,'near'))notify(r.p.t=='w'?'n_near_w':'n_near',[vname(r),Math.max(1,Math.round(e.min))],1)})}
function expire(){const now=Date.now();myF().forEach(r=>{if(PEND.has(r.status)&&now-r.ts>WAIT&&!r.xp){r.xp=1;rqUpd(r,{status:'expired'}).then(ok=>{if(ok&&!grpReqs(r.grp).some(x=>PEND.has(x.status)))notify('n_exp',[])})}})}

// provider GPS while driving (screen kept on with Wake Lock; the Android app will keep it going in the background)
let WL=null;
async function wake(on){try{if(on&&'wakeLock'in navigator&&!WL&&!document.hidden){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}else if(!on&&WL){await WL.release();WL=null}}catch(e){}}
function startTrack(r){S.trk=r.id;wake(1);if(r.simf){r.ds={s:pbase(),t0:Date.now()};lsave();return}
if(!navigator.geolocation){S.gpsErr=1;return}if(S.gw!=null)navigator.geolocation.clearWatch(S.gw);
S.gw=navigator.geolocation.watchPosition(onPos,()=>{S.gpsErr=1;live()},{enableHighAccuracy:true,maximumAge:5000,timeout:20000})}
function stopTrack(){if(S.gw!=null&&navigator.geolocation)navigator.geolocation.clearWatch(S.gw);S.gw=null;S.trk=null;wake(0)}
function onPos(p){const c=[p.coords.latitude,p.coords.longitude];S.ppos=c;if(p.coords.heading!=null&&!isNaN(p.coords.heading))S.phead=p.coords.heading;S.gpsErr=0;const r=byId(S.trk);if(!r||r.status!='onway')return;
const L=S.lastPush,now=Date.now();if(!L||now-L.t>20000||hav(L.c,c)>.1){S.lastPush={t:now,c};pushLoc(r,c)}if(r.pin&&hav(c,r.pin)<=FENCE)arrive(r)}
async function pushLoc(r,c){S.lq={request_id:r.id,lat:c[0],lon:c[1],at:new Date().toISOString()};if(!SB||isLoc(r)||!navigator.onLine)return;try{const{error}=await SB.from('locations').upsert(S.lq);if(!error)S.lq=null}catch(e){}}
async function arrive(r){if(r.status!='onway'||arrive.b)return;arrive.b=1;const ok=await rqUpd(r,{status:'arrived'});arrive.b=0;if(!ok)return;stopTrack();sfx('ok');buzz([200,80,200]);
if(VOICE_ON)speak([0,2,3].map(j=>TX.v_arrived[j]))}
function resumeTrack(){const r=myP().find(x=>x.status=='onway');if(r&&S.trk!=r.id)startTrack(r)}

// ---------- the ticker: demo moves, alerts, timers ----------
let TK=0;
function tick(){TK++;simStep();etaAlerts();expire();if(SB&&UID!='local'){if(!S.sbOn){S.sbOn=1;onBoot();rtSub()}if(TK%60==0)rqLoad()}
if(TK%30==0&&S.pp&&S.pp.avail&&S.pp.avDay!=today()){S.pp.avail=0;savePP(1);if(S.scr=='pdash')R()}live()}
// small parts that change every second are redrawn in place (no flicker, the map stays)
const LV={
cd:e=>{const r=byId(e.dataset.id);if(!r)return'';const left=WAIT-(Date.now()-r.ts);return`<span>${T('w_left',hms(left/1000).slice(3))}</span><i style="width:${Math.max(0,left/WAIT*100).toFixed(1)}%"></i>`},
eta:e=>{const r=byId(e.dataset.id);if(!r)return'';const x=etaOf(r);if(!x)return T('eta_wait');const m=Math.round(x.min);return r.p.t=='w'?(m<1?T('eta_now_w'):T('eta_w',m)):(m<1?T('eta_now',vname(r)):T('eta_l',vname(r),m,x.km.toFixed(1)))},
upd:e=>{const r=byId(e.dataset.id);if(!r||!r.loc)return'';const s=Math.max(0,Math.round((Date.now()-r.loc.at)/1000));return s<60?T('upd_s',s):T('upd_m',Math.round(s/60))},
off:e=>{const r=byId(e.dataset.id);if(!r||!r.loc)return'';const st=!navigator.onLine,old=Date.now()-r.loc.at>90e3;if(!st&&!old)return'';const x=etaOf(r);return`<div class=offb>📡 ${T(st?'off_net':'off_gps')} ${T('off_last',clock(r.loc.at))}${x?' '+T('off_eta',clock(r.loc.at+x.min*6e4)):''}</div>`},
wt:e=>{const r=byId(e.dataset.id);return r?hms(workH(r)*3600):''},
wc:e=>{const r=byId(e.dataset.id);return r?rs(costNow(r)):''},
deta:e=>{const r=byId(e.dataset.id);if(!r||!r.pin)return'';const km=hav(pbase(),r.pin)*1.3,m=Math.round(km/SPD[r.p.t]*60);return`<b>${m<1?'<1':m}</b><small>${T('min')}</small>`},
dkm:e=>{const r=byId(e.dataset.id);return r&&r.pin?(hav(pbase(),r.pin)*1.3).toFixed(1)+' km':''},
dgps:()=>S.gpsErr?`⚠️ ${T('dv_gps')}`:'',
darr:e=>{const r=byId(e.dataset.id);if(!r||!r.pin||S.phead==null)return'';return`<i style="transform:rotate(${(bearing(pbase(),r.pin)-S.phead).toFixed(0)}deg)">⬆</i>`}};
function live(){document.querySelectorAll('[data-live]').forEach(e=>{const f=LV[e.dataset.live];if(!f)return;const h=f(e);if(e._h!==h){e._h=h;e.innerHTML=h}});
if(MAP&&MAP._rid&&MAP._v){const r=byId(MAP._rid);if(r&&r.loc&&MAP._v){const p=[r.loc.lat,r.loc.lon];MAP._v.setLatLng(p);MAP._l.setLatLngs([p,r.pin]);if(MAP._fit&&TK%5==0&&!MAP.getBounds().pad(-.1).contains(p))MAP._fit()}}}
const TRIP_SCR=['trip','pdash','preq','pjobs','pjob','book','crop','field','fields','bks'];
function refresh(){if(!TRIP_SCR.includes(S.scr))return;if(S.ov&&S.ov!='callpick')return;const v=VK[S.scr]?VK[S.scr]():S.scr,ch=S.lastV&&S.lastV!=v;S.lastV=v;R();if(ch&&VOICE_ON)guide(S.scr)}

// ---------- maps (Leaflet + OpenStreetMap, bundled in assets/vendor) ----------
let LP=null,MAP=null;
function loadLeaflet(){if(window.L)return Promise.resolve(window.L);if(!LP){const l=document.createElement('link');l.rel='stylesheet';l.href='assets/vendor/leaflet/leaflet.css';document.head.appendChild(l);LP=loadScript('assets/vendor/leaflet/leaflet.js').then(()=>window.L).catch(e=>{LP=null;throw e})}return LP}
function baseMap(el,c,z){if(MAP){try{MAP.remove()}catch(e){}MAP=null}const m=L.map(el,{zoomControl:false,attributionControl:true}).setView(c,z);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);L.control.zoom({position:'bottomright'}).addTo(m);MAP=m;return m}
const dicon=(h,c='')=>L.divIcon({html:`<div class="mk ${c}">${h}</div>`,className:'',iconSize:[46,46],iconAnchor:[23,23]});
const noMap=el=>{el.innerHTML=`<div class=nomap>🗺 ${T('map_off')}</div>`};
function afterR(){if(MAP&&!MAP.getContainer().isConnected){try{MAP.remove()}catch(e){}MAP=null}
const el=$('#tmap'),tr=el&&byId(el.dataset.id);if(tr){const r=tr;loadLeaflet().then(()=>{if(!el.isConnected)return;const p=r.loc?[r.loc.lat,r.loc.lon]:r.pin,m=baseMap(el,r.pin,13);L.marker(r.pin,{icon:dicon('📍','pin')}).addTo(m);m._v=L.marker(p,{icon:dicon(VEM[r.p.t],'veh')}).addTo(m);m._l=L.polyline([p,r.pin],{color:'#1f8f45',weight:4,dashArray:'6 8'}).addTo(m);m._rid=r.id;const fit=()=>{m.invalidateSize();m.fitBounds(L.latLngBounds([m._v.getLatLng(),r.pin]).pad(.3),{maxZoom:16})};m._fit=fit;fit();setTimeout(fit,350)}).catch(()=>noMap(el))}
const am=$('#amap');if(am){const a=psd().area;loadLeaflet().then(()=>{if(!am.isConnected)return;const m=baseMap(am,[a.lat,a.lon],10),c=L.circle([a.lat,a.lon],{radius:a.r*1000,color:'#1f8f45',fillOpacity:.12}).addTo(m),k=L.marker([a.lat,a.lon],{icon:dicon(VEM[psd().type],'veh')}).addTo(m);setTimeout(()=>{m.invalidateSize();m.fitBounds(c.getBounds(),{padding:[10,10]})},300);m.fitBounds(c.getBounds(),{padding:[10,10]});m._c=c;m.on('click',e=>{a.lat=e.latlng.lat;a.lon=e.latlng.lng;c.setLatLng(e.latlng);k.setLatLng(e.latlng);sfx('sel')})}).catch(()=>noMap(am))}
if(S.scr=='pjob'){const r=byId(S.tj);if(r&&r.status=='onway'){if(S.trk!=r.id)startTrack(r);wake(1)}}live()}
function afterOv(){const el=$('#pmap');if(!el)return;const c=S.pinT||S.pin||here();S.pinT=c;loadLeaflet().then(()=>{if(!el.isConnected)return;const m=baseMap(el,c,15),k=L.marker(c,{icon:dicon('📍','pin'),draggable:true}).addTo(m);setTimeout(()=>m.invalidateSize(),350);m._k=k;k.on('dragend',()=>{const q=k.getLatLng();S.pinT=[q.lat,q.lng]});m.on('click',e=>{k.setLatLng(e.latlng);S.pinT=[e.latlng.lat,e.latlng.lng];sfx('sel')})}).catch(()=>noMap(el))}
function getGPS(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no();navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude]),no,{enableHighAccuracy:true,timeout:15000,maximumAge:6e4})})}
async function savePin(c){S.pin=c;if(S.auth&&typeof saveField=='function')await saveField();placeSamples();geo();if(SB)loadPV()}

// ---------- provider profile ----------
const psd=()=>S.ps||(S.ps=S.pp?JSON.parse(JSON.stringify(S.pp)):{type:S.ptype||'m',svc:{},vno:'',vimg:'',team:4,photo:''});
const psOk=()=>{const d=psd();return Object.keys(d.svc).length&&(d.type=='w'||(d.vno||'').replace(/[^a-z0-9]/gi,'').length>=4)};
// photos go to Supabase Storage: the vehicle photo to a public folder, the selfie to a private one only the admin can open
async function upImg(bucket,dataUrl){const bl=await(await fetch(dataUrl)).blob(),path=`${UID}/${bucket=='vehicles'?'vehicle':'selfie'}-${Date.now()}.jpg`;const{error}=await SB.storage.from(bucket).upload(path,bl,{contentType:'image/jpeg',upsert:true});if(error)throw error;return bucket=='vehicles'?SB.storage.from(bucket).getPublicUrl(path).data.publicUrl:path}
async function savePP(quiet){const p=S.pp;store.set('g_pp',JSON.stringify(p));if(!SB||UID=='local')return;
try{if(p.vimg&&p.vimg.startsWith('data:'))p.vimg=await upImg('vehicles',p.vimg);let selfie=null;if(!quiet&&p.photo&&p.photo.startsWith('data:')){selfie=await upImg('selfies',p.photo);p.selfie=1}
const row={id:UID,type:p.type,name:String(S.f.name||'').slice(0,40),svc:p.svc,vno:p.vno||'',vimg:p.vimg||'',team:p.team||0,lat:p.area.lat,lon:p.area.lon,radius_km:p.area.r,available:!!p.avail,updated_at:new Date().toISOString()};if(selfie)row.selfie_path=selfie;
const{error}=await SB.from('pv_profiles').upsert(row);if(error)throw error;store.set('g_pp',JSON.stringify(p))}catch(e){toast(T('t_dbOff'))}}
async function loadPP(){if(!SB||UID=='local')return;try{const{data}=await SB.from('pv_profiles').select('*').eq('id',UID).maybeSingle();if(data){const loc=store.json('g_pp')||{};S.pp={...loc,type:data.type,svc:data.svc||{},vno:data.vno||'',vimg:safeImg(data.vimg),photo:loc.photo||'',selfie:data.selfie_path?1:0,team:data.team||0,area:{lat:data.lat,lon:data.lon,r:data.radius_km||25},avail:data.available?1:0,avDay:loc.avDay||today(),ver:data.verified?1:(data.selfie_path?'p':0),rt:+data.rating||0,jobs:data.rated_n||0};store.set('g_pp',JSON.stringify(S.pp))}}catch(e){}}
function onBoot(){S.pp=store.json('g_pp');RQ=lget();loadPP().then(()=>{if(S.scr[0]=='p'&&S.scr!='prof')R()});rqLoad();resumeTrack()}
function onLogout(){if(typeof pushUnsub=='function')pushUnsub();stopTrack();S.pp=null;S.ps=null;S.grp=null;S.addGrp=null;S.tj=null;rqLoad.done=0;if(SB||KP){['g_pp','g_rq','g_nf'].forEach(store.del)}RQ=lget()}
const pjobsDone=()=>myP().filter(r=>r.status=='done'||r.status=='paid');
function earn(){const t=today();let d=0,a=0;pjobsDone().forEach(r=>{const v=r.final||r.qty*r.rate;a+=v;if(iso(new Date((r.at||{}).done||r.ts))==t)d+=v});return{d,a}}
function myRating(){const p=S.pp||{};if(p.jobs)return{rt:p.rt,n:p.jobs};const rs_=pjobsDone().filter(r=>r.fr);return{rt:rs_.length?rs_.reduce((s,r)=>s+r.fr,0)/rs_.length:0,n:rs_.length}}
const newReqs=()=>myP().filter(r=>PEND.has(r.status)&&Date.now()-r.ts<WAIT);
const myJobs=()=>myP().filter(r=>JOB.includes(r.status));
const todays=()=>myJobs().filter(r=>(r.date||'')<=today());
function route(js){const act=js.filter(r=>r.status!='accepted'),rest=js.filter(r=>r.status=='accepted');let cur=pbase(),tot=0;const out=act.map(r=>{const d=hav(cur,r.pin)*1.3;tot+=d;cur=r.pin;return{r,d}});
const left=rest.slice();while(left.length){left.sort((a,b)=>hav(cur,a.pin)-hav(cur,b.pin));const n=left.shift(),d=hav(cur,n.pin)*1.3;tot+=d;cur=n.pin;out.push({r:n,d})}
let nv=0,c2=pbase();act.concat(rest.slice().sort((a,b)=>a.ts-b.ts)).forEach(r=>{nv+=hav(c2,r.pin)*1.3;c2=r.pin});return{out,tot,saved:Math.max(0,nv-tot)}}
// sample farmers for the demo provider (only when Supabase is not connected)
const SF_F=[['Riaz Ahmed','ریاض احمد','Chak 12','چک 12','wheat',3.4],['Ghulam Rasool','غلام رسول','Dhok Sayedan','ڈھوک سیداں','rice',6.2],['Bashir Khan','بشیر خان','Mohra Kalan','موہڑہ کلاں','cotton',9.1]];
function genDemo(){if(SB||!S.pp||!S.pp.avail)return;if(myP().some(r=>r.simf&&PEND.has(r.status)))return;const ids=Object.keys(S.pp.svc);if(!ids.length)return;const k=(genDemo.n=(genDemo.n||0)+1);
[0,1].forEach(i=>setTimeout(()=>{if(!S.pp||!S.pp.avail)return;const f=SF_F[(k+i)%3],sv=ids[i%ids.length],s=S.pp.svc[sv],ts=Date.now(),qty=s.u=='acre'?3:s.u=='hour'?4:1,rate=i?Math.round(s.r*.9/50)*50:s.r;
const r={id:'D'+ts.toString(36)+i,simf:1,grp:'S'+ts,status:'sent',ts,at:{sent:ts},pid:UID,fid:'simf'+i,p:{id:UID,t:S.pp.type,n:S.f.name,svc:sv,unit:s.u,vno:S.pp.vno,ph:S.f.mobile},f:{n:f[0],u:f[1],ph:'+920000000101',village:f[2],villageU:f[3]},crop:f[4],pin:offset(pbase(),f[5]/1.3,brg(f[0])),date:today(),time:i?'14':'now',qty,unit:s.u,rate,prate:s.r};
RQ.unshift(r);lsave();onChange(r,undefined)},2500+i*9000))}

// ---------- screens: role + provider ----------
const fTitle=r=>`${esc(fnm(r.f))} · ${esc(isR()&&r.f.villageU?r.f.villageU:r.f.village||'')}`;
const crp=id=>CR[id]?cn(id):'—';
Object.assign(SC,{
role:()=>({t:T('role_title'),st:T('role_sub'),b:`<button class="rk rp ${S.mode=='f'?'sel':''}" data-a=rolef><img src="${IMG}green-farmer.webp" alt=""><span><b>${T('r_f')}</b><small>${T('r_f_sub')}</small></span>${S.mode=='f'?`<i class=tk>${ic('check')}</i>`:''}</button>
<h2 class=rh>${T('r_q')}</h2><div class="gr g3 rcs">${['m','t','w'].map(k=>{const on=S.pp&&S.pp.type==k;return`<button class="tile rc rp ${on?'sel':''}" data-a=rolep data-v=${k}>${TYPE_IMG[k]}<b>${T('r_'+k)}</b>${on?`<span class=tk>${ic('check')}</span>`:''}</button>`}).join('')}</div><p class="mut c">${T('r_note')}</p>`}),
pintro:()=>{const k=S.ptype||(S.pp&&S.pp.type)||'m';return{t:T('pi_t_'+k),st:T('pi_sub'),b:`<div class=hz2>${TYPE_IMG[k]}</div>${[['📝','pi_1'],['📲','pi_2'],['💵','pi_3']].map(([e,l],i)=>`<div class="card pis"><i>${e}</i><span><small>${i+1}</small><b>${T(l)}</b><em>${T(l+'s')}</em></span></div>`).join('')}`,f:`<button class="b rp pulse" data-a=pgo>${T('pi_go')} ${ic('back','fwd')}</button>`}},
psvc:()=>{const d=psd(),k=d.type;return{t:T('ps_t'),st:T('ps_sub_'+k),b:`<div class="gr ${SVC[k].length>4?'g3':'g2s'}">${SVC[k].map(id=>`<button class="tile sv rp ${d.svc[id]?'sel':''}" data-a=psv data-v=${id}>${svPic(id)}<b>${T('sv_'+id)}</b>${d.svc[id]?`<span class=tk>${ic('check')}</span>`:''}</button>`).join('')}</div>
${Object.entries(d.svc).map(([id,s])=>`<div class="card rate"><b>${k=='w'?WEM[id]:VEM[k]} ${T('sv_'+id)} · ${T('ps_rate')}</b><div class="stp s4"><button class=rp data-a=prt data-v="${id}|-5">−500</button><button class=rp data-a=prt data-v="${id}|-1">−</button><span>${rs(s.r)}</span><button class=rp data-a=prt data-v="${id}|1">+</button><button class=rp data-a=prt data-v="${id}|5">+500</button></div><div class=chips>${UNITS.map(u=>`<button class="chip rp ${s.u==u?'on':''}" data-a=pun data-v="${id}|${u}">/ ${T('u_'+u)}</button>`).join('')}</div></div>`).join('')}
${k=='w'?`<div class="card rate"><b>👥 ${T('ps_team')}</b><div class=stp><button class=rp data-a=pteam data-v=-1>−</button><span>${d.team}</span><button class=rp data-a=pteam data-v=1>+</button></div></div>`:`<label class=fl><small>${T('ps_vno')}</small><div><input data-pv=vno value="${esc(d.vno)}" placeholder="LHR-4521" autocapitalize=characters autocomplete=off dir=ltr maxlength=12></div></label>`}
<button class="photo rp" data-a=pph data-v=vimg>${safeImg(d.vimg)?`<img src="${esc(safeImg(d.vimg))}" alt="">`:'<i>📷</i>'}<span><b>${T(k=='w'?'ps_tphoto':'ps_vphoto')}</b><small>${T('ps_opt')}</small></span></button>`,f:`<button class="b rp" id=psok data-a=pnext ${psOk()?'':'disabled'}>${T('next')} ${ic('back','fwd')}</button>`}},
parea:()=>{const d=psd();if(!d.area){const h=here();d.area={lat:h[0],lon:h[1],r:25}}const a=d.area;return{t:T('pa_t'),st:T('pa_sub'),b:`<div id=amap class=amap dir=ltr></div><div class=chips>${[10,25,50].map(r=>`<button class="chip rp big2 ${a.r==r?'on':''}" data-a=pr data-v=${r}>${r} km</button>`).join('')}<button class="chip rp big2" data-a=pme>📍 ${T('pa_me')}</button></div>
<div class="card vfc"><b>✔ ${T('pa_ver')}</b><div class=mut>${T('pa_ver_sub')}</div><button class="photo rp" data-a=pph data-v=photo>${safeImg(d.photo)?`<img src="${esc(safeImg(d.photo))}" alt="">`:'<i>🤳</i>'}<span><b>${T('pa_selfie')}</b><small>${T('ps_opt')}</small></span></button><div class=mut>🔒 ${T('pa_priv')}</div></div>`,f:`<button class="b rp" data-a=psave>${ic('check')} ${T('pa_save')}</button>`}},
pdash:()=>{const p=S.pp;if(!p)return{b:''};const nr=newReqs().filter(r=>r.status=='sent').length,tj=todays().length,e=earn(),rt=myRating(),act=myJobs().find(r=>r.status!='accepted');
return{t:T('d_hi',esc((S.f.name||'').split(' ')[0])),st:`${VEM[p.type]} ${Object.keys(p.svc).map(id=>T('sv_'+id)).join(' · ')}`,b:`<button class="avsw rp ${p.avail?'on':''}" data-a=avail role=switch aria-checked=${!!p.avail}><span><b>${T('d_avail')}</b><small>${T(p.avail?'d_av_on':'d_av_off')}</small></span><i class=tg2></i></button>
${act?`<button class="tbn rp" data-a=popen data-v=${act.id}>${VEM[p.type]} <span><b>${T('d_active')}</b><small>${fTitle(act)} · ${T('st_'+act.status)}</small></span>${ic('back','fwd')}</button>`:''}
<div class="gr dcs"><button class="dc rp ${nr?'hot':''}" data-a=go data-v=preq><i>📩</i><b>${nr}</b><span>${T('d_new')}</span></button><button class="dc rp" data-a=go data-v=pjobs><i>🗓</i><b>${tj}</b><span>${T('d_jobs')}</span></button><div class=dc><i>💵</i><b>${rs(e.d)}</b><span>${T('d_earn')}</span><small>${T('d_total',rs(e.a))}</small></div><div class=dc><i>⭐</i><b>${rt.n?(+rt.rt).toFixed(1):'—'}</b><span>${T('d_rating')}</span><small>${T('d_jobs_n',rt.n)}</small></div></div>
<div class="card vrow"><span>${p.ver==1?`<span class=vf>✔ ${T('verified')}</span>`:p.ver?`⏳ ${T('d_ver_wait')}`:`ℹ️ ${T('d_ver_no')}`}</span><button class="b o s rp" data-a=pedit>${ic('pen')} ${T('d_edit')}</button></div>
${SB?'':`<p class="mut c">${T('d_demo')}</p>`}`}},
preq:()=>{const L=newReqs();return{t:T('d_new'),st:T('q_sub'),b:L.length?L.map(r=>{const km=pkm(r),me=r.prate||r.rate,low=r.rate<me;return`<div class="card rqc"><div class=rqh><div class=av>${esc(fnm(r.f)[0])}</div><div><b>${esc(fnm(r.f))}</b><div class=mut>📍 ${fq(km)} km · ${esc(isR()&&r.f.villageU?r.f.villageU:r.f.village||'')}</div></div>${r.f.ph?`<a class="ib rp" href="tel:${esc(r.f.ph)}" aria-label="${T('call')}">📞</a>`:''}</div>
<div class=rqg><span>🌾 ${crp(r.crop)}</span><span>${WEM[r.p.svc]||VEM[r.p.t]} ${T('sv_'+r.p.svc)} · ${qtx(r.unit,r.qty)}</span><span>📅 ${dayTx(r.date)} · ${ftm(r.time)}</span></div>
<div class="rates ${low?'low':''}"><div><small>${T('q_frate')}</small><b>${rs(r.rate)}</b></div><div><small>${T('q_mrate')}</small><b>${rs(me)}</b></div><div><small>${T('q_tot')}</small><b>${rs(r.rate*r.qty)}</b></div></div>
${r.status=='counter'?`<div class=al>💬 ${T('q_cwait',rs(r.counter))}</div>`:`<div class=cd data-live=cd data-id=${r.id}></div><div class=rqb><button class="b dang o rp" data-a=pdec data-v=${r.id}>✖ ${T('q_dec')}</button><button class="b o rp" data-a=pcnt data-v=${r.id}>💬 ${T('q_cnt')}</button></div><button class="b rp big3" data-a=pacc data-v=${r.id}>✔ ${T('q_acc')} · ${rs(r.rate*r.qty)}</button>`}</div>`}).join(''):`<div class=empty><div>📭</div><b>${T('q_none')}</b>${S.pp&&!S.pp.avail?`<p>${T('q_off')}</p><button class="b rp" data-a=avail>${T('d_avail')}</button>`:''}</div>`}},
pjobs:()=>{const R_=route(todays()),up=myJobs().filter(r=>(r.date||'')>today()),t=S.pp?S.pp.type:'m';return{t:T('d_jobs'),st:T('j_sub'),b:(R_.out.length?`<div class="card jsum"><span>🛣 ${T('j_tot',fq(R_.tot))}</span><b>${R_.saved>.2?(t=='w'?T('j_save_w',fq(R_.saved)):T('j_save',fq(R_.saved),fq(R_.saved*DSL[t]))):T('j_best')}</b></div>${R_.out.map((x,i)=>`<button class="card jrow rp" data-a=popen data-v=${x.r.id}><i class=jn>${i+1}</i><span><b>${fTitle(x.r)}</b><small>📍 ${fq(x.d)} km · ${ftm(x.r.time)} · ${T('sv_'+x.r.p.svc)} · ${qtx(x.r.unit,x.r.qty)}</small></span><em class="stc s_${x.r.status}">${T('st_'+x.r.status)}</em></button>`).join('')}`:`<div class=empty><div>🗓</div><b>${T('j_none')}</b></div>`)+(up.length?`<div class=msec2>${T('j_up')}</div>`+up.map(r=>`<button class="card jrow rp" data-a=popen data-v=${r.id}><i class=jn>📅</i><span><b>${fTitle(r)}</b><small>${dayTx(r.date)} · ${ftm(r.time)} · ${T('sv_'+r.p.svc)}</small></span></button>`).join(''):''),f:R_.out.length?`<a class="b rp" target=_blank rel=noopener href="${gmaps(R_.out[R_.out.length-1].r.pin,R_.out.slice(0,-1).map(x=>x.r.pin))}">🧭 ${T('j_route')}</a>`:''}},
pjob:()=>{const r=byId(S.tj);if(!r)return{t:T('d_jobs'),b:`<div class=empty><div>🗓</div><b>${T('j_none')}</b></div>`};const v=VK.pjob(),tot=rs(r.rate*r.qty);
if(v=='p_drive')return{bare:1,b:`<div class=drv><div class=dvt>${T('dv_to',fTitle(r))}</div><div class=dvarr data-live=darr data-id=${r.id}></div><div class=dve data-live=deta data-id=${r.id}></div><div class=dvk data-live=dkm data-id=${r.id}></div><div class=dvg data-live=dgps></div><button class="drvb rp" data-a=parr data-v=${r.id}>✔ ${T('dv_arr')}</button></div>`};
const head=`<div class="card jc"><div class=rqh><div class=av>${esc(fnm(r.f)[0])}</div><div><b>${esc(fnm(r.f))}</b><div class=mut>📍 ${esc(isR()&&r.f.villageU?r.f.villageU:r.f.village||'')} · ${fq(pkm(r))} km</div></div>${r.f.ph?`<a class="ib rp" href="tel:${esc(r.f.ph)}" aria-label="${T('call')}">📞</a>`:''}</div><div class=rqg><span>🌾 ${crp(r.crop)}</span><span>${T('sv_'+r.p.svc)} · ${qtx(r.unit,r.qty)}</span><span>📅 ${dayTx(r.date)} · ${ftm(r.time)}</span><span>💵 ${rs(r.rate)} / ${T('u_'+r.unit)} = <b>${tot}</b></span></div></div>${rptL(r.id)}`;
if(v=='p_job')return{t:T('jb_t'),b:head+`<a class="b o rp" target=_blank rel=noopener href="${gmaps(r.pin)}">🧭 ${T('jb_map')}</a><p class="mut c">${T('jb_note')}</p>`,f:`<button class="b rp huge" data-a=pway data-v=${r.id}>${VEM[r.p.t]} ${T('jb_way')}</button>`};
if(v=='p_arr')return{t:T('ar_t'),b:`<div class=bigok>✔</div>${head}`,f:`<button class="b rp huge" data-a=pstart data-v=${r.id}>▶ ${T('wk_start')}</button>`};
if(v=='p_work')return{t:T('wk_t'),b:`<div class="card c wbox"><small>${T('wk_time')}</small><b class=tmr data-live=wt data-id=${r.id}></b><small>${T('wk_cost')}</small><b class=wc data-live=wc data-id=${r.id}></b></div>${head}`,f:`<button class="b rp huge dang2" data-a=pdone data-v=${r.id}>■ ${T('wk_done')}</button>`};
const nx=(()=>{const L=route(todays().filter(x=>x.id!=r.id)).out;return L.length?L[0]:null})();
return{t:T('fn_t'),b:`<div class="card c fin"><small>${T('fn_amt')}</small><b class=amt id=amt>${rs(r.final||r.rate*r.qty)}</b><div class=mut>${qtx(r.unit,r.fqty||r.qty)} × ${rs(r.rate)}</div></div>
${r.ppaid?(r.pfr?`<div class="card c">🙏 ${T('fn_thx')}</div>`:`<div class="card c"><b>${T('fn_rate',esc(fnm(r.f)))}</b>${starRow('pstar',r.id,0)}</div>`):''}
${r.ppaid?(nx?`<div class="card nxj"><b>➡ ${T('fn_next',fq(hav(r.pin,nx.r.pin)*1.3),esc(fnm(nx.r.f)))}</b><div class=row2><a class="b o rp" target=_blank rel=noopener href="${gmaps(nx.r.pin)}">🧭 ${T('jb_map')}</a><button class="b rp" data-a=popen data-v=${nx.r.id}>${T('fn_open')}</button></div></div>`:`<div class="card c">🎉 ${T('fn_all')}</div>`):''}`,
f:r.ppaid?`<button class="b o rp" data-a=go data-v=pdash>${T('fn_dash')}</button>`:`<button class="b rp huge" data-a=pcash data-v=${r.id}>💵 ${T('fn_cash')}</button>`}},

// ---------- farmer: waiting, accepted, live tracking, working, done ----------
trip:()=>{if(!S.grp||!grpReqs(S.grp).length)S.grp=openGrps()[0]||null;const g=S.grp;if(!g)return{t:T('tr_t'),b:`<div class=empty><div>🚜</div><b>${T('tr_none')}</b></div>`,f:`<button class="b rp" data-a=go data-v=book>${T('book_title')}</button>`};
const v=VK.trip(),G=grpReqs(g),m=mainReq(g);
if(v=='f_wait'){placeSamples();geo();const pend=G.filter(r=>PEND.has(r.status)),vis=G.filter(r=>r.status!='cancelled'),noPend=!pend.length,t=G[0].p.t;
const sugg=PV.filter(p=>p.t==t&&!G.some(r=>r.p.id==(p.uid||p.id))&&(!p.rad||p.km<=p.rad)).sort((a,b)=>a.km-b.km).slice(0,3);
return{t:T(noPend?'w_none':'w_title'),st:T(noPend?'w_none_sub':'w_sub'),b:vis.map(reqCardF).join('')+(noPend||G.some(r=>r.status=='expired')?`<div class=msec2>${T('w_near')}</div>`+sugg.map(p=>`<div class="card pv mini">${vpic(p)}<div><b>${esc(nm(p))}</b>${vfb(p)}<div class=mut>${stars(p)} · 📍 ${p.km} km · ${rs(p.r)} / ${T('u_'+p.unit)}</div><button class="b s rp" data-a=bk data-v="${esc(p.id)}">${T('req_send')}</button></div></div>`).join(''):''),
f3:1,f:`<button class="b o dang3 rp" data-a=rqcan ${noPend?'disabled':''}>✖<span>${T('w_cancel')}</span></button><button class="b o rp" data-a=more>➕<span>${T('w_more')}</span></button><button class="b rp" data-a=callp>📞<span>${T('w_call')}</span></button>`}}
const P_=m.p,call=P_.ph?`<a class="b rp huge" href="tel:${esc(P_.ph)}">📞 ${T('call_x',esc(nm(P_)))}</a>`:'',steps=stepBar(m.status);
if(v=='f_acc')return{t:T('a_t'),st:T('a_sub'),b:`<div class=accb>✔</div><div class="card pvx"><div class=pvp>${avat(P_)}${vpic(P_,'vp')}</div><b class=pvn>${esc(nm(P_))}${vfb(P_)}</b><div class=mut>${stars(P_)} · ${T('sv_'+P_.svc)}${P_.team?' · 👥 '+P_.team:''}</div>${P_.vno?`<div>${T('a_plate')} ${plate(P_.vno)}</div>`:''}</div>${steps}<div class=al>🔔 ${T('a_note')}</div><div class=card>📅 ${dayTx(m.date)} · ${ftm(m.time)} · ${qtx(m.unit,m.qty)}<br>💵 ${rs(m.rate*m.qty)} · ${T('cash')}</div><div class=c><button class=lnk data-a=acan>${T('a_cancel')}</button></div>${rptL(m.id)}`,f:call};
if(v=='f_track'){const w=P_.t=='w';return{t:T('tk_t'),b:`<div data-live=off data-id=${m.id}></div>${w?`<div class=wcirc>👷</div>`:`<div id=tmap class=tmap dir=ltr data-id=${m.id}></div>`}<div class="card etab"><b data-live=eta data-id=${m.id}></b><small data-live=upd data-id=${m.id}></small>${P_.vno?`<div>${plate(P_.vno)}</div>`:''}</div>${steps}${rptL(m.id)}`,f:call}}
if(v=='f_arr')return{t:T('ar_ft'),b:`<div class=accb>✔</div><h2 class=c>${P_.t=='w'?T('n_arr_w'):T('n_arr',vname(m),'')}</h2>${P_.vno?`<div class=c>${plate(P_.vno)}</div>`:''}${steps}<p class="mut c">${T('ar_note')}</p>`,f:call};
if(v=='f_work')return{t:T('wk_ft'),b:`<div class="card c wbox"><small>${T('wk_time')}</small><b class=tmr data-live=wt data-id=${m.id}></b><small>${T('wk_cost')}</small><b class=wc data-live=wc data-id=${m.id}></b><div class=mut>${rs(m.rate)} / ${T('u_'+m.unit)}</div></div>${steps}${rptL(m.id)}`,f:call};
const amt=m.final||m.rate*m.qty;
return{t:T('fd_t'),b:`${m.fpaid?'':okAnim()}<div class="card c fin"><small>${T('fn_amt')}</small><b class=amt>${rs(amt)}</b><div class=mut>${esc(nm(P_))} · ${qtx(m.unit,m.fqty||m.qty)} × ${rs(m.rate)}</div></div>
${m.fpaid?(m.fr?`<div class="card c">🙏 ${T('fd_thx')}</div>`:`<div class="card c"><b>${T('fd_rate',esc(nm(P_)))}</b>${starRow('fstar',m.id,0)}<button class=lnk data-a=fskip data-v=${m.id}>${T('later')}</button></div>`):''}${rptL(m.id)}`,
f:!m.fpaid?`<button class="b rp huge" data-a=fpaid data-v=${m.id}>💵 ${T('fd_cash')}</button>`:m.fr||m.fsk?`<button class="b o rp" data-a=fend data-v=${m.id}>${T('g_home')}</button><button class="b rp" data-a=fslip data-v=${m.id}>💾 ${T('slip_save')}</button>`:''}}});
const FACES=['😠','🙁','😐','🙂','😍'];
const starRow=(a,id,n)=>`<div class=faces>${FACES.map((f,i)=>`<button class="rp ${i+1==n?'on':''}" data-a=${a} data-v="${id}|${i+1}" aria-label="${T('face_'+(i+1))}"><i>${f}</i><small>${T('face_'+(i+1))}</small></button>`).join('')}</div>`;
const rptL=id=>`<div class=c><button class="lnk rpt" data-a=report data-v="${esc(id)}">⚠️ ${T('rp_link')}</button></div>`;
function stepBar(st){const K=['accepted','onway','arrived','working','done'],i=Math.max(0,K.indexOf(st=='paid'?'done':st));return`<div class=steps>${K.map((k,j)=>`<div class="${j<i?'d':j==i?'n':''}"><i>${j<i?'✓':j+1}</i><small>${T('s_'+k)}</small></div>`).join('')}</div>`}
function reqCardF(r){const P_=r.p,st=r.status;return`<div class="card rqf ${st}"><div class=rqh>${avat(P_)}<div><b>${esc(nm(P_))}</b>${vfb(P_)}<div class=mut>${stars(P_)} · 📍 ${r.km||'?'} km · ${rs(r.rate)} / ${T('u_'+r.unit)}</div></div>${P_.ph?`<a class="ib rp" href="tel:${esc(P_.ph)}" aria-label="${T('call')}">📞</a>`:''}</div>
${st=='sent'?`<div class=wst>⏳ ${T('w_wait')}</div><div class=cd data-live=cd data-id=${r.id}></div><button class=lnk data-a=rqx data-v=${r.id}>${T('w_x')}</button>`:
st=='counter'?`<div class=al>💬 ${T('w_counter',rs(r.counter),rs(r.rate))}<br><b>${T('w_newtot',rs(r.counter*r.qty))}</b></div><div class=row2><button class="b o dang3 rp" data-a=crej data-v=${r.id}>✖ ${T('w_rej')}</button><button class="b rp" data-a=cacc data-v=${r.id}>✔ ${T('w_acc')}</button></div>`:
`<div class=wst>${{declined:'✖ '+T('w_dec'),expired:'⌛ '+T('w_exp'),rejected:'✖ '+T('w_rejd')}[st]||''}</div>`}</div>`}
Object.assign(VK,{trip:()=>{const m=S.grp&&mainReq(S.grp);return m?{accepted:'f_acc',onway:'f_track',arrived:'f_arr',working:'f_work',done:'f_done',paid:'f_done'}[m.status]:'f_wait'},
pjob:()=>{const r=byId(S.tj);return r?{accepted:'p_job',onway:'p_drive',arrived:'p_arr',working:'p_work',done:'p_fin',paid:'p_fin'}[r.status]||'p_job':'p_job'}});
['role','pintro','psvc','parea','pdash','preq','pjobs','p_job','p_drive','p_arr','p_work','p_fin','f_wait','f_acc','f_track','f_arr','f_work','f_done'].forEach(k=>GL[k]=()=>[0,2,3].map(j=>TX['gv_'+k][j]));
['psvc','parea','pdash','preq','pjobs','pjob','trip'].forEach(s=>NEED_AUTH.add(s));

// ---------- farmer: provider list, request form ----------
const defQty=(u,tr)=>u=='acre'?Math.max(.5,S.acres||1):u=='hour'?(tr?Math.max(2,Math.ceil(S.ld.m.km/15)):4):1;
function pvCard(p,sent){return`<div class="card pv">${vpic(p)}<div><b>${esc(nm(p))}</b>${vfb(p)}<div class=rt>${rs(p.r)} / ${T('u_'+p.unit)}</div><div class=mut>${T('sv_'+p.svc)}${p.team?' · 👥 '+p.team:''}<br>${stars(p)} · 📍 ${p.km} km</div><div class=bt><button class="b o s rp" data-a=ct data-v="${esc(p.id)}">📞 ${T('contact')}</button>${sent?`<button class="b s" disabled>✔ ${T('sent')}</button>`:`<button class="b s rp" data-a=bk data-v="${esc(p.id)}">${T('req_send')}</button>`}</div></div></div>`}
SC.book=()=>{const g=addGrp(),sent=g?grpReqs(g).filter(r=>r.status!='cancelled').map(r=>r.p.id):[],list=PV.filter(p=>p.t==S.tab&&(!p.rad||p.km<=p.rad)).sort((a,b)=>a.km-b.km);
return{t:T('book_title'),st:typeof fieldSub=='function'?fieldSub():T('book_sub'),b:`${typeof fieldPick=='function'?fieldPick():''}<div class="gr g3">${['m','w','t'].map(k=>`<button class="chip c rp ${S.tab==k?'on':''}" data-a=tab data-v=${k}>${VEM[k]} ${T('bk_'+k)}</button>`).join('')}</div>${S.tab=='t'&&S.ld?`<div class=al>🚚 ${T('moving',Math.round(S.ld.kg),cn(S.crop),esc(nm(S.ld.m)),S.ld.m.km)}</div>`:''}${g?`<div class=al>📨 ${T('bk_more',sent.length)}</div>`:''}${list.map(p=>pvCard(p,sent.includes(p.uid||p.id))).join('')||(SB?(S.pvLoaded?`<div class=empty><div>🌱</div><b>${T('bk_none_real')}</b><p>${T('bk_none_real_sub')}</p><button class="b o s rp" data-a=invite>📣 ${T('bk_invite')}</button></div>`:`<div class=empty><div class=spin></div></div>`):`<div class=empty><div>🔍</div><b>${T('bk_none')}</b></div>`)}${PV.some(p=>p.sim)?`<p class=mut>${T('sample_pv')}</p>`:''}`,f:g?`<button class="b rp" data-a=gotrip data-v=${g}>⏳ ${T('bk_see',sent.length)}</button>`:''}};
SC.conf=()=>{const p=PV.find(x=>x.id==S.pv);if(!p)return{b:''};const r=S.off||p.r,b=S.bk,u=p.unit;
return{t:T('req_title'),st:typeof fieldSub=='function'?fieldSub():T('req_sub'),b:`${typeof fieldPick=='function'?fieldPick():''}<div class="card pv ac">${avat(p,'sm')}<div><b>${esc(nm(p))}</b>${vfb(p)}<div class=mut>${T('sv_'+p.svc)} · ${rs(r)} / ${T('u_'+u)}${S.off?` (${T('your_offer')})`:''}</div></div><button class="ib rp" data-a=ct data-v="${esc(p.id)}" aria-label="${T('contact')}">📞</button></div>
<div class=mut>${T('date')}</div><div class=chips>${[0,1,2,3].map(n=>`<button class="chip rp ${b.date==ds(n)?'on':''}" data-a=dt data-v="${ds(n)}">${dayTx(ds(n))}</button>`).join('')}</div>
<div class=mut>${T('time')}</div><div class=chips>${['now','07','09','14'].map(x=>`<button class="chip rp ${b.time==x?'on':''}" data-a=tm data-v="${x}">${ftm(x)}</button>`).join('')}</div>
<div class=stp><button class=rp data-a=qt data-v=-1 aria-label="−">−</button><span>${qtx(u,b.qty)}</span><button class=rp data-a=qt data-v=1 aria-label="+">+</button></div>
<div class="card lc"><span class=pin>📍</span><div><b>${T('pin_l')}</b><div class=mut>${S.pin?T('pin_set'):T('pin_none')}</div></div></div><div class=row2><button class="b o s rp" data-a=pinhere>📍 ${T('pin_here')}</button><button class="b o s rp" data-a=pinmap>🗺 ${T('pin_map')}</button></div>
<div class=card>${b.route?'🚚 '+esc(b.route)+'<br>':''}💵 ${T('cash')}</div><div class=tot><span>${fq(b.qty)} × ${rs(r)}</span><span>${rs(b.qty*r)}</span></div>`,f:`<button class="b rp" data-a=cf>📨 ${T('req_send')} · ${rs(b.qty*r)}</button>`}};
async function sendReq(p,b,grp,el){const pid=p.uid||p.id;if(myF().some(r=>r.p.id==pid&&PEND.has(r.status)))return toast(T('t_dupreq'),'err');
const ts=Date.now(),g=grp||'G'+ts.toString(36),rate=S.off&&S.pv==p.id?S.off:p.r;
const r={grp:g,status:'sent',ts,at:{sent:ts},p:pubPv(p),f:{n:S.f.name,ph:S.f.mobile,village:S.f.village},crop:S.crop||S.cur,pin:S.pin,fld:S.fid,date:b.date,time:b.time,qty:b.qty,unit:p.unit,rate,prate:p.r,route:b.route||'',km:p.km,pid,fid:UID,sim:p.sim?1:0};
const ok=await withBusy(el,()=>rqNew(r));if(!ok)return;S.off=0;S.grp=g;S.addGrp=g;askNotif();toast(T('t_reqsent',nm(p)),'ok');
if(S.scr=='book'||S.scr=='trip')return R();go('trip',0,['home','field','book'])}

// ---------- actions ----------
const RM=k=>{S.mode=k;store.set('g_mode',k)};
Object.assign(A,{
green(){const m=S.mode;if(!m)return go('role',0,['home']);if(m=='p')return go(S.pp?'pdash':'pintro',0,['home']);go(S.auth&&typeof fieldsHome=='function'?fieldsHome():'crop',0,['home'])},
ghome(){A.green()},
role(){S.ov=null;ovR();go('role',0,S.scr=='home'?['home']:null)},
pdashm(){S.ov=null;ovR();RM('p');go('pdash',0,['home'])},
rolef(){RM('f');sfx('sel');go(S.auth&&typeof fieldsHome=='function'?fieldsHome():'crop',0,['home'])},
rolep(d){RM('p');sfx('sel');if(S.pp&&S.pp.type==d.v)return go('pdash',0,['home']);S.ptype=d.v;S.ps=null;if(S.pp){S.ps=JSON.parse(JSON.stringify(S.pp));S.ps.type=d.v;S.ps.svc={}}go('pintro',0,['home','role'])},
pgo(){if(!S.auth){S.after='psvc';S.signP=1;return go('welcome')}go('psvc')},
psv(d){const s=psd().svc;if(s[d.v])delete s[d.v];else{const x=SDEF[d.v];s[d.v]={u:x[0],r:x[1]}}sfx('sel');buzz(10);R()},
prt(d){const[id,n]=d.v.split('|'),s=psd().svc[id];s.r=Math.max(100,s.r+ +n*100);R()},
pun(d){const[id,u]=d.v.split('|');psd().svc[id].u=u;R()},
pteam(d){const x=psd();x.team=Math.max(1,Math.min(60,(x.team||1)+ +d.v));R()},
pph(d){const i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture',d.v=='photo'?'user':'environment');i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;try{psd()[d.v]=await thumb(f,d.v=='photo'?320:520);sfx('pop');R()}catch(e){toast(T('t_photo'),'err')}};i.click()},
pnext(){if(!psOk())return toast(T('ps_fix'),'err');go('parea')},
pr(d){psd().area.r=+d.v;R()},
async pme(d,el){await withBusy(el,async()=>{try{const c=await getGPS();Object.assign(psd().area,{lat:c[0],lon:c[1]});S.ppos=c;R()}catch(e){toast(T('t_noGps'),'err')}})},
async psave(d,el){const x=psd();delete x.cnic;const old=S.pp||{};S.pp={...x,name:S.f.name,ver:old.ver==1?1:(x.photo&&(x.type=='w'||x.vimg)?'p':0),avail:old.avail||0,avDay:old.avDay||today(),rt:old.rt||0,jobs:old.jobs||0};S.ps=null;RM('p');
await withBusy(el,()=>savePP());buildIndex();toast(T('t_ppsaved'),'ok');go('pdash',0,['home'])},
pedit(){S.ps=null;S.ptype=S.pp.type;go('psvc')},
async avail(d,el){const p=S.pp;if(!p)return;p.avail=p.avail?0:1;p.avDay=today();sfx('toggle');buzz(p.avail?[30,40,60]:20);R();if(p.avail){askNotif();toast(T('d_av_on'),'ok');genDemo()}await savePP(1)},
pacc(d,el){const r=byId(d.v);if(r)withBusy(el,async()=>{if(await rqUpd(r,{status:'accepted'})){sfx('ok');toast(T('t_pacc'),'ok')}})},
pdec(d,el){const r=byId(d.v);if(r)withBusy(el,()=>rqUpd(r,{status:'declined'}))},
pcnt(d){const r=byId(d.v);if(!r)return;S.cv=r.prate||r.rate;S.ovd=r.id;S.ov='pcnt';sfx('open');ovR()},
cv(d){S.cv=Math.max(50,S.cv+ +d.v);ovR()},
async pcnt2(d,el){const r=byId(S.ovd);if(!r)return;await withBusy(el,()=>rqUpd(r,{status:'counter',counter:S.cv}));S.ov=null;ovR();refresh();toast(T('t_pcnt'),'ok')},
popen(d){S.tj=d.v;S.lastV=null;go('pjob')},
async pway(d,el){const r=byId(d.v);if(!r)return;await withBusy(el,async()=>{if(await rqUpd(r,{status:'onway'})){startTrack(r);sfx('go');if(VOICE_ON)speak([0,2,3].map(j=>TX.v_way[j]))}})},
parr(d){const r=byId(d.v);if(r)arrive(r)},
async pstart(d,el){const r=byId(d.v);if(r)await withBusy(el,()=>rqUpd(r,{status:'working'}))},
pdone(d){const r=byId(d.v);if(!r)return;const h=workH(r);S.fq=r.unit=='hour'?Math.max(.5,Math.ceil(h*2)/2):r.unit=='day'?Math.max(1,Math.ceil(h/8)):r.qty;S.ovd=r.id;S.ov='pfin';sfx('open');ovR()},
fqa(d){const r=byId(S.ovd);S.fq=Math.max(r.unit=='acre'?.5:r.unit=='hour'?.5:1,S.fq+ +d.v*(r.unit=='acre'||r.unit=='hour'?.5:1));ovR()},
async pdone2(d,el){const r=byId(S.ovd);if(!r)return;await withBusy(el,()=>rqUpd(r,{status:'done',fqty:S.fq,final:S.fq*r.rate}));S.ov=null;ovR();refresh();sfx('ok')},
async pcash(d,el){const r=byId(d.v);if(r)await withBusy(el,()=>rqUpd(r,r.status=='done'?{status:'paid',ppaid:1}:{ppaid:1}))},
async pstar(d){const[id,n]=d.v.split('|'),r=byId(id);if(!r||r.pfr)return;sfx('sel');if(SB&&!isLoc(r)){try{const{error}=await SB.rpc('rate_farmer',{req:r.id,stars:+n});if(error)throw error}catch(e){return toast(T('t_dbOff'),'err')}}rqUpd(r,{pfr:+n})},
// farmer
gotrip(d){S.grp=d.v;S.lastV=null;go('trip')},
rqx(d){const r=byId(d.v);if(r)rqUpd(r,{status:'cancelled'})},
async cacc(d,el){const r=byId(d.v);if(!r)return;await withBusy(el,async()=>{if(await rqUpd(r,{status:'accepted',rate:r.counter})){autoCancel(r);sfx('ok')}})},
crej(d){const r=byId(d.v);if(r)rqUpd(r,{status:'rejected'})},
rqcan(){S.ov='rqcan';sfx('open');ovR()},
async rqcan2(d,el){const G=grpReqs(S.grp).filter(r=>PEND.has(r.status));await withBusy(el,()=>Promise.all(G.map(r=>rqUpd(r,{status:'cancelled'}))));S.ov=null;ovR();S.addGrp=null;toast(T('t_rqcan'),'ok');S.tab=(G[0]||{p:{t:S.tab}}).p.t;go('book',0,['home','field'])},
more(){const G=grpReqs(S.grp);S.addGrp=S.grp;if(G[0])S.tab=G[0].p.t;go('book')},
callp(){const L=grpReqs(S.grp).filter(r=>(PEND.has(r.status)||LIVE.includes(r.status))&&r.p.ph);if(!L.length)return toast(T('w_nocall'),'err');if(L.length==1){location.href='tel:'+encodeURIComponent(L[0].p.ph);return}S.ov='callpick';sfx('open');ovR()},
acan(){S.ov='acan';sfx('open');ovR()},
async acan2(d,el){const m=mainReq(S.grp);if(m)await withBusy(el,()=>rqUpd(m,{status:'cancelled'}));S.ov=null;ovR();toast(T('t_rqcan'),'ok');go('book',0,['home','field'])},
async fpaid(d,el){const r=byId(d.v);if(r)await withBusy(el,()=>rqUpd(r,r.status=='done'?{status:'paid',fpaid:1}:{fpaid:1}))},
async fstar(d){const[id,n]=d.v.split('|'),r=byId(id);if(!r||r.fr)return;sfx('sel');buzz(15);if(SB&&!isLoc(r)){try{const{error}=await SB.rpc('rate_provider',{req:r.id,stars:+n});if(error)throw error}catch(e){return toast(T('t_dbOff'),'err')}}await rqUpd(r,{fr:+n});saveBk(r)},
fskip(d){const r=byId(d.v);if(r){r.fsk=1;saveBk(r);R()}},
fslip(d,el){const r=byId(d.v);if(r){S.slip=saveBk(r);A.slip(d,el)}},
fend(d){const r=byId(d.v);if(r){r.fdone=1;if(isLoc(r))lsave();else rqUpd(r,{fdone:1})}S.grp=null;A.green()},
// field pin
async pinhere(d,el){await withBusy(el,async()=>{try{const c=await getGPS();await savePin(c);toast(T('pin_saved'),'ok');R()}catch(e){toast(T('t_noGps'),'err');A.pinmap()}})},
pinmap(){S.pinT=S.pin||S.pos||null;S.ov='pinmap';sfx('open');ovR()},
async pinme(d,el){await withBusy(el,async()=>{try{const c=await getGPS();S.pinT=c;if(MAP){MAP.setView(c,16);MAP._k&&MAP._k.setLatLng(c)}}catch(e){toast(T('t_noGps'),'err')}})},
async pinok(){if(!S.pinT)return;await savePin(S.pinT);S.ov=null;ovR();toast(T('pin_saved'),'ok');R()},
qt(d){const p=PV.find(x=>x.id==S.pv),st=p&&(p.unit=='acre'||p.unit=='hour')?(p.unit=='acre'?.5:1):1;S.bk.qty=Math.max(st==.5?.5:1,S.bk.qty+ +d.v*st);R()},
bk(d){const p=PV.find(x=>x.id==d.v);if(!p)return;S.pv=p.id;if(S.off&&p.r==S.off)S.off=0;if(S.ov){S.ov=null;ovR()}
const g=S.scr=='trip'&&S.grp&&!mainReq(S.grp)?S.grp:addGrp();if(g){const t=grpReqs(g)[0];if(t&&t.unit==p.unit)return sendReq(p,{date:t.date,time:t.time,qty:t.qty,route:t.route},g);S.bk={date:t?t.date:ds(0),time:t?t.time:'now',qty:defQty(p.unit),route:t?t.route:'',grp:g};return go('conf')}
const tr=p.t=='t'&&S.ld;S.bk={date:ds(0),time:'now',qty:defQty(p.unit,tr),route:tr?T('farm_to',nm(S.ld.m)):''};go('conf')},
async cf(d,el){const p=PV.find(x=>x.id==S.pv);if(!p)return;if(!S.pin){toast(T('pin_need'),'err');return A.pinmap()}await sendReq(p,S.bk,S.bk.grp,el)}});
function saveBk(r){const ts=(r.at||{}).done||Date.now(),b={id:'GR-'+String(ts).slice(-5),ts,n:nm(r.p),pid:r.p.id,date:r.date,time:r.time,q:qtx(r.unit,r.fqty||r.qty),hrs:r.fqty||r.qty,place:S.f.village||'',total:r.final||r.rate*r.qty,route:r.route||'',vno:r.p.vno||'',fld:r.fld||S.fid||'',fname:typeof curF=='function'&&curF()?curF().name:''};S.slip=b;if(!S.bks.some(x=>x.id==b.id)){S.bks.unshift(b);sv('b_'+ts,b)}return b}
function thumb(f,max){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.78))};im.onerror=no;im.src=u})}

// ---------- sheets ----------
const cfm=(ico,t,s,a,l)=>`<div class=ov data-a=close><div class="sh c" data-a=nop role=alertdialog><div class="cfi dg">${ico}</div><b class=cft>${t}</b><p class=mut>${s}</p><div class=row2><button class="b o rp" data-a=close>${T('cancel')}</button><button class="b dang rp" data-a=${a}>${l}</button></div></div></div>`;
Object.assign(OVX,{
rqcan:()=>cfm('✖',T('c_rq'),T('c_rq_sub'),'rqcan2',T('w_cancel')),
acan:()=>cfm('✖',T('c_acc'),T('c_acc_sub'),'acan2',T('a_cancel')),
callpick:()=>`<div class=ov data-a=close><div class=sh data-a=nop role=dialog><b class=cft>📞 ${T('w_call')}</b>${grpReqs(S.grp).filter(r=>(PEND.has(r.status)||LIVE.includes(r.status))&&r.p.ph).map(r=>`<a class="b o rp" href="tel:${esc(r.p.ph)}">📞 ${esc(nm(r.p))}</a>`).join('')}</div></div>`,
pinmap:()=>`<div class=ov data-a=close><div class="sh mapsh" data-a=nop role=dialog><b class=cft>📍 ${T('pin_l')}</b><div class=mut>${T('pin_tap')}</div><div id=pmap class=pmap dir=ltr></div><div class=row2><button class="b o rp" data-a=pinme>📍 ${T('pa_me')}</button><button class="b rp" data-a=pinok>✔ ${T('pin_ok')}</button></div></div></div>`,
pcnt:()=>{const r=byId(S.ovd);return`<div class=ov data-a=close><div class="sh c" data-a=nop role=dialog><b class=cft>💬 ${T('q_cnt')}</b><div class=mut>${T('q_frate')}: ${rs(r.rate)} · ${qtx(r.unit,r.qty)}</div><div class=stp><button class=rp data-a=cv data-v=-50>−</button><span>${rs(S.cv)}</span><button class=rp data-a=cv data-v=50>+</button></div><div class=tot style="width:100%"><span>${T('q_tot')}</span><span>${rs(S.cv*r.qty)}</span></div><button class="b rp" style="width:100%" data-a=pcnt2>${T('q_cnt_send')}</button></div></div>`},
pfin:()=>{const r=byId(S.ovd);return`<div class=ov data-a=close><div class="sh c" data-a=nop role=dialog><b class=cft>■ ${T('wk_done')}</b><div class=mut>${T('fn_auto')}</div><div class=stp><button class=rp data-a=fqa data-v=-1>−</button><span>${qtx(r.unit,S.fq)}</span><button class=rp data-a=fqa data-v=1>+</button></div><div class=tot style="width:100%"><span>${fq(S.fq)} × ${rs(r.rate)}</span><span>${rs(S.fq*r.rate)}</span></div><button class="b rp" style="width:100%" data-a=pdone2>✔ ${T('fn_ok')}</button></div></div>`}});

// ---------- menu, banner, search ----------
function menuPv(it){return it('role','swap',T('m_role'))+(S.pp?it('pdashm','list',T('m_pdash')):'')}
function tripBanner(){if(S.mode=='p'||!S.auth||!['crop','field','rec','cost','mandi','guide'].includes(S.scr))return'';return openGrps().filter(g=>{const r=grpReqs(g)[0];return !S.fid||!r||!r.fld||r.fld==S.fid}).slice(0,2).map(g=>{const m=mainReq(g),G=grpReqs(g),r=m||G.find(x=>PEND.has(x.status))||G[0];return`<button class="tbn rp" data-a=gotrip data-v=${g}>${VEM[r.p.t]} <span><b>${esc(m?nm(m.p):T('bk_n',G.filter(x=>PEND.has(x.status)).length))}</b><small>${T('st_'+(m?m.status:G.some(x=>x.status=='counter')?'counter':'sent'))}</small></span>${ic('back','fwd')}</button>`}).join('')}
function pvIndex(add){const pg=T('s_page'),k=x=>TX[x].join(' ');
add('role','🔄',T('m_role'),'GREEN · '+pg,k('m_role')+' '+k('role_title')+' role kisan farmer provider owner malik',()=>openG('role'));
[['m','🚜','tractor harvester thresher machine malik owner'],['t','🚚','truck shahzore mazda trolley transport malik owner'],['w','👷','mazdoor worker labour kaam']].forEach(([t,e,x])=>add('pr_'+t,e,T('r_'+t),'GREEN · '+pg,k('r_'+t)+' '+x+' kamaayein earn',()=>{if(S.scr=='home')S.hist=['home'];A.rolep({v:t})}));
if(S.pp){add('pdash','📊',T('m_pdash'),'GREEN · '+pg,k('m_pdash')+' dashboard provider',()=>{RM('p');openG('pdash')});add('preq','📩',T('d_new'),'GREEN · '+pg,k('d_new')+' request',()=>{RM('p');openG('preq')});add('pjobs','🗓',T('d_jobs'),'GREEN · '+pg,k('d_jobs')+' jobs kaam',()=>{RM('p');openG('pjobs')})}
if(S.auth)add('trip','📍',T('tr_t'),'GREEN · '+pg,k('tr_t')+' tracking booking live',()=>{RM('f');openG('trip')})}

// ---------- start ----------
(function(){S.mode=store.get('g_mode');S.pin=store.json('g_pin');if(S.auth)S.pp=store.json('g_pp');RQ=lget();
document.addEventListener('input',e=>{const el=e.target,k=el.dataset.pv;if(!k)return;const d=psd();if(k=='vno'){el.value=el.value.toUpperCase().replace(/[^A-Z0-9\- ]/g,'');d.vno=el.value.trim();const b=$('#psok');if(b)b.disabled=!psOk()}});
addEventListener('online',()=>{if(S.lq&&SB)SB.from('locations').upsert(S.lq).then(({error})=>{if(!error)S.lq=null});rqLoad();live()});addEventListener('offline',live);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S.trk)wake(1);rqLoad()}});
buildIndex();resumeTrack();setInterval(tick,1000)})();
