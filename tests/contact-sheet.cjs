const sharp=require('C:/Users/admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs=require('node:fs');
(async()=>{
 const files=fs.readdirSync('tests/candidates').filter(f=>/\.jpg$/.test(f));
 const panels=[];
 for(let i=0;i<files.length;i++){
  const left=(i%5)*260,top=Math.floor(i/5)*350;
  panels.push({input:await sharp('tests/candidates/'+files[i]).resize(244,300,{fit:'inside'}).extend({top:0,bottom:0,left:0,right:0}).toBuffer(),left:left+8,top:top+8});
  panels.push({input:Buffer.from(`<svg width="260" height="40"><rect width="260" height="40" fill="#F6F2EA"/><text x="12" y="26" fill="#203C32" font-family="Arial" font-size="18">${files[i]}</text></svg>`),left,top:top+308});
 }
 await sharp({create:{width:1300,height:Math.ceil(files.length/5)*350,channels:3,background:'#EAE2D6'}}).composite(panels).png().toFile('tests/candidate-contact-sheet.png');
})();
