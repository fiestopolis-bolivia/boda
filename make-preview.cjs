const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const assets={};
for(const f of fs.readdirSync('assets')){
 const ext=path.extname(f).toLowerCase(),mime={'.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[ext];
 if(mime)assets[f]='data:'+mime+';base64,'+fs.readFileSync('assets/'+f).toString('base64');
}
let css=read('style.css');
for(const [f,data] of Object.entries(assets))css=css.replaceAll('assets/'+f,data);
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
.replace('<script src="config.js"></script><script src="app.js"></script>','<script>window.EMBEDDED_ASSETS='+JSON.stringify(assets)+';\n'+read('config.js')+'\n'+read('app.js')+'</script>');

const vendor=['gsap.min.js','ScrollTrigger.min.js','SplitText.min.js'];
for(const f of vendor)html=html.replace('<script src="vendor/'+f+'"></script>','');
const code=vendor.map(f=>read('vendor/'+f).replace(/<\/script/gi,'<\\/script')).join('\n;\n');
html=html.replace('<script>window.EMBEDDED_ASSETS=',()=>'<script>'+code+'\n;\nwindow.EMBEDDED_ASSETS=');
fs.writeFileSync('../Vista-previa-Sobre-3D.html',html);











