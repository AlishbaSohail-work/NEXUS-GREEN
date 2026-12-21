/* NEXUS · GREEN – My Fields, 7-day forecast, demo profiles, first-launch language, invisible bot check,
   problem reports with voice notes, help, invite and alerts when the app is closed (Web Push).
   Loaded after app.js and trip.js. */

// ---------- My Fields: each field keeps its own crop, acres, costs, location, season and bookings ----------
const FMAX=10;
const uuid=()=>{try{return crypto.randomUUID()}catch(e){return'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c=='x'?r:r&3|8).toString(16)})}};
const curF=()=>S.fields.find(f=>f.id==S.fid)||null;
const fById=id=>S.fields.find(f=>f.id==id)||null;
const nowSeason=()=>(mo>=10||mo<=1)?'r':'k';
const okPin=p=>Array.isArray(p)&&p.length==2&&isFinite(p[0])&&isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180?[+p[0],+p[1]]:null;
// only known values survive (field data can come from the device or the database)
function cleanF(o){o=o&&typeof o=='object'?o:{};const d=o.data&&typeof o.data=='object'?o.data:o,costs={};
Object.entries(d.costs&&typeof d.costs=='object'?d.costs:{}).forEach(([k,v])=>{if(CR[k]&&v&&typeof v=='object'){costs[k]={};['seed','fert','water','labour','price'].forEach(x=>{const n=+v[x];if(isFinite(n)&&n>=0)costs[k][x]=Math.min(n,1e7)})}});
return{id:/^[0-9a-f-]{36}$/i.test(o.id)?o.id:uuid(),name:String(o.name||d.name||'').replace(/[<>]/g,'').trim().slice(0,30),cur:CR[d.cur]?d.cur:null,crop:CR[d.crop]?d.crop:null,acres:Math.min(5000,Math.max(.5,+d.acres||1)),costs,season:d.season=='r'||d.season=='k'?d.season:nowSeason(),
pin:okPin(o.lat!=null&&o.lon!=null?[o.lat,o.lon]:d.pin),dist:DIST[d.dist]?+d.dist:(DIST[S.f.dist]?+S.f.dist:S.city),ts:+d.ts||Date.parse(o.created_at)||Date.now(),up:+d.up||Date.now()}}
const fName=f=>f?(f.name||T('fd_n',S.fields.indexOf(f)+1)):'';
const fRow=f=>({id:f.id,owner_id:UID,name:f.name||null,lat:f.pin?f.pin[0]:null,lon:f.pin?f.pin[1]:null,data:{cur:f.cur,crop:f.crop,acres:f.acres,costs:f.costs,season:f.season,dist:f.dist,ts:f.ts,up:f.up},updated_at:new Date().toISOString()});
function persistF(){store.set('g_fields',JSON.stringify(S.fields));store.set('g_fid',S.fid||'')}
function loadField(f){if(!f)return;const moved=!S.fid||S.fid!=f.id;S.fid=f.id;Object.assign(S,{cur:f.cur,crop:f.crop,acres:f.acres,costs:f.costs||{},season:f.season||nowSeason(),pin:f.pin});if(DIST[f.dist])S.city=f.dist;if(moved){S.F=null;S.sel=null;S.rmore=0;S.fc=null;S.ld=null}store.set('g_fid',f.id)}
function createField(o){const f=cleanF({name:'',acres:+S.f.land||5,dist:DIST[S.f.dist]?+S.f.dist:S.city,season:S.season,...o,id:uuid(),ts:Date.now()});f.pin=null;S.fields.push(f);S.newF=0;S.fid=null;loadField(f);return f}
function loadFieldsLocal(){let a=store.json('g_fields');if(!Array.isArray(a)){a=[];const old=store.json('g_farm');if(old&&(old.cur||old.crop))a.push({...old,name:''})}S.fields=a.slice(0,FMAX).map(cleanF);const id=store.get('g_fid');loadField(fById(id)||S.fields[0]);if(!S.fields.length)S.fid=null}
async function loadFields(){loadFieldsLocal();if(!SB||UID=='local')return;try{const{data,error}=await SB.from('fields').select('id,name,data,lat,lon,created_at').eq('owner_id',UID).order('created_at',{ascending:true}).limit(FMAX);if(error)throw error;
 if(data&&data.length){S.fields=data.map(cleanF);const keep=fById(store.get('g_fid'))||S.fields[0];S.fid=null;loadField(keep);persistF()}
 else if(S.fields.length){for(const f of S.fields)await SB.from('fields').upsert(fRow(f))}}catch(e){}}
async function pushF(f){if(!SB||UID=='local')return;try{const{error}=await SB.from('fields').upsert(fRow(f));if(error)throw error}catch(e){toast(T('t_dbOff'))}}
async function saveField(){if(!S.auth)return;let f=curF();if(!f)f=createField({cur:S.cur,crop:S.crop});Object.assign(f,{cur:S.cur,crop:S.crop,acres:S.acres,costs:S.costs,season:S.season,pin:okPin(S.pin),up:Date.now()});persistF();buildIndex();await pushF(f)}
// the crop growing now was picked on the crop page
function commitCrop(){if(!S.auth||!S.cur)return;if(S.newF||!curF()){if(S.fields.length>=FMAX)return toast(T('fd_max',FMAX),'err');const cur=S.cur,se=S.season;createField({cur,season:se})}else{const f=curF();if(f.cur!=S.cur)S.crop=null}saveField()}
function abortNewF(){S.newF=0;const f=curF()||S.fields[0];S.fid=null;if(f)loadField(f)}
// GREEN opens on the field page (one field) or on My Fields (two or more); with no field yet, the crop page
function fieldsHome(){if(!S.auth||!S.fields.length)return'crop';if(S.fields.length==1){loadField(S.fields[0]);return'field'}return'fields'}
function needField(s){if(S.fields.length){loadField(fById(store.get('g_fid'))||S.fields[0]);if(NEED_CROP.has(s)&&!S.crop){toast(T('t_cropFirst'));return S.cur?'rec':'crop'}return s}if(S.cur){commitCrop();return s=='field'?'field':NEED_CROP.has(s)?'rec':s}return'crop'}
const fieldSub=()=>{const f=curF();return f?`🌾 ${esc(fName(f))} · ${f.acres} ${T('acre')}${S.fields.length>1?` · <button class="lnk fchg" data-a=fields>${T('fd_change')}</button>`:''}`:''};
const fieldPick=()=>S.fields.length>1?`<div class="chips fpick"><span class=mut>${T('fd_for')}</span>${S.fields.map(f=>`<button class="chip rp ${f.id==S.fid?'on':''}" data-a=bkfield data-v="${esc(f.id)}">${esc(fName(f))}</button>`).join('')}</div>`:'';
function homeGreenLine(){if(!S.auth||!S.fields.length||S.mode=='p')return'';const c=[...new Set(S.fields.map(f=>f.crop||f.cur).filter(Boolean))].slice(0,3).map(cn).join(', ');return`<span class=hgl>🌾 ${T('fd_count',S.fields.length)}${c?' · '+esc(c):''}</span>`}
function fieldsIndex(add){if(!S.auth)return;const pg=T('s_page');add('fields','🌾',T('m_fields'),'GREEN · '+pg,TX.m_fields.join(' ')+' khet khait field fields zameen کھیت',()=>openG('fields'));
S.fields.forEach((f,i)=>add('fld_'+f.id,'🌾',fName(f),'GREEN · '+(f.crop||f.cur?cn(f.crop||f.cur):T('m_fields')),fName(f)+' '+TX.fd_n.join(' ')+' '+(i+1)+' '+(f.crop||f.cur?cn(f.crop||f.cur):''),()=>{S.fid=null;loadField(f);openG('field')}));
if(S.fields.length<FMAX)add('fnew','➕',T('fd_add'),'GREEN · '+pg,TX.fd_add.join(' ')+' naya khet new field add',()=>A.fnew())}
const openBk=id=>openGrps().filter(g=>{const r=grpReqs(g)[0];return r&&r.fld==id}).length;

// ---------- 7-day forecast (Open-Meteo, free, no key; cached for 3 hours) ----------
const WXE=c=>c==0?'☀️':c<=2?'🌤️':c==3?'☁️':c<=48?'🌫️':c<=57?'🌦️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌧️':'⛈️';
async function loadFc(){const[lat,lon]=here(),key=`g_fc_${lat.toFixed(2)}_${lon.toFixed(2)}`,c=store.json(key);if(c&&Date.now()-c.ts<108e5)return S.fc=c.d;
if(loadFc.busy)return;loadFc.busy=1;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),12000);
try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKarachi&forecast_days=7`,{signal:ac.signal});if(!r.ok)throw 0;const j=(await r.json()).daily||{};
 const d=(j.time||[]).slice(0,7).map((t,i)=>({t:String(t).slice(0,10),c:+j.weather_code[i]||0,hi:Math.round(+j.temperature_2m_max[i]),lo:Math.round(+j.temperature_2m_min[i]),mm:Math.round((+j.precipitation_sum[i]||0)*10)/10,pp:+j.precipitation_probability_max[i]||0})).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.t)&&isFinite(x.hi));
 store.keys('g_fc_').forEach(store.del);store.set(key,JSON.stringify({ts:Date.now(),d}));S.fc=d}catch(e){S.fc=S.fc||[]}finally{clearTimeout(to);loadFc.busy=0}
if(['field','rec'].includes(S.scr)&&!S.ov)R()}
function fcTip(){const d=S.fc;if(!d||d.length<2)return null;const tm=d[1];if(tm.mm>=5||tm.pp>=70)return['🌧️',T('fc_rain',tm.mm)];const h=d.find(x=>x.hi>=40);if(h)return['🔥',T('fc_heat',h.hi,fd(h.t))];const f=d.find(x=>x.lo<=2);if(f)return['🥶',T('fc_frost',fd(f.t))];return null}
const fcBanner=()=>{const t=fcTip();return t?`<div class="al fcb">${t[0]} ${t[1]}</div>`:''};
function fcStrip(){const d=S.fc;if(!d)return`<div class="card fcs ld"><small class=mut>☁️ ${T('fc_l')}…</small></div>`;if(!d.length)return'';const wd=t=>new Date(t+'T12:00').toLocaleDateString(isR()?'ur-PK':'en-GB',{weekday:'short'});
return`<div class="card fcs"><div class=fch><b>☁️ ${T('fc_l')}</b><small class=mut>Open-Meteo</small></div><div class=fcr dir=ltr>${d.map((x,i)=>`<div class="fcd ${x.mm>=5||x.pp>=70?'wet':''}"><small>${i?wd(x.t):T('fc_today')}</small><i>${WXE(x.c)}</i><b>${x.hi}°</b><small>${x.lo}°</small><em>${x.mm?x.mm+' mm':'–'}</em></div>`).join('')}</div></div>`}

// ---------- screens: My Fields and the field page ----------
function fcard(f){const c=f.crop||f.cur,nb=openBk(f.id),ns=f.season!=nowSeason();
return`<button class="card fcard rp ${f.id==S.fid?'sel':''}" data-a=fopen data-v="${esc(f.id)}"><span class=fim>${c?pic(c):'<div class=em>🌱</div>'}</span><span class=fbd><b>${esc(fName(f))}</b><span class=mut>${c?cn(c):T('fd_nocrop')} · ${f.acres} ${T('acre')}</span><span class=mut>📍 ${f.pin?T('fd_pin'):esc(nm(DIST[f.dist]||DIST[S.city]))}</span>${nb||ns?`<span class=fbg>${nb?`<em class=bkb>🚜 ${T('fd_bk',nb)}</em>`:''}${ns?`<em class=nsb>🌱 ${T('fd_ns')}</em>`:''}</span>`:''}</span>${ic('back','fwd')}</button>`}
Object.assign(SC,{
fields:()=>({t:T('m_fields'),st:T('fd_sub'),b:`${S.fields.map(fcard).join('')}${S.fields.length<FMAX?`<button class="card fadd rp" data-a=fnew><i>＋</i><span><b>${T('fd_add')}</b><small class=mut>${T('fd_add_sub',FMAX)}</small></span></button>`:`<p class="mut c">${T('fd_max',FMAX)}</p>`}`}),
field:()=>{const f=curF();if(!f)return SC.fields();const Tl=(a,im,k,s,x='',v='')=>`<button class="tile rp" data-a=${a}${v?` data-v=${v}`:''}>${im}<b>${T(k)}</b><small>${T(s)}</small>${x}</button>`,c=S.crop,ns=f.season!=nowSeason(),nb=S.bks.filter(b=>b.fld==f.id).length;
if(!S.fc)setTimeout(loadFc,0);
const np='Notification'in window&&Notification.permission=='default'&&!store.get('g_npask');
return{t:esc(fName(f)),st:`${c?cn(c):f.cur?`${T('now_grow')}: ${cn(f.cur)}`:T('fd_nocrop')} · ${f.acres} ${T('acre')}${S.fields.length>1?` · <button class="lnk fchg" data-a=fields>${T('fd_change')}</button>`:''}`,
b:`${S.fields.length>1||S.fields.length<FMAX?`<div class="chips fsw">${S.fields.map(x=>`<button class="chip rp ${x.id==f.id?'on':''}" data-a=fopen data-v="${esc(x.id)}">${esc(fName(x))}</button>`).join('')}${S.fields.length<FMAX?`<button class="chip rp add" data-a=fnew aria-label="${T('fd_add')}">＋ ${T('fd_add_s')}</button>`:''}</div>`:''}
${ns?`<button class="al nsx rp" data-a=fcrop>🌱 <span><b>${T('fd_ns_t',T(nowSeason()=='r'?'rabi':'kharif'))}</b><small>${T('fd_ns_s')}</small></span></button>`:''}
<div class="hz fhero">${c?pic(c,'hero'):f.cur?pic(f.cur,'hero'):'<div class="em hero">🌱</div>'}<button class="fed rp" data-a=fedit aria-label="${T('fd_edit')}">${ic('pen')}</button></div>
${fcBanner()}${fcStrip()}
${c?'':`<button class="card nxc rp" data-a=${f.cur?'go':'fcrop'} data-v=rec><i>🛰️</i><span><b>${T(f.cur?'fd_getadv':'fd_pick')}</b><small class=mut>${T(f.cur?'fd_getadv_s':'fd_pick_s')}</small></span>${ic('back','fwd')}</button>`}
<div class=gr>${Tl('fadv','<div class=em>🛰️</div>','fd_adv','fd_adv_s')}${Tl('fbook',`<img src="${IMG}tractor.jpg" alt="" loading=lazy>`,'book_title','book_s')}${c?Tl('fgo',`<div class=em>${BAG}</div>`,'cost_title','cost_s','','cost')+Tl('fgo',`<img src="${IMG}mandi.jpg" alt="" loading=lazy>`,'mandi_title','mandi_s','','mandi')+Tl('fgo',`<img src="${IMG}guide.jpg" alt="" loading=lazy>`,'guide_title','guide_s','','guide'):''}${Tl('fbks','<div class=em>📋</div>','m_bks','fd_bks_s',nb?`<em class=cnt>${nb}</em>`:'')}</div>
${np?`<button class="card nxc ntf rp" data-a=fnotif><i>🔔</i><span><b>${T('nt_t')}</b><small class=mut>${T('nt_s')}</small></span></button>`:''}`}},
bks:()=>{const f=S.bf?fById(S.bf):null,a=f?S.bks.filter(b=>b.fld==f.id):S.bks;return{t:T('m_bks'),st:f?'🌾 '+esc(fName(f)):'',b:a.length?a.map(b=>{const ff=fById(b.fld);return`<div class=card><b>${esc(b.n)}</b> · ${esc(b.id)}<div class=mut>${fd(b.date)}, ${ftm(b.time)} · ${esc(b.q||T('hours',b.hrs))} · ${rs(b.total)}</div>${!f&&ff&&S.fields.length>1?`<small class=tag>🌾 ${esc(fName(ff))}</small>`:''}</div>`}).join(''):`<div class=empty><div>📋</div><b>${T('no_bks')}</b></div>`,f:f?`<button class="b rp" data-a=fbook>🚜 ${T('book_title')}</button>`:''}}});
SC.det=SC.field;
GL.field=GL.det;
GL.fields=()=>[0,2,3].map(j=>TX.gv_fields[j]);

// ---------- field actions ----------
Object.assign(A,{
fields(){S.newF=0;go('fields',0,['home'])},
fopen(d){const f=fById(d.v);if(!f)return;sfx('sel');S.fid=null;loadField(f);if(S.scr=='field')return R();go('field',0,['home','fields'])},
fnew(){if(!S.auth)return go('crop',0,['home']);if(S.fields.length>=FMAX)return toast(T('fd_max',FMAX),'err');if(curF())saveField();S.newF=1;S.cur=null;S.crop=null;S.q='';S.season=nowSeason();toast(T('fd_new_t'));go('crop',0,S.fields.length?['home','fields']:['home'])},
fcrop(){S.newF=0;S.season=nowSeason();go('crop',0,['home','field'])},
fadv(){if(!S.cur)return A.fcrop();go('rec')},
fgo(d){go(d.v)},
fbook(){S.tab=S.tab||'m';go('book')},
fbks(){S.bf=S.fid;go('bks')},
bks(){S.bf=null;openG('bks')},
bkfield(d){const f=fById(d.v);if(!f||f.id==S.fid)return;sfx('sel');S.fid=null;loadField(f);if(typeof placeSamples=='function')placeSamples();geo();R()},
fnotif(){store.set('g_npask','1');if(typeof askNotif=='function')askNotif();R()},
fedit(){const f=curF();if(!f)return;S.fe={name:f.name||'',acres:f.acres};S.ov='fedit';sfx('open');ovR();setTimeout(()=>$('#fen')?.focus(),250)},
fea(d){S.fe.acres=Math.max(.5,Math.min(5000,Math.round((S.fe.acres+ +d.v)*2)/2));const e=$('#fea');if(e)e.textContent=S.fe.acres+' '+T('acre')},
async fesave(d,el){const f=curF();if(!f)return;await withBusy(el,async()=>{f.name=String(($('#fen')||{}).value||'').replace(/[<>]/g,'').trim().slice(0,30);f.acres=S.fe.acres;S.acres=f.acres;await saveField()});S.ov=null;ovR();R();toast(T('t_saved'),'ok')},
fepin(){S.ov=null;ovR();A.pinmap()},
fedel(){S.ov='fdel';ovR()},
async fdel2(d,el){const f=curF();if(!f)return;await withBusy(el,async()=>{if(SB&&UID!='local'){try{const{error}=await SB.from('fields').delete().eq('id',f.id);if(error)throw error}catch(e){return toast(T('t_dbOff'),'err')}}S.fields=S.fields.filter(x=>x.id!=f.id);S.fid=null;Object.assign(S,{cur:null,crop:null,pin:null});if(S.fields.length)loadField(S.fields[0]);persistF();buildIndex()});S.ov=null;toast(T('fd_deleted'),'ok');go(fieldsHome(),0,['home'])}});
Object.assign(OVX,{
fedit:()=>`<div class=ov data-a=close><div class=sh data-a=nop role=dialog><b class=cft>✏️ ${T('fd_edit')}</b><label class=fl><small>${T('fd_name')}</small><div><input id=fen maxlength=30 value="${esc(S.fe.name)}" placeholder="${esc(T('fd_name_ph'))}" dir=auto></div></label><small class=mut>${T('f_land')}</small><div class=stp><button class=rp data-a=fea data-v=-0.5 aria-label="−">−</button><span id=fea>${S.fe.acres} ${T('acre')}</span><button class=rp data-a=fea data-v=0.5 aria-label="+">+</button></div><button class="b o rp" data-a=fepin>📍 ${T(curF()&&curF().pin?'fd_pin_ch':'fd_pin_set')}</button><button class="b rp" data-a=fesave>${ic('check')} ${T('save')}</button>${S.fields.length?`<button class="lnk dl rp" data-a=fedel>🗑 ${T('fd_del')}</button>`:''}</div></div>`,
fdel:()=>cfm('🗑',T('fd_del_q'),T('fd_del_s'),'fdel2',T('fd_del'))});

// ---------- first launch: choose a language (with voice) ----------
const LSAY={en:['Tap here for English','en'],ru:['Roman Urdu ke liye yahan dabayein','ur'],ur:['اردو کے لیے یہاں دبائیں','ur'],pa:['پنجابی لئی ایتھے دباؤ','pa']};
function openLang(){S.ov='lang';ovR()}
OVX.lang=()=>`<div class=ov><div class="sh lsh" role=dialog aria-label="Language"><img src="${IMG}nexus-mark.webp" alt="" width=64 height=64><b class=cft>زبان چنیں · Choose language</b>${LANGS.map(l=>`<div class=lrow><button class="lgb rp ${S.lang==l[0]?'on':''}" data-a=lpick data-v=${l[0]}><b class="${l[0]=='ur'||l[0]=='pa'?'nas':''}">${l[1]}</b><small>${l[2]}</small></button><button class="ib rp" data-a=lsay data-v=${l[0]} aria-label="${esc(l[2])}">${ic('vol')}</button></div>`).join('')}</div></div>`;
Object.assign(A,{
lsay(d){const s=LSAY[d.v];if(!s)return;const o=[s[0],s[0],s[0]],old=S.lang;S.lang=d.v;speak(o,null);S.lang=old},
lpick(d){if(!LSAY[d.v])return;S.lang=d.v;store.set('nx_lang',d.v);store.set('nx_langset','1');applyLang();buildIndex();S.ov=null;ovR();R();sfx('ok');setTimeout(()=>guide('home',1),300)}});

// ---------- invisible bot check (Cloudflare Turnstile, free). Only runs when config.js has turnstileKey ----------
let TSW=null;
async function captcha(){const k=CFG().turnstileKey;if(!k)return'';if(!window.turnstile)await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit');
return new Promise((ok,no)=>{const el=$('#ts');if(!el)return ok('');try{if(TSW!=null)turnstile.remove(TSW)}catch(e){}const t=setTimeout(()=>no(new Error('captcha')),45000);
TSW=turnstile.render(el,{sitekey:k,appearance:'interaction-only',language:S.lang=='en'?'en':'ur',callback:v=>{clearTimeout(t);ok(v)},'error-callback':()=>{clearTimeout(t);no(new Error('captcha'))}})})}
function captchaReset(){try{if(TSW!=null&&window.turnstile)turnstile.reset(TSW)}catch(e){}}

// ---------- report a problem (with an optional voice note up to 60 s) ----------
const RPR=['noshow','late','rate','rude','damage','unsafe','other'];
let MR=null;
Object.assign(A,{
report(d){if(!S.auth)return;S.rp={id:d.v,why:'',note:'',voice:null,rec:0};S.ov='report';sfx('open');ovR()},
rpwhy(d){if(!RPR.includes(d.v))return;S.rp.why=d.v;ovR()},
async rprec(){const r=S.rp;if(r.rec)return rpStop();if(!navigator.mediaDevices||!window.MediaRecorder)return toast(T('rp_nomic'),'err');
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),ty=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'',ch=[];MR=new MediaRecorder(st,ty?{mimeType:ty,audioBitsPerSecond:24000}:{});
 MR.ondataavailable=e=>e.data.size&&ch.push(e.data);MR.onstop=()=>{st.getTracks().forEach(t=>t.stop());r.voice=new Blob(ch,{type:MR.mimeType||'audio/webm'});r.vurl&&URL.revokeObjectURL(r.vurl);r.vurl=URL.createObjectURL(r.voice);r.rec=0;clearInterval(r.iv);if(S.ov=='report')ovR()};
 MR.start();r.rec=1;r.t0=Date.now();sfx('mic');ovR();r.iv=setInterval(()=>{const s=Math.floor((Date.now()-r.t0)/1000),e=$('#rpt');if(e)e.textContent=`0:${String(Math.min(60,s)).padStart(2,'0')}`;if(s>=60)rpStop()},500)}catch(e){toast(T('rp_nomic'),'err')}},
rpdel(){const r=S.rp;r.vurl&&URL.revokeObjectURL(r.vurl);r.voice=null;r.vurl=null;ovR()},
async rpsend(d,el){const r=S.rp;r.note=String(($('#rpn')||{}).value||'').trim().slice(0,500);if(!r.why)return toast(T('rp_pick'),'err');if(r.rec)rpStop();
 await withBusy(el,async()=>{if(SB&&UID!='local'&&!/^(D|L|S)/.test(r.id||'')){try{let path=null;if(r.voice){if(r.voice.size>1.5e6)throw new Error('big');path=`${UID}/${Date.now()}.${/mp4/.test(r.voice.type)?'m4a':'webm'}`;const up=await SB.storage.from('reports').upload(path,r.voice,{contentType:r.voice.type.split(';')[0]});if(up.error)throw up.error}
  const{error}=await SB.rpc('file_report',{p_request:r.id||null,p_reason:r.why,p_note:r.note,p_audio:path});if(error)throw error}catch(e){return toast(T(/limit/i.test(e&&e.message||'')?'rp_limit':'rp_fail'),'err')}}
  else{const a=store.json('g_reports')||[];a.unshift({id:r.id,why:r.why,note:r.note,voice:!!r.voice,ts:Date.now()});store.set('g_reports',JSON.stringify(a.slice(0,20)))}
  r.vurl&&URL.revokeObjectURL(r.vurl);S.rp=null;S.ov=null;ovR();toast(T('rp_ok'),'ok')})}});
function rpStop(){try{MR&&MR.state!='inactive'&&MR.stop()}catch(e){}}
OVX.report=()=>{const r=S.rp;return`<div class=ov data-a=close><div class="sh rps" data-a=nop role=dialog><b class=cft>⚠️ ${T('rp_t')}</b><p class=mut>${T('rp_sub')}</p><div class=chips>${RPR.map(k=>`<button class="chip rp ${r.why==k?'on':''}" data-a=rpwhy data-v=${k}>${T('rp_'+k)}</button>`).join('')}</div>
<textarea id=rpn class=rpn maxlength=500 rows=3 placeholder="${esc(T('rp_note'))}" dir=auto>${esc(r.note)}</textarea>
<div class="vn ${r.rec?'on':''}">${r.vurl&&!r.rec?`<audio controls src="${r.vurl}"></audio><button class="ib rp" data-a=rpdel aria-label="${T('rp_vdel')}">${ic('trash')}</button>`:`<button class="b o rp" data-a=rprec>${r.rec?`⏹ ${T('rp_stop')} <b id=rpt dir=ltr>0:00</b>`:`${ic('mic')} ${T('rp_voice')}`}</button>`}</div>
<button class="b dang rp" data-a=rpsend>${T('rp_send')}</button><small class="mut c">🔒 ${T('rp_priv')}</small></div></div>`};
const _close=A.close;A.close=function(){if(S.ov=='report'&&S.rp&&S.rp.rec)rpStop();if(S.ov=='lang')return;_close.apply(this,arguments)};

// ---------- help and invite ----------
Object.assign(A,{
help(){const n=String(CFG().support||'').replace(/\D/g,'');if(!n)return;window.open(`https://wa.me/${n}?text=${encodeURIComponent(T('hp_msg'))}`,'_blank','noopener')},
async invite(){const url=location.origin+location.pathname,d={title:'NEXUS · GREEN',text:T('inv_txt'),url};try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e&&e.name=='AbortError')return}try{await navigator.clipboard.writeText(d.text+' '+url);toast(T('inv_copied'),'ok')}catch(e){toast(url)}}});
A.bk_invite=A.invite;

