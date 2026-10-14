const sharp=require('C:/Users/admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs=require('node:fs');
const slots=[['hero',21938043,{left:0,top:450,width:1600,height:1900}],['hair',33242329],['nails',6941115],['skin',6476078],['tools',7446422],['interior',1654834],['occasion',35273902],['bridal',11742223],['men',17012600],['hair-detail',33242329,{left:0,top:0,width:750,height:1550}],['nail-detail',6941115,{left:300,top:200,width:1050,height:650}]];
(async()=>{
 const results=[];
 for(const [slot,id,crop] of slots){
  const file=`tests/candidates/${id}.jpg`;const meta=await sharp(file).metadata();
  let actualCrop=crop;
  if(crop&& (crop.left+crop.width>meta.width||crop.top+crop.height>meta.height))actualCrop=null;
  for(const width of [480,800,1200,1600]){
   let pipeline=sharp(file).rotate();if(actualCrop)pipeline=pipeline.extract(actualCrop);
   const out=`assets/images/final/${slot}-${width}.webp`;
   await pipeline.resize({width,withoutEnlargement:true}).webp({quality:84,effort:6}).toFile(out);
   const info=await sharp(out).metadata();results.push({slot,file:out,width:info.width,height:info.height,bytes:fs.statSync(out).size});
  }
 }
 fs.writeFileSync('tests/image-results.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.filter(r=>r.slot==='hero'||r.width===480)));
})();
