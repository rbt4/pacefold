import{KEYS as CORE_KEYS,migratePrefs,parseJson,cleanText,zoneParts,zonedDate,dateKey,scheduleState,workRange,normalizeLog}from'../app/core.mjs';
import{installCueStore}from'./cue-store.js';

// The simple clock: the time and the next thing. It shares settings, the day log
// and finished reminders with the full clock, and loads nothing else from it.
const KEYS={...CORE_KEYS,cueState:'pacefold.cues.v1'};
const TIMER_KEY='pacefold.simple.timer.v1';
const MINUTE=60000,NEVER=1e12;
const root=document.documentElement,id=value=>document.getElementById(value);
const read=(key,fallback)=>{try{return parseJson(localStorage.getItem(key),fallback)}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,typeof value==='string'?value:JSON.stringify(value))}catch{}};

const firstVisit=!localStorage.getItem(KEYS.mode)&&localStorage.getItem(KEYS.prefs)===null&&!new URLSearchParams(location.search).has('simple');
const ctx={KEYS,zoneParts,zonedDate,workRange};
ctx.loadPrefs=()=>{
  const raw=read(KEYS.prefs,null);
  ctx.prefs=migratePrefs(raw||{});
  if(!['names','neutral','hidden'].includes(ctx.prefs.rhythmDiscretion))ctx.prefs.rhythmDiscretion=raw?'neutral':'names';
};
ctx.loadPrefs();
const cues=read(KEYS.cueState,{});
ctx.cueState={v:1,ack:cues?.ack||{},notified:cues?.notified||{},snoozeUntil:Number(cues?.snoozeUntil)||0,snoozed:cues?.snoozed||{}};
ctx.savePrefs=patch=>{ctx.loadPrefs();ctx.prefs={...migratePrefs({...ctx.prefs,...patch}),v:1};write(KEYS.prefs,ctx.prefs);refresh()};
ctx.todayKey=(date=new Date())=>dateKey(date,ctx.prefs.timeZone);
ctx.getSchedule=(now=new Date())=>scheduleState(now,ctx.prefs);
ctx.formatTime=date=>new Intl.DateTimeFormat(undefined,{timeZone:ctx.prefs.timeZone,hour:'numeric',minute:'2-digit',hour12:ctx.prefs.timeFormat!=='24'}).format(date);
ctx.rhythmMode=()=>ctx.prefs.rhythmDiscretion;
installCueStore(ctx);

const timer=()=>{const value=read(TIMER_KEY,null),start=Number(value?.start)||0,duration=Number(value?.duration)||0;return start&&duration?{start,duration,end:start+duration,key:`prep:${start}`}:null};
const waterOn=()=>ctx.prefs.simpleWater!==false;
// The background badge must only count what this clock can show.
const writeMirror=ctx.writeCueMirror;
ctx.writeCueMirror=value=>{
  const running=timer();
  return writeMirror({...value,notifications:false,eyes:{...value.eyes,cadence:NEVER},move:{...value.move,cadence:NEVER},water:waterOn()?value.water:{...value.water,cadence:NEVER},
    timers:running?{prep:{start:running.start,duration:running.duration,label:'Timer done',detail:'',priority:90}}:{}});
};

const addMoment=(type,label,detail,meta={})=>{
  const at=Date.now(),log=normalizeLog(read(KEYS.log,{})),key=ctx.todayKey(),day=log.days[key]&&typeof log.days[key]==='object'?log.days[key]:{date:key,createdAt:new Date(at).toISOString()};
  day.events=[...(Array.isArray(day.events)?day.events:[]),{id:`${type}-${at.toString(36)}`,source:type,type,label,detail,start:at,end:at,meta}].slice(-600);
  log.days[key]=day;log.v=1;write(KEYS.log,log);
};

