// Offline fixed visual fixtures and structural checks. Usage: node engine/art-review.cjs [output-dir]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const out=path.resolve(process.argv[2]||path.join(__dirname,'art-review'));fs.mkdirSync(out,{recursive:true})
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
const art=fs.readFileSync(path.join(__dirname,'art.js'),'utf8');assert(html.includes(art))
global.document={getElementById:id=>id==='painting'?global.painting??=createCanvas(1536,1024):{},createElement:()=>createCanvas(1536,1024)}
const prefix=html.split('<script>')[1].split('// ART ENGINE START')[0].replace('(()=>{','')
const atlas=html.match(/^const atlas=.*$/m)[0]
// Fixed seed, all 16 court cards and all original 22 major IDs (10,20 require amplifiers).
const fixtures=[
 [[0],[40,4,24],201], [[1],[41,11,34],722], [[2],[42,12,6],833], [[3],[43,8,22],144],
 [[4],[44,14,37],209], [[5],[45,17,4],719], [[6],[46,13,27],326], [[7],[47,16,2],80],
 [[8],[48,9,33],29], [[9],[49,6,28],97], [[10,19],[50,7,31],545], [[11],[51,18,3],32],
 [[12],[52,29,36],405], [[13],[53,25,38],600], [[14],[54,32,15],701], [[15],[55,24,34],80],
 [[16],[7,17,27],601], [[17],[7,8,9],777], [[18],[17,18,19],88], [[19],[27,28,29],112],
 [[20,21],[37,38,39],93], [[21],[0,10,20],20], [[3],[39,29,19],45], [[18],[47,18,19],214]
]
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
eval(prefix+art+'\n'+atlas+`
;(async()=>{
 await Promise.all(Object.keys(atlas).map(async k=>images[k]=await loadImage(Buffer.from(atlas[k],'base64'))))
 function expected(cards){return cards.reduce((o,id)=>(o[id]=id>=40?1:id%10+1,o),{})}
 function counts(plan){
  const found={};const add=id=>found[id]=(found[id]||0)+1
  for(const p of plan.objects){
   if(p.kind==='tree'){assert(plan.ground(p.x,p.y,20));p.flowers.forEach(f=>add(f.id));if(p.subject){assert.equal(p.subject.x,p.perch.x);assert.equal(p.subject.y,p.perch.y);add(p.subject.id)}}
   else {add(p.id);if(p.kind==='lotus')assert(plan.openWater(p.x,p.y,p.w*.74));if(['land','bamboo','rice'].includes(p.kind))assert(plan.ground(p.x,p.y,20));if(p.kind==='water')assert(plan.openWater(p.x,p.y,p.w*.31))}
  }
  return found
 }
 // Sweep dense and mixed groups over all climate/layout choices. Check planner independently
 // of image generation, and exact visible tags against card counts on rendered fixtures.
 let tested=0
 const patterns=[[7,8,9],[17,18,19],[27,28,29],[37,38,39],[9,19,29],[9,29,39],[19,29,39],[0,10,20]]
 for(let k=40;k<56;k++)for(const p of [[9,19],[19,39],[29,39],[8,9],[18,19],[28,29],[38,39]])patterns.push([k,...p])
 for(let m=0;m<22;m++)for(let v=0;v<6;v++)for(const cards of patterns){
  const s={ms:m===10||m===20?[m,19]:[m],cards,seed:(m*7919+v*97+cards[0]*227)%100000000,view:v}
  const p=makeArtPlan(s);assert.deepEqual(counts(p),expected(cards));tested++
 }
 console.log('PASS '+tested+' geometry/count/habitat combinations')
 const manifest=[],layouts=new Set(),times=[]
 for(const [i,[ms,cards,seed]] of fixtures.entries()){
  state={m:ms[0],ms,cards,seed};focus=-1;hide=false
  const st=Date.now(),tags=paint();times.push(Date.now()-st)
  const found={};for(const p of tags){found[p.id]=(found[p.id]||0)+1;assert(p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H,'offscreen mark '+JSON.stringify(p))}
  assert.deepEqual(found,expected(cards));assert.deepEqual(counts(artPlan),expected(cards));assert(artPigmentBytes<=ART_PIGMENT_BUDGET)
  const image=cv.toBuffer('image/jpeg',91),file=String(i+1).padStart(2,'0')+'.jpg'
  fs.writeFileSync(path.join(out,file),image);layouts.add(artPlan.layout)
  manifest.push({file,major:ms,minor:cards,seed,layout:artPlan.layout,mirror,counts:found,sha256:hash(image)})
  console.log(file,artPlan.layout,ms.join('>'),cards.join(','),times.at(-1)+'ms')
  if(i===0){const before=hash(image);paint();assert.equal(hash(cv.toBuffer('image/jpeg',91)),before);artLastKey='';artPigmentCache.clear();artPigmentBytes=0;paint();assert.equal(hash(cv.toBuffer('image/jpeg',91)),before);focus=0;paint();assert.notEqual(hash(cv.toBuffer('image/jpeg',91)),before);focus=-1}
 }
 assert.equal(layouts.size,ART_LAYOUTS.length)
 // Contact sheets deliberately identify only fixture ID; review without card labels.
 for(let j=0;j<3;j++){
  const sheet=createCanvas(1280,4*444),g=sheet.getContext('2d');g.fillStyle='#e7e0d0';g.fillRect(0,0,sheet.width,sheet.height);g.font='16px sans-serif';g.fillStyle='#332b24'
  for(let i=0;i<8;i++){const f=manifest[j*8+i],im=await loadImage(path.join(out,f.file)),x=i%2*640,y=Math.floor(i/2)*444;g.drawImage(im,x+8,y+23,624,416);g.fillText(f.file.slice(0,2),x+8,y+18)}
  fs.writeFileSync(path.join(out,'sheet-'+(j+1)+'.jpg'),sheet.toBuffer('image/jpeg',91))
 }
 fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({art:ART_VERSION,revision:ART_REVISION,fixtures:manifest},null,2)+'\\n')
 console.log('PASS '+manifest.length+' rendered fixtures, 6 layouts, deterministic cached/uncached repaint & zoom; render ms median='+(times.sort((a,b)=>a-b)[times.length>>1]))
})().catch(e=>{console.error(e);process.exitCode=1})`)