// ---------- alerts when the app is closed (Web Push, free). Needs config.js vapidKey + the push edge function ----------
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function pushSub(){const k=CFG().vapidKey;if(!k||!SB||UID=='local'||!('PushManager'in window)||!('serviceWorker'in navigator)||Notification.permission!='granted')return;
try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k)});const j=sub.toJSON();
 await SB.from('push_subscriptions').upsert({endpoint:j.endpoint,user_id:UID,p256dh:j.keys.p256dh,auth:j.keys.auth,lang:S.lang},{onConflict:'endpoint'})}catch(e){}}
async function pushUnsub(){try{if(!('serviceWorker'in navigator))return;const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();if(!sub)return;if(SB&&UID!='local')await SB.from('push_subscriptions').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe()}catch(e){}}

// ---------- demo mode: try the app with sample profiles. Everything stays on this device under a separate "demo_" store;
//            it never signs in, never reads or writes the real database, and real accounts are untouched. ----------
const DM={
farmer:{e:'👨‍🌾',k:'dm_farmer',mode:'f',p:{name:'Ahmed Khan',village:'Chak 45',land:'12',mobile:'03000000001',dist:DIST0},
 fields:[{name:'Ghar wala khet',cur:'wheat',crop:'wheat',acres:5,d:[2.2,40]},{name:'Nehar wala khet',cur:'barseem',crop:'sarson',acres:4,d:[4.5,130]},{name:'Purana bagh',cur:null,crop:null,acres:3,d:[6,250],old:1}]},
machine:{e:'🚜',k:'dm_machine',mode:'p',p:{name:'Riaz Harvester',village:'Gujar Khan',land:'',mobile:'03000000002',dist:DIST0},pp:{type:'m',svc:{harvester:{u:'acre',r:4500},tractor:{u:'hour',r:1500}},vno:'RWP-2231',team:2}},
truck:{e:'🚚',k:'dm_truck',mode:'p',p:{name:'Khan Goods Transport',village:'Taxila',land:'',mobile:'03000000003',dist:DIST0},pp:{type:'t',svc:{mazda:{u:'trip',r:6000},truck:{u:'trip',r:12000}},vno:'LES-7788',team:1}},
workers:{e:'👷',k:'dm_workers',mode:'p',p:{name:'Usman Team',village:'Kallar Syedan',land:'',mobile:'03000000004',dist:DIST0},pp:{type:'w',svc:{katai:{u:'day',r:1500},chunai:{u:'day',r:1000}},vno:'',team:6}}};
function seedDemo(k){const d=DM[k];if(!d)return;const P='demo_',put=(x,v)=>localStorage.setItem(P+x,typeof v=='string'?v:JSON.stringify(v)),c=DIST[DIST0],base=[c.lat,c.lon],t=Date.now(),se=nowSeason();
Object.keys(localStorage).filter(x=>x.startsWith(P)).forEach(x=>localStorage.removeItem(x));
put('g_profile',d.p);put('g_auth','1');put('g_mode',d.mode);
if(d.fields){const fs=d.fields.map((f,i)=>({id:uuid(),name:f.name,cur:f.cur,crop:f.crop,acres:f.acres,costs:{},season:f.old?(se=='r'?'k':'r'):se,pin:offset(base,f.d[0],f.d[1]),dist:DIST0,ts:t-(3-i)*864e5,up:t}));put('g_fields',fs);put('g_fid',fs[0].id);put('g_pin',fs[0].pin);
 [['Ali Tractor','tractor',3,1500,fs[0]],['Bilal Harvester','harvester',4,4500,fs[0]],['Shahzore Transport','shahzore',1,3000,fs[1]]].forEach(([n,sv,q,r,f],i)=>{const ts=t-(20+i*9)*864e5,id='GR-'+String(ts).slice(-5),dt=iso(new Date(ts));put('g_b_'+id,{id,ts,n,pid:'demo'+i,date:dt,time:'09',q:qtx(SDEF[sv][0],q),hrs:q,place:d.p.village,total:q*r,route:'',vno:'',fld:f.id,fname:f.name})})}
if(d.pp){put('g_pp',{...d.pp,name:d.p.name,photo:'',vimg:'',area:{lat:base[0],lon:base[1],r:25},avail:1,avDay:today(),ver:1,rt:4.7,jobs:23})}
localStorage.setItem('nx_demo',k);localStorage.setItem('nx_seen','1');localStorage.setItem('nx_langset','1')}
OVX.demo=()=>`<div class=ov data-a=close><div class="sh dms" data-a=nop role=dialog><b class=cft>🧪 ${T('dm_t')}</b><p class=mut>${T('dm_sub')}</p>${Object.entries(DM).map(([k,d])=>`<button class="dmp rp ${localStorage.getItem('nx_demo')==k?'on':''}" data-a=demopick data-v=${k}><i>${d.e}</i><span><b>${esc(d.p.name)}</b><small>${T(d.k)}</small></span>${ic('back','fwd')}</button>`).join('')}<div class="al sm">🔒 ${T('dm_safe')}</div></div></div>`;
Object.assign(A,{
demo(){S.ov='demo';sfx('open');ovR()},
demopick(d){if(!DM[d.v])return;stopSpeak();seedDemo(d.v);location.reload()},
demoexit(){Object.keys(localStorage).filter(x=>x.startsWith('demo_')).forEach(x=>localStorage.removeItem(x));localStorage.removeItem('nx_demo');location.reload()}});
function demoBar(){const k=localStorage.getItem('nx_demo'),d=DM[k];return`<div class=dmbar role=note><span>🧪 ${T('dm_bar')}${d?` · ${esc(d.p.name)}`:''}</span><button class=rp data-a=demo>${T('dm_sw_s')}</button><button class=rp data-a=demoexit>${T('dm_exit_s')}</button></div>`}

// ---------- after start ----------
function afterStart(){if(S.auth&&!KP&&'Notification'in window&&Notification.permission=='granted')pushSub();
if(KP){const k=localStorage.getItem('nx_demo'),d=DM[k];if(d&&S.scr=='home'&&!sessionStorage.getItem('nx_dmw')){sessionStorage.setItem('nx_dmw','1');toast(T('dm_hi',d.p.name),'ok')}}
navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{const m=e.data||{};if(m.type=='push'&&typeof rqLoad=='function')rqLoad()})}