// One thing at a time: whatever is due now, otherwise whatever comes first.
function dueNow(now){
  const at=now.getTime(),acked=key=>Boolean(ctx.cueState.ack[key]);
  const running=timer();
  if(running&&at>=running.end&&at-running.end<60*MINUTE&&!acked(running.key))return{source:'timer',key:running.key,label:'Timer done'};
  if(at<ctx.cueState.snoozeUntil)return null;
  for(const item of ctx.getSchedule(now).today){
    const minutes=(at-item.date)/MINUTE,key=`prayer:${ctx.todayKey(item.date)}:${item.id}`;
    if(item.alert&&minutes>=0&&minutes<=20&&!acked(key))return{source:'prayer',key,label:item.label,date:item.date};
  }
  if(!waterOn())return null;
  const today=ctx.todayKey(now),range=workRange(ctx.prefs,now),part=zoneParts(now,ctx.prefs.timeZone),hour=part.hour+part.minute/60;
  if(!range.activeDay||hour<range.start||hour>range.end)return null;
  const fresh=ctx.prefs.waterDate!==today,start=zonedDate(part.year,part.month,part.day,range.start,ctx.prefs.timeZone).getTime();
  if(!fresh&&ctx.prefs.waterOz>=ctx.prefs.waterTarget)return null;
  const cadence=ctx.prefs.waterCadence*MINUTE,since=at-Math.max(start,fresh?0:Number(ctx.prefs.waterLastAt)||0),round=Math.floor(since/cadence);
  // Ignored, it fades after ten minutes and waits for the next round.
  return round>=1&&since-round*cadence<10*MINUTE?{source:'water',key:`water:${today}:${round}`,label:'Time for water'}:null;
}

const lasting=ms=>{const minutes=Math.max(1,Math.ceil(ms/MINUTE));if(minutes<60)return`${minutes} min`;const rest=minutes%60;return`${Math.floor(minutes/60)}h${rest?` ${rest}m`:''}`};
let revealUntil=0,current=null,announced='';
const named=()=>ctx.rhythmMode()==='names'||Date.now()<revealUntil;

