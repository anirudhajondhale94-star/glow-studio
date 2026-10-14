const {chromium}=require('C:/Users/admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const runs=[];for(let i=0;i<3;i++){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const page=await context.newPage();const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{window.vitals={lcp:0,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.vitals.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.vitals.cls+=e.value}).observe({type:'layout-shift',buffered:true});});
  await page.goto('http://127.0.0.1:4173',{waitUntil:'load'});await page.waitForTimeout(3500);
  runs.push(await page.evaluate(()=>({...window.vitals,hero:document.querySelector('.hero-visual img').currentSrc,resources:performance.getEntriesByType('resource').map(e=>({file:e.name.split('/').pop(),bytes:e.transferSize,duration:e.duration}))})));await context.close();
 }
 const report={date:'2026-10-14',method:'Three fresh Chromium mobile contexts, 390×844 DPR3, cache disabled, simulated 1.6 Mbps / 150 ms RTT / 4× CPU. Loopback origin. PerformanceObserver LCP and cumulative non-input layout shifts; not Lighthouse or field data.',runs};
 fs.writeFileSync('tests/performance-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(runs.map(r=>({LCP_ms:r.lcp,CLS:r.cls,hero:r.hero}))));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
