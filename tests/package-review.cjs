const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/style.css','utf8');
const files=new Set(['index.html','css/style.css','js/services.js','js/script.js','assets/favicon.svg','assets/images/credits.md','assets/fonts/credits.md','assets/fonts/final/OFL-Cormorant-Garamond.txt','assets/fonts/final/OFL-DM-Sans.txt','README.md','QA.md','REDESIGN_REPORT.md']);
for(const m of html.matchAll(/(?:src|href|data-image)="([^"]+)"/g))if(!/^(#|https?:|mailto:|tel:)/.test(m[1]))files.add(m[1]);
for(const m of html.matchAll(/srcset="([^"]+)"/g))for(const src of m[1].split(','))files.add(src.trim().split(' ')[0]);
for(const m of css.matchAll(/url\('([^']+)'\)/g))files.add(path.posix.normalize('css/'+m[1]));
const evidence=['browser-results.json','extended-browser-results.json','finish-results.json','enlarged-dialog-results.json','font-results.json','performance-results.json'];
for(const file of files){const source=path.join(root,file),target=path.join(dist,file);assert.ok(source.startsWith(root+path.sep)&&target.startsWith(dist+path.sep));fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);}
fs.mkdirSync(path.join(dist,'review'),{recursive:true});for(const file of evidence)fs.copyFileSync('tests/'+file,path.join(dist,'review',file));
const fontSources=[['cormorant.ttf','ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf'],['cormorant-italic.ttf','ofl/cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf'],['dm-sans.ttf','ofl/dmsans/DMSans%5Bopsz,wght%5D.ttf']].map(([file,source])=>({file,url:'https://raw.githubusercontent.com/google/fonts/main/'+source,retrieved:'2026-10-14',sha256:crypto.createHash('sha256').update(fs.readFileSync('assets/fonts/final/'+file)).digest('hex')}));
fs.writeFileSync(path.join(dist,'review/font-source-manifest.json'),JSON.stringify(fontSources,null,2));
const manifest=[...files].sort().map(file=>({file,bytes:fs.statSync(path.join(dist,file)).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dist,file))).digest('hex')}));
fs.writeFileSync(path.join(dist,'review/asset-manifest.json'),JSON.stringify({date:'2026-10-14',files:manifest},null,2));
fs.mkdirSync('previews',{recursive:true});for(const w of [1440,390])for(const label of ['full','hero','services','gallery','bridal','contact','footer','booking'])fs.copyFileSync(`tests/screenshots/${w}-${label}.png`,`previews/${w}-${label}.png`);
for(const file of ['768-full','768-hero','1024-full','1024-hero','390-booking-error','390-booking-scrolled','390-short-viewport-booking','390-booking-enlarged','390-lightbox'])fs.copyFileSync(`tests/screenshots/${file}.png`,`previews/${file}.png`);
fs.copyFileSync('tests/candidate-contact-sheet.png','previews/candidate-contact-sheet.png');
const total=manifest.reduce((n,f)=>n+f.bytes,0);console.log(JSON.stringify({files:manifest.length,bytes:total,activeWebP:manifest.filter(f=>f.file.endsWith('.webp')).length,fontBytes:manifest.filter(f=>f.file.endsWith('.woff2')).reduce((n,f)=>n+f.bytes,0)}));
assert.ok(!manifest.some(f=>/checkpoints|candidates|tests\/|\.ttf$|screenshots|editorial\/|maison-|bodoni|manrope|nail-detail/.test(f.file)));