function favicon(color){
  const part=zoneParts(new Date(),ctx.prefs.timeZone),point=(angle,length)=>{const r=(angle-90)*Math.PI/180;return`${(32+Math.cos(r)*length).toFixed(1)} ${(32+Math.sin(r)*length).toFixed(1)}`};
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="5" y="5" width="54" height="54" rx="18" fill="${color||'#173f45'}"/><path d="M32 32L${point((part.hour%12)*30+part.minute/2,10)}M32 32L${point(part.minute*6,17)}" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
  id('app-favicon').href=`data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function render(now=new Date()){
  const parts=new Intl.DateTimeFormat(undefined,{timeZone:ctx.prefs.timeZone,hour:'numeric',minute:'2-digit',hour12:ctx.prefs.timeFormat!=='24'}).formatToParts(now);
  id('time-main').textContent=parts.filter(part=>['hour','minute'].includes(part.type)).map(part=>part.value).join(':');
  id('period').textContent=parts.find(part=>part.type==='dayPeriod')?.value||'';
  current=dueNow(now);
  const running=timer(),active=running&&running.end>now?running:null,next=ctx.getSchedule(now).next,hidden=ctx.rhythmMode()==='hidden';
  let text='',hint='',near=0;
  if(current){
    const minutes=current.date?Math.floor((now-current.date)/MINUTE):0;
    text=current.source==='prayer'?`${named()?current.label:'Moment'} ${minutes<1?'now':`${minutes} min ago`}`:current.label;
    hint='Tap when done';near=1;
  }else if(active&&(!next||hidden||active.end<=next.date.getTime()))text=`Timer, ${lasting(active.end-now)} left`;
  else if(next&&!hidden){
    const left=next.date-now;text=`${named()?next.label:'Next'} in ${lasting(left)}`;near=Math.max(0,1-left/(15*MINUTE))*.8;
  }
  id('next-text').textContent=text;id('next-hint').textContent=hint;id('next').hidden=!text;
  id('timer-button').textContent=active?'Stop timer':'Timer';
  if(current)root.dataset.due=current.source;else delete root.dataset.due;
  root.style.setProperty('--near',near.toFixed(2));
  const key=current?.key||'';
  if(key!==announced){announced=key;id('live').textContent=key?text:''}
  document.title=current?'Clock · 1':'Clock';
  favicon(current?(current.source==='water'?'#2f7da3':'#b4651d'):'');
  badge(current?1:0);
}
function badge(count){
  const installed=matchMedia('(display-mode: standalone)').matches||Boolean(navigator.windowControlsOverlay?.visible);
  try{navigator.serviceWorker?.controller?.postMessage({type:'CLOCK_BADGE',count,installed});if(installed)(count?navigator.setAppBadge?.(count):navigator.clearAppBadge?.())?.catch?.(()=>{})}catch{}
}
function refresh(){render();ctx.syncCueMirror()}

function finish(cue,{log=true}={}){
  if(!cue)return;
  if(cue.source==='water'){
    ctx.loadPrefs();
    const today=ctx.todayKey(),before=ctx.prefs.waterDate===today?ctx.prefs.waterOz:0,value=Math.min(ctx.prefs.waterTarget,before+ctx.prefs.waterStep);
    addMoment('water','Water logged',`${value} of ${ctx.prefs.waterTarget} oz`,{total:value});
    ctx.cueState.ack[cue.key]=Date.now();ctx.persistCueState();
    ctx.savePrefs({waterOz:value,waterSips:value,waterLastAt:Date.now(),waterDate:today});return;
  }
  if(cue.source==='prayer'&&log)addMoment('moment',named()&&cue.label?`${cue.label} kept`:'Moment kept',cue.date?`Due ${ctx.formatTime(cue.date)}`:'');
  if(cue.source==='timer'||cue.source==='prep'){try{localStorage.removeItem(TIMER_KEY)}catch{}}
  ctx.cueState.ack[cue.key]=Date.now();ctx.persistCueState();refresh();
}

id('next').addEventListener('click',()=>{
  if(current){finish(current);return}
  if(ctx.rhythmMode()==='neutral'){revealUntil=Date.now()+6000;render();setTimeout(render,6050)}
});

// Timer: type a number and press Enter.
const form=id('timer-form'),input=id('timer-input');
const closeTimer=()=>{form.hidden=true;input.value='';id('timer-button').focus()};
const openTimer=(value='')=>{form.hidden=false;input.value=value;input.focus()};
form.addEventListener('submit',event=>{
  event.preventDefault();const minutes=Number(input.value||input.placeholder);
  if(!Number.isInteger(minutes)||minutes<1){input.select();return}
  write(TIMER_KEY,{start:Date.now(),duration:minutes*MINUTE});closeTimer();refresh();
});
input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'')});
input.addEventListener('keydown',event=>{if(event.key==='Escape')closeTimer()});
id('timer-button').addEventListener('click',()=>{
  const running=timer();
  if(running&&running.end>Date.now()){localStorage.removeItem(TIMER_KEY);refresh();return}
  if(form.hidden)openTimer();else closeTimer();
});
addEventListener('keydown',event=>{
  if(id('clock').hidden||id('settings').open||event.ctrlKey||event.metaKey||event.altKey||event.target===input||!/^[1-9]$/.test(event.key))return;
  event.preventDefault();openTimer(event.key);
});

const dialog=id('settings');
function renderSettings(){
  const prefs=ctx.prefs,prayer=['muslim','original'].includes(prefs.profile);
  id('profile').value=prefs.profile==='original'?'muslim':prefs.profile;
  id('method').value=prefs.method;id('asr').value=prefs.asr;id('prayer-options').hidden=!prayer;
  id('names').checked=prefs.rhythmDiscretion==='names';id('water').checked=waterOn();
  id('city-status').textContent=prefs.locationSet?`Using ${prefs.locationLabel}`:'';
  id('profile-note').textContent=prayer&&!prefs.locationSet?'Choose a city above to see prayer times.':prefs.profile==='custom'?'Edit your moments in the full clock’s settings.':'';
}
const change=patch=>{ctx.savePrefs(patch);renderSettings()};
id('settings-button').addEventListener('click',()=>{ctx.loadPrefs();renderSettings();dialog.showModal()});
id('settings-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
id('profile').addEventListener('change',event=>change({profile:event.target.value}));
id('method').addEventListener('change',event=>change({method:event.target.value}));
id('asr').addEventListener('change',event=>change({asr:event.target.value}));
id('names').addEventListener('change',event=>change({rhythmDiscretion:event.target.checked?'names':'neutral'}));
id('water').addEventListener('change',event=>change({simpleWater:event.target.checked}));
let search=0;
id('city-form').addEventListener('submit',async event=>{
  event.preventDefault();
  const results=id('city-results'),query=cleanText(id('city').value,80),run=search+=1;
  const say=text=>{const line=document.createElement('p');line.textContent=text;results.replaceChildren(line)};
  if(query.length<2){results.replaceChildren();return}
  say('Searching…');let rows;
  try{
    const response=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:query,count:'5',language:'en',format:'json'})}`,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error(String(response.status));rows=(await response.json()).results||[];
  }catch{if(run===search)say('City search is unavailable. Check your connection and try again.');return}
  if(run!==search)return;
  if(!rows.length){say('No matching city. Try a larger place nearby.');return}
  results.replaceChildren(...rows.map(row=>{
    const label=[row.name,row.admin1,row.country].filter((part,index,all)=>part&&all.indexOf(part)===index).join(', '),choice=document.createElement('button');
    choice.type='button';choice.textContent=label;
    choice.addEventListener('click',()=>{results.replaceChildren();id('city').value='';change({locationSet:true,lat:Number(row.latitude),lng:Number(row.longitude),locationLabel:label,timeZone:row.timezone||ctx.prefs.timeZone})});
    return choice;
  }));
});

