'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const{chromium}=require('playwright');
const site=path.resolve(process.argv[2]||'_site');
function serve(){return new Promise(resolve=>{const server=http.createServer((request,response)=>{let pathname='/';try{pathname=decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname)}catch{}let file=path.join(site,pathname.replace(/^\/+/,''));if(pathname.endsWith('/'))file=path.join(file,'index.html');fs.readFile(file,(error,data)=>{if(error){response.writeHead(404);response.end();return}const type={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}[path.extname(file)]||'application/octet-stream';response.writeHead(200,{'content-type':type,'cache-control':'no-store'});response.end(data)})});server.listen(0,'127.0.0.1',()=>resolve({server,origin:`http://127.0.0.1:${server.address().port}`}))})}
async function main(){
  const{server,origin}=await serve();let browser;
  try{
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'America/New_York',serviceWorkers:'block'}),page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(`pageerror: ${error.stack||error.message}`));
    page.on('console',message=>{if(message.type()==='error'&&!/Service Worker registration blocked by Playwright/i.test(message.text()))errors.push(`console: ${message.text()}`)});
    await page.addInitScript(()=>{const now=Date.now();localStorage.setItem('pacefoldOnboardedV15','1');localStorage.setItem('pacefoldSetupDismissedV15','1');localStorage.setItem('pacefoldPrefsV15',JSON.stringify({profile:'original',rhythmDiscretion:'neutral',timeZone:'America/New_York',method:'15',asr:'standard',showSeconds:true,timeFormat:'12',workHours:'00:00-23:59',workDays:[0,1,2,3,4,5,6],notifications:false,quietMode:false,weatherEnabled:false,waterTarget:24,waterStep:2,waterOz:0,waterLastAt:now-20*60000,waterCadence:15,gazeLastCompleted:now,eyeCadence:30,bodyLastCompleted:now,bodyCadence:45,noteCategories:['Note','Follow-up']}))});
    await page.goto(`${origin}/app/`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__PACEFOLD__?.version==='32.1.0');await page.waitForTimeout(500);
    const state=await page.evaluate(()=>{const cover=document.getElementById('pace-cover'),root=getComputedStyle(document.documentElement).getPropertyValue('--home-image'),background=getComputedStyle(cover,'::before').backgroundImage,utility=document.querySelector('.home-utility'),sound=getComputedStyle(document.getElementById('sound-bar')),music=document.getElementById('cover-music-open'),stage=document.getElementById('stage');return{ready:document.documentElement.classList.contains('ready'),version:window.__PACEFOLD__?.version||'',cover:document.documentElement.dataset.cover||'',coverVisible:getComputedStyle(cover).visibility==='visible'&&Number(getComputedStyle(cover).opacity)>.99,photo:cover?.dataset.photo||'',root,background,stageInert:stage?.inert===true,utilityInCover:Boolean(utility?.closest('.pace-cover')),utilityVisible:Boolean(utility?.offsetWidth&&utility?.offsetHeight),musicInCover:Boolean(music?.parentElement===cover),musicVisible:Boolean(music?.offsetWidth&&music?.offsetHeight),soundSuppressed:sound.display==='none'}});
    const selected=state.root.includes('daily-image.jpg')?'daily-image.jpg':'homepage-default.jpg';
    if(!state.ready||state.cover!=='on'||!state.coverVisible||state.photo!=='loaded'||!state.background.includes(selected)||!state.stageInert||!state.utilityInCover||!state.utilityVisible||!state.musicInCover||!state.musicVisible||!state.soundSuppressed||errors.length){console.error(JSON.stringify({state,errors},null,2));process.exitCode=1}
    else{
      await page.click('#cover-peel');await page.waitForFunction(()=>document.documentElement.dataset.cover==='peeled');
      const opened=await page.evaluate(()=>({coverHidden:getComputedStyle(document.getElementById('pace-cover')).display==='none',stageActive:document.getElementById('stage')?.inert===false,clockVisible:Boolean(document.querySelector('.dial-wrap')?.offsetWidth&&document.querySelector('.dial-wrap')?.offsetHeight)}));
      if(!opened.coverHidden||!opened.stageActive||!opened.clockVisible){console.error(JSON.stringify({state,opened},null,2));process.exitCode=1}else console.log(JSON.stringify({state,opened}));
    }
    await context.close();
  }finally{if(browser)await browser.close();server.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1});
