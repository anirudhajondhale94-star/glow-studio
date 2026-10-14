// Real Chromium QA. Uses an existing Playwright install; no external messages.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 fs.mkdirSync('tests/screenshots',{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto('http://127.0.0.1:4173');assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);
 await page.locator('.hero-copy').evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
 await page.locator('.hero-visual img').evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
 assert.equal(await page.evaluate(()=>document.fonts.check('500 16px "Cormorant Garamond"')&&document.fonts.check('16px "DM Sans"')),true);
 const layouts=[];
 for(const width of [320,360,375,390,430,768,1024,1280,1440,1920]){
  await page.setViewportSize({width,height:1000});
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.evaluate(async()=>{for(const img of document.images){img.loading='eager';}await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{})));});
  const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>i.src&&(!i.complete||!i.naturalWidth)).map(i=>i.src),overflows:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).map(e=>e.className).slice(0,10)}));layouts.push(layout);
  assert.ok(layout.scroll<=width,JSON.stringify(layout));assert.equal(layout.broken.length,0);
  if([390,1440].includes(width)){await page.screenshot({animations:'disabled',path:`tests/screenshots/${width}-full.png`,fullPage:true});await page.screenshot({animations:'disabled',path:`tests/screenshots/${width}-hero.png`});await page.locator('.gallery').screenshot({animations:'disabled',style:'.header,.skip-link{visibility:hidden}',path:`tests/screenshots/${width}-gallery.png`});await page.locator('.occasion').screenshot({animations:'disabled',style:'.header,.skip-link{visibility:hidden}',path:`tests/screenshots/${width}-bridal.png`});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));}
 }
 console.log('PASS ten viewport overflow and image checks',JSON.stringify(layouts));
 const typeSizes=await page.evaluate(()=>Object.fromEntries(['body','.hero .intro','.button','.service-row h4','.service-row p','.service-price','.service-tabs button','.photo-label'].map(s=>[s,parseFloat(getComputedStyle(document.querySelector(s)).fontSize)])));
 assert.ok(typeSizes.body===18&&typeSizes['.hero .intro']>=19&&typeSizes['.button']===16&&typeSizes['.service-row p']===17&&typeSizes['.service-row h4']===20&&typeSizes['.service-price']===19&&typeSizes['.photo-label']>=14,JSON.stringify(typeSizes));
 console.log('PASS readable body and interface type',JSON.stringify(typeSizes));
 const contrasts=await page.evaluate(()=>{
  const rgb=c=>c.match(/[\d.]+/g).slice(0,3).map(Number);
  const lum=c=>rgb(c).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const bg=e=>{for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p).backgroundColor;if(c!=='rgba(0, 0, 0, 0)')return c;}return 'rgb(255,255,255)'};
  return {text:['body','.hero .intro','.eyebrow','.service-row p','.service-price','.service-book','.about-copy>p:not(.eyebrow)','.contact-note','.demo-details','.privacy-note','.button'].map(s=>{const e=document.querySelector(s);return {selector:s,ratio:ratio(getComputedStyle(e).color,bg(e))}}),boundaries:['#customer-name','.service-book'].map(s=>{const e=document.querySelector(s);return {selector:s,ratio:ratio(getComputedStyle(e).borderTopColor,bg(e))}})};
 });
 for(const c of contrasts.text)assert.ok(c.ratio>=4.5,JSON.stringify(c));for(const c of contrasts.boundaries)assert.ok(c.ratio>=3,JSON.stringify(c));
 console.log('PASS selected text contrast and control boundary checks');
 const resizeStyle=await page.addStyleTag({content:'html{font-size:200% !important}'});
 const resizeLayouts=[];
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const r=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));resizeLayouts.push(r);assert.ok(r.scroll<=width,JSON.stringify(r));}
 const resizedDialogs=[];
 for(const width of [320,390]){await page.setViewportSize({width,height:900});await page.locator('.hero-actions [data-book]').click();const r=await page.locator('#booking-dialog').evaluate(d=>({scroll:d.scrollWidth,width:d.clientWidth}));resizedDialogs.push({viewport:width,...r});assert.ok(r.scroll<=r.width,JSON.stringify(r));await page.locator('#booking-service').selectOption('hair-spa');await page.locator('#submit-booking').click();assert.match(await page.locator('#form-error').innerText(),/name/);await page.keyboard.press('Escape');}
 console.log('PASS 200% booking dialog reflow and validation',JSON.stringify(resizedDialogs));
 await resizeStyle.evaluate(e=>e.remove());
 console.log('PASS 200% text resizing at four widths',JSON.stringify(resizeLayouts));
 await page.setViewportSize({width:1440,height:1000});
 for(const link of await page.locator('#navigation a').all()){const href=await link.getAttribute('href');await link.click();assert.equal(await page.evaluate(()=>location.hash),href);}
 console.log('PASS all desktop navigation anchors and local fonts');
 assert.equal(await page.locator('.service-row').count(),34);
 for(const tab of await page.locator('[data-category]').all()){await tab.click();assert.equal(await page.locator('.service-panel:visible').count(),1);}
 console.log('PASS six categories and 34 rendered rows');
 await page.locator('#tab-women').click();await page.locator('#panel-women [data-service="hair-spa"]').click();assert.equal(await page.locator('#booking-service').inputValue(),'hair-spa');
 await page.locator('#booking-dialog').evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
 await page.screenshot({path:'tests/screenshots/1440-booking.png'});
 await page.locator('#submit-booking').click();assert.match(await page.locator('#form-error').innerText(),/name/);
 await page.locator('#customer-name').fill('Riya & Asha');await page.locator('#booking-date').fill('2020-01-01');await page.locator('#submit-booking').click();assert.match(await page.locator('#form-error').innerText(),/future/);
 await page.locator('#booking-date').fill('2099-10-18');await page.locator('#booking-time').selectOption({label:'3:00 PM'});
 await page.evaluate(()=>{window.open=()=>null});await page.locator('#submit-booking').click();
 const url=new URL(await page.locator('#send-whatsapp').getAttribute('href'));assert.equal(url.pathname,'/918208128263');assert.match(url.searchParams.get('text'),/Name: Riya & Asha\nService: Hair spa/);assert.match(await page.locator('#booking-status').innerText(),/blocked/);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#booking-dialog').evaluate(d=>d.open),false);assert.equal(await page.locator('#customer-name').inputValue(),'');
 console.log('PASS service preselection, blank name, past date, encoded draft, popup fallback and Escape reset');
 for(const item of await page.locator('[data-image]').all()){await item.click();assert.equal(await page.locator('#gallery-dialog').evaluate(d=>d.open),true);const kind=await item.getAttribute('data-image-kind');assert.match(await page.locator('#lightbox-caption').innerText(),kind==='design'?/Stock interior design study/:/Stock photograph/);await page.keyboard.press('Tab');assert.equal(await page.locator('#gallery-dialog').evaluate(d=>d.contains(document.activeElement)||document.activeElement===document.body),true);await page.keyboard.press('Escape');assert.equal(await item.evaluate(e=>document.activeElement===e),true);}
 console.log('PASS gallery, native focus containment and restoration');
 await page.waitForFunction(()=>!document.querySelector('#submit-booking').disabled);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('#navigation [data-book]').click();assert.equal(await page.locator('#booking-dialog').evaluate(d=>d.open),true);await page.locator('#booking-dialog').evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));await page.screenshot({path:'tests/screenshots/390-booking.png'});await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').evaluate(e=>document.activeElement===e),true);
 await page.locator('.menu-toggle').click();await page.locator('#navigation a[href="#services"]').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
 console.log('PASS mobile menu, booking and focus restoration');
 await page.setViewportSize({width:1440,height:1000});
 for(const link of await page.locator('.footer-nav a').all()){const href=await link.getAttribute('href');await link.click();assert.equal(await page.evaluate(()=>location.hash),href);}
 assert.equal(await page.locator('a[href="https://wa.me/918208128263"]').count(),2);
 console.log('PASS footer navigation and direct WhatsApp contact link');
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.hero-copy').evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.equal(await page.locator('[data-email]').first().getAttribute('href'),'mailto:anirudhajondhale94@gmail.com');assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS reduced motion, correct email and no JavaScript errors');
 fs.writeFileSync('tests/browser-results.json',JSON.stringify({date:'2026-10-14',browser:'Chrome / Playwright',layouts,typeSizes,contrasts,resizeLayouts,resizedDialogs,errors},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
