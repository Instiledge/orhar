import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';

const require=createRequire(import.meta.url), root=resolve(import.meta.dirname,'..');
const axeSource=readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const base=process.env.ORHAR_TEST_URL || 'http://127.0.0.1:8102';
const server=process.env.ORHAR_TEST_URL?null:spawn(process.execPath,['scripts/serve-local.mjs'],{cwd:root,env:{...process.env,ORHAR_PREVIEW_PORT:'8102'},stdio:'pipe'});
const output=resolve(root,'test-results');mkdirSync(output,{recursive:true});
const languages=['en','fr','es','de','it','pt','pl'];
const pageTypes=['','bible','quest','tts','app','videos','preview','appdemo','actuality'];
const utilities=['contact','privacy','terms','licenses','delete-account','voice-credits'];
const interactionsOnly=process.argv.includes('--interactions-only');
const jobs=[];
for(const language of languages)for(const mode of ['light','dark']){
  for(const type of pageTypes)jobs.push({path:`/${language}/${type}`,language,mode,width:mode==='light'?390:1440});
  for(const path of utilities)jobs.push({path:`/${path}`,language,mode,width:mode==='light'?390:1440});
  for(const type of ['','bible','quest','tts'])jobs.push({path:`/${language}/${type}`,language,mode,width:mode==='light'?1440:390});
}
if(interactionsOnly)jobs.length=0;
const results=[];let browser;
try{
  for(let attempt=0;;attempt++){
    try{if((await fetch(base+'/fr/')).ok)break;}catch{}
    if(attempt===40)throw Error('Local preview did not start');
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  browser=await chromium.launch({headless:true});
  async function worker(){
    while(jobs.length){
      const job=jobs.shift();
      const context=await browser.newContext({viewport:{width:job.width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
      // Isolate layout from analytics, CAPTCHA, YouTube, fonts and other third parties.
      // Forms are never submitted in this audit.
      await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin&&route.request().method()==='GET'?route.continue():route.abort());
      await context.addInitScript(({language,mode})=>{localStorage.setItem('orhar_lang',language);localStorage.setItem('orhar_theme_mode',mode);},job);
      const page=await context.newPage(), errors=[], failed=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)failed.push({url:response.url(),status:response.status()});});
      try{
        const response=await page.goto(base+job.path,{waitUntil:'load'});assert.equal(response.status(),200);
        await page.waitForFunction(language=>document.documentElement.lang===language,job.language);
        await page.locator('.site-footer .footer-grid').waitFor();
        await page.waitForTimeout(150);
        await page.addScriptTag({content:axeSource});
        const audit=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
        const state=await page.evaluate(()=>({
          overflow:document.documentElement.scrollWidth>innerWidth+1,
          theme:document.documentElement.dataset.theme,
          videos:[...document.querySelectorAll('video')].map(v=>({autoplay:v.autoplay,paused:v.paused,controls:v.controls,preload:v.preload})),
          select:[...document.querySelectorAll('select')].filter(s=>!s.getAttribute('aria-label')&&!s.labels?.length).length
        }));
        assert(!state.overflow,'Horizontal overflow');assert.equal(state.theme,job.mode);
        assert.equal(state.select,0,'Every select needs an accessible label');
        for(const video of state.videos){assert(!video.autoplay&&video.paused&&video.controls,'Videos must wait for user input and expose playback controls');assert.equal(video.preload,'none');}
        assert.deepEqual(errors,[],'JavaScript errors');assert.deepEqual(failed,[],'Missing local resources');
        results.push({...job,violations:audit.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
        if(job.language==='fr'&&['/fr/','/fr/bible','/fr/quest','/fr/tts'].includes(job.path))await page.screenshot({path:resolve(output,`${job.path.split('/').filter(Boolean).join('-')}-${job.mode}-${job.width}.png`)});
      }catch(error){results.push({...job,error:String(error)});}
      await context.close();
      if(results.length%28===0)console.log(`Browser checks: ${results.length} views`);
    }
  }
  await Promise.all(Array.from({length:4},()=>worker()));

  if(!interactionsOnly)writeFileSync(resolve(output,'browser-report.json'),JSON.stringify({views:results.length,results},null,2)+'\n');
  const pageFailures=results.filter(result=>result.error||result.violations?.length);
  assert.equal(pageFailures.length,0,JSON.stringify(pageFailures,null,2));

  // Keyboard interactions and in-place translation of utility controls.
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  const page=await context.newPage();await page.goto(base+'/fr/');
  await page.keyboard.press('Tab');assert(await page.locator('.skip-link').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#main');
  const menu=page.locator('[data-menu]');if(await menu.count()){await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');}
  const apps=page.locator('[data-app-menu] summary');await apps.click();await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-app-menu]').getAttribute('open'),null);
  await page.locator('[data-language]').selectOption('de');await page.waitForURL('**/de/');
  assert.equal(await page.locator('html').getAttribute('lang'),'de');
  await page.locator('[data-mode-toggle]').click();const theme=await page.locator('html').getAttribute('data-theme');await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  await page.goto(base+'/contact');await page.locator('#langSwitch').selectOption('pl');
  await page.waitForFunction(()=>document.querySelector('#langSwitch').getAttribute('aria-label')==='Język');
  assert((await page.locator('[data-mode-toggle]').getAttribute('aria-label')).includes('tryb'));
  await page.goto(base+'/fr/appdemo');const description=page.locator('.spiritual-book-description:visible').first();await description.focus();assert(await description.evaluate(el=>document.activeElement===el));
  // Capture newsletter requests locally: no subscription reaches Firebase.
  const submissions=[];
  await context.route('**/subscribeNewsletter',async route=>{
    if(route.request().method()==='POST')submissions.push(route.request().postDataJSON());
    await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'});
  });
  for(const language of languages){
    await page.goto(`${base}/${language}/?app=orhar-tts#newsletter`);
    assert.equal(await page.locator('.home-newsletter-form select[name=app]').inputValue(),'orhar-tts');
    await page.evaluate(()=>{const form=document.querySelector('.home-newsletter-form');form.dataset.tsReady='1';form.dataset.tsToken='local-test-only';});
    await page.locator('.home-newsletter-form select[name=platform]').selectOption('ios');
    await page.locator('.home-newsletter-form input[name=email]').fill('local-test@example.invalid');
    await page.locator('.home-newsletter-form button[type=submit]').click();
    await page.locator('.newsletter-success').waitFor();
    assert.equal(submissions.at(-1).language,language);assert.equal(submissions.at(-1).source,'web:orhar-tts:ios');
  }
  assert.equal(submissions.length,7);
  await context.close();

  // Actual service worker installation, without reloading the current page.
  const offlineContext=await browser.newContext({serviceWorkers:'allow'});
  await offlineContext.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  const offlinePage=await offlineContext.newPage();let navigations=0;
  offlinePage.on('framenavigated',frame=>{if(frame===offlinePage.mainFrame())navigations++;});
  await offlinePage.goto(base+'/fr/');
  await offlinePage.waitForFunction(async()=>Boolean((await navigator.serviceWorker.getRegistration())?.active));
  await offlinePage.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  assert.equal(navigations,1,'Worker activation must not reload the visitor’s page');
  const cache=await offlinePage.evaluate(async()=>{const name=(await caches.keys()).find(n=>n.startsWith('orhar-cache-'));const entries=await (await caches.open(name)).keys();return entries.map(e=>e.url);});
  assert.equal(cache.length,5,'First visit must not prefetch all languages');
  await offlinePage.goto(base+'/fr/quest');await offlinePage.waitForTimeout(100);
  await offlineContext.setOffline(true);await offlinePage.reload({waitUntil:'domcontentloaded'});
  assert.equal(await offlinePage.locator('h1').textContent(),'Orhar Quest');
  const unavailable=await offlinePage.goto(base+'/pl/not-visited');assert.equal(unavailable.status(),503);
  assert.equal(await offlinePage.locator('html').getAttribute('lang'),'pl');
  await offlineContext.close();

  const failures=results.filter(result=>result.error||result.violations?.length);
  if(!interactionsOnly)writeFileSync(resolve(output,'browser-report.json'),JSON.stringify({views:results.length,failures:failures.length,results},null,2)+'\n');
  writeFileSync(resolve(output,'interaction-report.json'),JSON.stringify({release:JSON.parse(readFileSync(resolve(root,'asset-release.json'),'utf8')).release,keyboard:true,languageSwitch:true,themePersistence:true,newsletterMockedLanguages:7,workerInstallWithoutReload:true,offlineVisitedPage:true,offlineTranslatedFallback:true},null,2)+'\n');
  assert.equal(failures.length,0,JSON.stringify(failures,null,2));
  console.log(interactionsOnly ? 'Interaction checks passed: keyboard, language/theme switching, 7 locally mocked newsletter submissions, worker installation and offline browsing.' : `Browser checks passed: ${results.length} views, 7 languages, both themes, mobile/desktop, keyboard, video and offline checks. Third-party services isolated; no forms sent.`);
}finally{await browser?.close();server?.kill();}