const dark=matchMedia('(prefers-color-scheme: dark)');
const applyTheme=()=>{
  const theme=['light','dark'].includes(ctx.prefs.appearance)?ctx.prefs.appearance:dark.matches?'dark':'light';
  root.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#111916':'#f0ece3';
};
dark.addEventListener('change',applyTheme);applyTheme();

const openFull=()=>{write(KEYS.mode,'full');location.href='./'};
id('full-button').addEventListener('click',openFull);
id('choose-full').addEventListener('click',openFull);
id('choose-simple').addEventListener('click',()=>{id('choose').hidden=true;start();id('next').focus()});

let timerTick=0;
async function start(){
  write(KEYS.mode,'simple');id('clock').hidden=false;id('actions').hidden=false;render();
  await ctx.initCueStore();
  const query=new URLSearchParams(location.search);
  if(query.get('cueAction')==='snooze'){ctx.cueState.snoozeUntil=Date.now()+10*MINUTE;ctx.persistCueState()}
  if(query.get('cueAction')==='log')finish({source:query.get('cueSource')||'',key:query.get('cueKey')||''});
  if(location.search)history.replaceState(null,'',location.pathname);
  refresh();
  let seen=new Date().getMinutes();
  clearInterval(timerTick);
  timerTick=setInterval(()=>{const now=new Date(),running=timer();if(now.getMinutes()!==seen||(running&&!current&&now>=running.end)){seen=now.getMinutes();refresh()}},1000);
}
const catchUp=async()=>{if(document.hidden||id('clock').hidden)return;ctx.loadPrefs();applyTheme();await ctx.pullCueState();refresh()};
document.addEventListener('visibilitychange',catchUp);addEventListener('pageshow',event=>{if(event.persisted)void catchUp()});
addEventListener('storage',event=>{
  if(event.key===KEYS.cueState){const stored=read(KEYS.cueState,{});ctx.cueState.ack={...ctx.cueState.ack,...(stored?.ack||{})}}
  if([KEYS.prefs,KEYS.cueState,TIMER_KEY].includes(event.key)){ctx.loadPrefs();applyTheme();if(!id('clock').hidden)render()}
});
if('serviceWorker'in navigator){
  navigator.serviceWorker.addEventListener('message',event=>{if(event.data?.type==='PACEFOLD_LOG')finish({source:String(event.data.source||''),key:String(event.data.key||'')})});
  navigator.serviceWorker.register('../service-worker.js',{scope:'../'}).catch(error=>console.info('[Clock] offline copy unavailable',error?.name||error));
}
if(firstVisit)id('choose').hidden=false;else void start();
