'use strict';
// The simple clock: choosing it, what it shows, and moving between it and the full clock.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const{chromium}=require('playwright');
const site=path.resolve(process.argv[2]||'_site'),output=process.argv[3]?path.resolve(process.argv[3]):'';
if(output)fs.mkdirSync(output,{recursive:true});
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const serve=()=>new Promise(resolve=>{const server=http.createServer((request,response)=>{const pathname=decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname),file=path.join(site,pathname.endsWith('/')?`${pathname}index.html`:pathname);fs.readFile(file,(error,data)=>{if(error){response.writeHead(404);response.end();return}response.writeHead(200,{'content-type':TYPES[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});response.end(data)})});server.listen(0,'127.0.0.1',()=>resolve({server,origin:`http://127.0.0.1:${server.address().port}`}))});
const check=(ok,message,detail)=>{if(!ok)throw new Error(`${message} ${JSON.stringify(detail??'')}`)};
const base={profile:'muslim',rhythmDiscretion:'names',timeZone:'America/New_York',locationSet:true,locationLabel:'New York',lat:40.7128,lng:-74.006,method:'15',asr:'standard',workHours:'08:30-16:30',workDays:[1,2,3,4,5],weatherEnabled:false,simpleWater:false};

async function main(){
  const{server,origin}=await serve(),browser=await chromium.launch(),errors=[];
  const open=async({prefs,mode,at='2026-06-10T15:00:00Z',width=1280,height=800,colorScheme='light',serviceWorkers='block',url='/app/'}={})=>{
    const context=await browser.newContext({viewport:{width,height},timezoneId:'America/New_York',colorScheme,serviceWorkers}),page=await context.newPage(),loaded=[];
    page.on('pageerror',error=>errors.push(error.stack||error.message));
    page.on('console',message=>{if(message.type()==='error'&&!/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(message.text()))errors.push(message.text())});
    page.on('response',response=>loaded.push(response.url().replace(origin,'')));
    if(at)await page.clock.install({time:new Date(at)});
    await page.addInitScript(({prefs,mode})=>{if(sessionStorage.seeded)return;sessionStorage.seeded='1';if(prefs)localStorage.setItem('pacefoldPrefsV15',JSON.stringify(prefs));if(mode)localStorage.setItem('pacefold.mode',mode)},{prefs,mode});
    await page.goto(origin+url,{waitUntil:'load'});
    return{context,page,loaded,line:()=>page.locator('#next-text').textContent(),stored:key=>page.evaluate(name=>JSON.parse(localStorage.getItem(name)||'null'),key)};
  };
  const shot=async(page,name)=>{if(output)await page.screenshot({path:path.join(output,`${name}.png`)})};

  const tests={
    async 'a newcomer chooses, and the choice sticks'(){
      const t=await open();await t.page.waitForURL(/simple\.html/);
      await t.page.locator('#choose-title').waitFor();check(await t.page.locator('#clock').isHidden(),'The clock showed before a choice');await shot(t.page,'choose');
      await t.page.click('#choose-simple');check(/^Midday pause in 1h 30m$/.test(await t.line()),'Wrong next moment',await t.line());
      await t.page.goto(`${origin}/app/`);await t.page.waitForURL(/simple\.html$/);await t.page.locator('#next').waitFor();
      check(await t.page.locator('#choose').isHidden(),'Asked twice');await t.context.close();
    },
    async 'someone who already uses the full clock stays there'(){
      const t=await open({prefs:{...base,weatherEnabled:false},at:null});await t.page.waitForFunction(()=>window.__PACEFOLD__);
      check(/\/app\/$/.test(t.page.url()),'Moved an existing user',t.page.url());
      await t.page.evaluate(()=>{window.__PACEFOLD__.go('settings')});await t.page.evaluate(()=>document.getElementById('simple-clock-button').click());
      await t.page.waitForURL(/simple\.html/);await t.page.locator('#next').waitFor();
      await t.page.click('#full-button');await t.page.waitForFunction(()=>window.__PACEFOLD__);check((await t.page.evaluate(()=>localStorage.getItem('pacefold.mode')))==='full','Full was not remembered');
      await t.page.evaluate(()=>localStorage.setItem('pacefold.mode','simple'));await t.page.goto(`${origin}/app/?mode=now`);await t.page.waitForFunction(()=>window.__PACEFOLD__);await t.context.close();
    },
    async 'prayer: counts down, comes due, is done once'(){
      const t=await open({prefs:base,mode:'simple',url:'/app/simple.html'}),before=await t.line();check(/^Dhuhr in \d+h \d+m$/.test(before),'Wrong next prayer',before);
      check(t.loaded.every(url=>!/pacefold\.(css|mjs)|homepage-default|daily-image/.test(url)),'Simple loaded parts of the full clock',t.loaded);await shot(t.page,'simple');
      await t.page.clock.fastForward('02:05:00');await t.page.waitForTimeout(100);const due=await t.line();check(/^Dhuhr (now|\d+ min ago)$/.test(due),'Dhuhr did not come due',due);
      check(await t.page.title()==='Clock · 1','The title does not show a waiting moment');await shot(t.page,'due');
      await t.page.click('#next');check(/^Asr in /.test(await t.line()),'Done did not move on',await t.line());
      check(Object.keys((await t.stored('pacefold.cues.v1')).ack).some(key=>key.endsWith(':dhuhr')),'Done was not saved for the full clock');
      check(Object.values((await t.stored('pacefold.dayflow.v1')).days)[0].events.at(-1).label==='Dhuhr kept','Done is missing from the day log');
      await t.page.reload();await t.page.locator('#next').waitFor();check(/^Asr in /.test(await t.line()),'Done was forgotten',await t.line());await t.context.close();
    },
    async 'hidden names appear for a moment when asked'(){
      const t=await open({prefs:{...base,rhythmDiscretion:'neutral'},mode:'simple'});check(/^Next in /.test(await t.line()),'A hidden name showed',await t.line());
      await t.page.click('#next');check(/^Dhuhr in /.test(await t.line()),'The name did not appear');await t.page.clock.fastForward(6100);check(/^Next in /.test(await t.line()),'The name stayed');await t.context.close();
    },
    async 'water: due in working hours, logged with one click, fades if ignored'(){
      const t=await open({prefs:{...base,profile:'everyday',simpleWater:true,waterDate:'2026-06-10',waterOz:4,waterLastAt:Date.parse('2026-06-10T14:14:00Z')},mode:'simple'});
      check(await t.line()==='Time for water','Water did not come due',await t.line());await t.page.click('#next');
      const prefs=await t.stored('pacefoldPrefsV15');check(prefs.waterOz===6&&prefs.profile==='everyday','Water was not logged',prefs.waterOz);check(!/water/.test(await t.line()),'Water stayed');
      await t.page.clock.fastForward('00:45:30');check(await t.line()==='Time for water','The next round did not come',await t.line());await t.page.clock.fastForward('00:11:00');check(!/water/.test(await t.line()),'Ignored water did not fade',await t.line());await t.context.close();
    },
    async 'timer: type a number and press Enter'(){
      const t=await open({prefs:base,mode:'simple'});await t.page.keyboard.type('30');await t.page.keyboard.press('Enter');
      check(await t.line()==='Timer, 30 min left','The timer did not start',await t.line());await t.page.clock.fastForward('00:10:00');check(await t.line()==='Timer, 20 min left','The timer is wrong',await t.line());
      await t.page.reload();await t.page.locator('#next').waitFor();check(/^Timer, 20 min/.test(await t.line()),'A reload lost the timer');await t.page.clock.fastForward('00:20:02');check(await t.line()==='Timer done','The timer did not finish',await t.line());
      await t.page.click('#next');check(/^Dhuhr in/.test(await t.line()),'The finished timer stayed');
      await t.page.click('#timer-button');await t.page.keyboard.type('5');await t.page.keyboard.press('Enter');await t.page.click('#timer-button');check(/^Dhuhr in/.test(await t.line()),'Stop did not stop the timer');await t.context.close();
    },
    async 'settings: a city turns on prayer times'(){
      const t=await open({mode:'simple',width:390,height:844,colorScheme:'dark'});await shot(t.page,'phone');
      await t.page.route(/geocoding-api\.open-meteo\.com/,route=>route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:[{name:'Oslo',admin1:'Oslo',country:'Norway',latitude:59.91,longitude:10.75,timezone:'Europe/Oslo'}]})}));
      await t.page.click('#settings-button');await t.page.selectOption('#profile','muslim');check(/Choose a city/.test(await t.page.locator('#profile-note').textContent()),'No hint about the city');
      await t.page.fill('#city','Oslo');await t.page.keyboard.press('Enter');await t.page.locator('#city-results button').click();await shot(t.page,'settings');
      const prefs=await t.stored('pacefoldPrefsV15');check(prefs.locationSet&&prefs.timeZone==='Europe/Oslo'&&prefs.lat===59.91,'The city was not saved',prefs);
      await t.page.click('#settings-close');check(/^Asr in |^Maghrib in /.test(await t.line()),'Prayer times did not start',await t.line());
      check(await t.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'The phone page scrolls sideways');await t.context.close();
    },
    async 'works offline, and each page keeps its own copy'(){
      const t=await open({prefs:base,mode:'simple',at:null,serviceWorkers:'allow'});await t.page.evaluate(()=>navigator.serviceWorker.ready);await t.page.waitForFunction(()=>navigator.serviceWorker.controller);
      await t.page.reload();await t.context.setOffline(true);await t.page.goto(`${origin}/app/`);await t.page.waitForURL(/simple\.html/);await t.page.locator('#next').waitFor();
      await t.page.goto(`${origin}/app/?mode=now`);await t.page.waitForFunction(()=>window.__PACEFOLD__);await t.context.close();
    }
  };
  let failed=0;
  try{
    const queue=Object.entries(tests);
    await Promise.all([0,1,2].map(async()=>{while(queue.length){const[name,run]=queue.shift();try{await run();console.log(`PASS ${name}`)}catch(error){failed+=1;console.error(`FAIL ${name}: ${error.message}`)}}}));
  }finally{await browser.close();server.close()}
  if(errors.length){failed+=1;console.error(errors.join('\n'))}
  if(failed)process.exitCode=1;
}
main().catch(error=>{console.error(error);process.exitCode=1});
