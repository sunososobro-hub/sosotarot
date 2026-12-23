function layer(){let l=document.createElement('canvas');l.width=W;l.height=H;return l.getContext('2d')}
let c=ctx;const ink=layer(),fauna=layer(),reflect=layer()
function line(x,y,X,Y,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill()}
function glow(x,y,w,h,col){c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}

function wash(col,op=1,mode='source-over'){c.save();c.globalAlpha=op;c.globalCompositeOperation=mode;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()}
function scene(target=ctx){
const plates=['d835','d835','ba56','4c26','8f6c','d835','4c26','8f6c','8f6c','92fe','','d835','bf09','92fe','4c26','bf09','bf09','d835','ba56','d835','','4c26']
majorPlate=plates[main];night=[2,17,18].includes(main);shade=night?.74:[12,15,16].includes(main)?.8:1
const r=rng(main*837+34)
c=target;c.drawImage(images[majorPlate],0,0,W,H)
if(main===2){wash('#3d777f',.25,'screen');c.save();c.globalAlpha=.66;c.filter='blur(5px)';c.drawImage(target.canvas,0,498,825,526,0,498,825,526);c.restore()}
if(main===17){
wash('#243c65',.68,'multiply')
for(let i=0;i<155;i++){let x=r()*1536,y=12+r()*200,t=.3+r()*1.6;oval(x,y,t,t,'#fffde5c0');if(t>1.5)glow(x,y,10,10,'#ffeeab88')}
}
if([0,12,14,5,13,6].includes(main)){
if(main===6)wash('#ffb5ae',.16,'soft-light')
for(let i=0;i<(main===12?86:30);i++){let x=r()*W,y=(main===14?484:main===12?210:350)+r()*180;glow(x,y,160+r()*390,26+r()*68,main===12?'#e7edf237':'#fffae821')}
}
if(main===11){wash('#9abdd9',.44,'color');glow(740,300,130,700,'#fff6c971')}
if(main===4||main===8){wash(main===4?'#df7e4d':'#984431',.48,'multiply');glow(457,170,490,155,'#ff995aa1')}
if(main===15){wash('#492345',.59,'multiply');glow(769,385,480,159,'#a83c2a66')}
if(main===16){
let x=806,y=0;for(let i=0;i<28;i++){let X=x-9+r()*48,Y=y+r()*23+4;c.save();c.shadowColor='white';c.shadowBlur=18;line(x,y,X,Y,'#fffddc',r()*3+1);c.restore();if(i%7===0)line(x,y,x-53,y+47,'#fffaff88',1);x=X;y=Y}
}
if([1,19,21].includes(main)||state.ms.includes(20)){
let x=main===19?702:767,y=main===19?180:45
if(main===19){wash('#ffca61',.27,'soft-light');glow(x,y,238,229,'#ffec95');glow(x,y,78,78,'#fffbe8e0');oval(x,y,47,47,'#fff8d8d9');glow(x,669,109,270,'#fff3a953')}
if(main===21){glow(729,205,668,298,'#fff8c080');wash('#efcc91',.25,'soft-light')}
for(let i=0;i<(main===1?10:17);i++){let dx=(r()-.5)*1480;let g=c.createLinearGradient(x,y,x+dx,740);g.addColorStop(0,'#fffacb22');g.addColorStop(1,'#fffde200');c.fillStyle=g;c.beginPath();c.moveTo(x+(r()-.5)*120,y-140);c.lineTo(x+dx,740);c.lineTo(x+dx+r()*130,740);c.fill()}
}
if(state.ms.includes(10)){c.save();c.translate(735,178);c.rotate(-.18);for(let i=0;i<64;i++){let t=6.28*r();glow(Math.cos(t)*440,Math.sin(t)*126,90+r()*120,15+r()*35,'#fff0bb26')}c.restore()}
}
// V18.6 art only. All geometry is in the unmirrored plate coordinate system.
// The original landscape plate remains the distant/middle ground. A seed-defined
// foreground shoreline is used by both the terrain painter and the placement solver.
function tag(id,x,y,r){marks.push({id,x,y,r})}
const ART_VERSION='V18.6'
const ART_REVISION='pigment-fusion-2'
const artClamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const ART_LAYOUTS=[
 {name:'斜岸疏林',width:710,top:635,slope:390,spread:.84},
 {name:'近岸回灣',width:840,top:745,slope:300,spread:.94},
 {name:'曲水雙岸',width:620,top:660,slope:365,other:360,spread:.85},
 {name:'遠浦留白',width:605,top:690,slope:355,spread:.68},
 {name:'洲渚深庭',width:815,top:625,slope:410,spread:.92},
 {name:'湖畔長卷',width:1070,top:800,slope:250,spread:1}
]
let mirror=false,artPlan=null
const artDepth=y=>artClamp((y-480)/(H-480),0,1)
const artScale=y=>.53+artDepth(y)*.65
const artDistance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.55)
const artCounts=cards=>seq(4).map(e=>cards.filter(id=>id<40&&Math.floor(id/10)===e).sort((a,b)=>b-a).flatMap(id=>Array(id%10+1).fill(id)))
function makeArtPlan(s){
 const r=rng((Math.imul(s.seed,1597334677)^Math.imul(s.ms.at(-1)+1,9817))>>>0)
 const [fire,water,wind,dirt]=artCounts(s.cards),k=(s.cards.find(id=>id>=40)??39)-40
 const kind=k<0?'none':k>=4&&k<=7?'water':[3,8,9].includes(k)?'perch':[10,11].includes(k)?'air':'land'
 const layout=ART_LAYOUTS[(s.view??Math.floor(r()*ART_LAYOUTS.length))%ART_LAYOUTS.length]
 const sideRoll=r(),native=layout.name==='遠浦留白'&&wind.length+dirt.length<=9&&fire.length<=12&&![2,14].includes(k)
 const side=native?-1:sideRoll<.77?1:-1, toX=u=>side===1?u:W-u
 const needsLand=!!(fire.length+wind.length+dirt.length||kind==='land'||kind==='perch')
 const width=layout.width+(r()-.5)*96,top=layout.top+(r()-.5)*50,phase=r()*6.28
 const banks=needsLand&&!native?[{side,width,top,slope:layout.slope}]:[]
 if(needsLand&&layout.other)banks.push({side:-side,width:layout.other,top:790+30*r(),slope:270})
 // Bank edge grows from the bottom of the frame. Irregularities are small and continuous.
 const shore=(x,b)=>{
  const u=(b.side===1?x:W-x)/b.width
  return b.top+b.slope*Math.pow(Math.max(0,u),1.55)+28*Math.sin(u*5+phase)*Math.sin(Math.min(1,u)*PI)+7*Math.sin(x*.035)+3*Math.sin(x*.13)
 }
 const ground=(x,y,margin=0)=>banks.some(b=>y>=shore(x,b)+margin)||(native&&x>1015+margin&&x<W-margin&&y>578+margin&&y<674-margin)
 // All six source plates have the same framing, but their original islands differ
 // slightly. Use a conservative open-water envelope rather than painting over them.
 const openWater=(x,y,margin=0)=> x>145+margin&&x<W-35-margin&&y>525+margin&&y<H-15-margin
   &&(x<765-margin||y>744+margin)&&!banks.some(b=>y+margin>=shore(x,b))
 const objects=[],feet=[]
 const choose=(make,valid,used=[],distance=artDistance)=>{
  let best=null,bestScore=-Infinity
  for(let i=0;i<180;i++){
   const p=make(i);if(!valid(p))continue
   const score=used.length?Math.min(...used.map(q=>distance(p,q)/(p.clear+q.clear))):2
   if(score>bestScore){best=p;bestScore=score}
   if(score>1.05)break
  }
  return best
 }
 // Land anchor candidates use a shallow strip behind the new shore, not the water.
 const landCandidate=(u0,u1,deep=0)=>{
  if(native)return {x:artClamp(toX(u0+(u1-u0)*r()),1080,1485),y:618+r()*14}
  const b=banks[0],u=u0+(u1-u0)*r(),x=toX(u),edge=shore(x,b)
  return {x,y:Math.min(985,edge+45+deep+r()*Math.max(15,985-edge-45-deep))}
 }
 let subject=null
 if(kind==='land'){
  const p=landCandidate(165,Math.min(width*.7,565),15)
  const sizes={0:235,1:164,2:285,12:222,13:214,14:258,15:111}
  const w=sizes[k]*artScale(p.y)
  subject={...p,w,clear:w*.68,id:40+k,k,kind,flip:side===1?k!==15:k===15,depth:p.y}
  feet.push(subject)
 }
 if(kind==='water'){
  const sizes=[300,276,215,259],w0=sizes[k-4]
  const p=choose(()=>{const x=320+r()*890,y=730+r()*180,w=w0*artScale(y);return{x,y,w,clear:w*.60}},p=>openWater(p.x,p.y,p.w*.31),[])
  // The water envelope always contains a broad central channel, even with two banks.
  if(!p)throw Error('No water habitat')
  subject={...p,id:40+k,k,kind,flip:p.x>W*.52,depth:p.y}
 }
 // Rooted cherry trees are also the perch support. One or two trees for dense blossoms,
 // no ornamental extra cherry flowers. An unnumbered bare trunk supports perch-only cards.
 const treeCount=fire.length>16?2:fire.length||kind==='perch'?1:0
 const trees=[]
 for(let t=0;t<treeCount;t++){
  const b=banks[0],u=t?Math.min(width*.60,390):75+r()*110
  let x=toX(u),y=native?624:Math.min(980,shore(x,b)+60+r()*65)
  const h=(native?445+r()*95:535+r()*140)*artScale(y),dir=side===1?1:-1
  const apex={x:x+dir*(115+r()*110),y:y-h}
  const perch={x:artClamp(x+dir*(230+r()*110),200,W-200),y:y-h*.57}
  const tree={kind:'tree',x,y,h,dir,apex,perch,depth:y-2,clear:92,flowers:[]}
  trees.push(tree);objects.push(tree);feet.push(tree)
 }
 if(kind==='perch'){
  const tree=trees[0],p=tree.perch,w=({3:116,8:158,9:143})[k]*artScale(tree.y)
  subject={...p,w,k,id:40+k,kind,flip:tree.dir<0,depth:tree.depth+.02,clear:w*.5}
  tree.subject=subject
 }
 // Pick non-overlapping canopy blossoms, distributed on branches, leaving the perch clear.
 for(let i=0;i<fire.length;i++){
  const tree=trees[i%trees.length],crowd=fire.length>16?.87:1
  const p=choose(()=>{const w=(36+r()*12)*artScale(tree.y)*crowd
   return {x:tree.apex.x+(r()-.5)*410,y:tree.apex.y+(r()-.36)*195,w,clear:w*.49}
  },p=>p.x>35&&p.x<W-35&&p.y>35&&p.y<tree.y-105&&(!subject||kind!=='perch'||Math.hypot(p.x-subject.x,p.y-subject.y+subject.w*.55)>subject.w*.68),trees.flatMap(t=>t.flowers), (a,b)=>Math.hypot(a.x-b.x,a.y-b.y))
  if(!p)throw Error('No cherry canopy')
  tree.flowers.push({...p,id:fire[i]})
 }
 // Separate bamboo culms and rice panicles; each numeric card produces exactly N.
 // The variable order/offset makes clusters, not equal rows.
 for(const [type,ids] of [['bamboo',wind],['rice',dirt]]){
  const max=type==='bamboo'?Math.min(width*.76,540):Math.min(width*.91,740)
  const start=type==='bamboo'?45:Math.min(width*.25,170)
  for(let i=0;i<ids.length;i++){
   const candidate=()=>{const q=landCandidate(start,max);return {...q,clear:type==='bamboo'?16:25}}
   const clearView=q=>!(type==='bamboo'&&subject&&['land','perch','water'].includes(subject.kind)&&q.y>=subject.depth-4&&Math.abs(q.x-subject.x)<subject.w*.56+15)
   let p=choose(candidate,q=>ground(q.x,q.y,32)&&clearView(q),feet)
   if(!p)p=choose(candidate,q=>ground(q.x,q.y,32),feet)
   if(!p)throw Error('No plant habitat')
   const scale=artScale(p.y),h=type==='bamboo'?(325+r()*220)*scale:(135+r()*65)*scale
   p={...p,kind:type,id:ids[i],depth:p.y,h,w:type==='bamboo'?(8+r()*9)*scale:(51+r()*19)*scale,lean:(r()-.5)*(type==='bamboo'?95:46)}
   objects.push(p);feet.push(p)
  }
 }
 // Lotus roots and leaves stay in water, including the far side of the original island.
 // One blossom per numbered unit; never erase or clip blossoms to satisfy the bank.
 const lilies=[],wet=subject&&kind==='water'?subject:null
 const waterCenter=wet?wet.x:side===1?910:520
 for(let i=0;i<water.length;i++){
  const dense=water.length>18?.62:water.length>10?.78:water.length>5?.94:1.16
  const p=choose(j=>{
   const x=i===0&&wet&&j<50?wet.x+(wet.flip?-1:1)*(wet.w*.65+45)+(r()-.5)*90:waterCenter+(r()-.5)*(water.length>10?1450:990)
   const y=i===0&&wet&&j<50?wet.y+25+(r()-.5)*68:680+r()*285
   const w=(76+r()*23)*artScale(y)*dense
   return {x,y,w,clear:w*.58}
  },p=>openWater(p.x,p.y,p.w*.74)&&(!wet||Math.hypot((p.x-wet.x)*.95,(p.y-wet.y)*1.6)>wet.w*.58+p.w*.7),lilies)
  if(!p)throw Error('No lotus habitat')
  lilies.push({...p,kind:'lotus',id:water[i],depth:p.y})
 }
 objects.push(...lilies)
 if(kind==='air'){
  let p
  if(k===11&&lilies.length){const f=lilies[0];p={x:f.x+f.w*.42,y:f.y-f.w*.96,w:46*artScale(f.y),depth:f.depth+.01}}
  else if(k===11&&trees.some(t=>t.flowers.length)){const f=trees[0].flowers[0];p={x:f.x+f.w*.82,y:f.y-f.w*.55,w:43*artScale(trees[0].y),depth:trees[0].depth+.01}}
  else p={x:artClamp(toX(520+r()*500),300,1236),y:k===10?150+r()*225:350+r()*215,w:k===10?100+r()*52:36+r()*14,depth:430}
  subject={...p,k,id:40+k,kind,flip:r()<.5}
 }
 if(subject&&kind!=='perch')objects.push(subject)
 objects.sort((a,b)=>a.depth-b.depth)
 return {layout:layout.name,mirror:r()<.5,native,banks,ground,openWater,shore,objects,subject,trees,lilies,kind}
}
const artObject=layer(),artFinished=layer(),artSpriteCache=new Map(),artPigmentCache=new Map()
const ART_PIGMENT_BUDGET=6*1024*1024
let artPigmentBytes=0,artLastKey='',artLastMarks=[]
let artPalette,artPaper
function artSample(x,y){
 const data=ctx.getImageData(artClamp(Math.round(x)-6,0,W-12),artClamp(Math.round(y)-6,0,H-12),12,12).data
 let a=[0,0,0];for(let i=0;i<data.length;i+=4)for(let j=0;j<3;j++)a[j]+=data[i+j]
 return a.map(v=>v/144)
}
const artRGB=(rgb,a=1)=>'rgba('+rgb.map(x=>Math.round(artClamp(x,0,255))).join(',')+','+a+')'
function artTone(rgb,y){
 const d=artDepth(y),light=night?.64:shade<1?.88:.98,fog=.18*(1-d)+.055
 return rgb.map((v,j)=>v*light*(1-fog)+artPalette.sky[j]*fog*(night?.67:1))
}
function artGroundPath(plan){
 c.beginPath();if(plan.native)c.rect(1015,578,W-1015,96)
 for(const b of plan.banks){
  c.moveTo(0,H+4);for(let x=0;x<=W;x+=4)c.lineTo(x,Math.min(H+4,plan.shore(x,b)))
  c.lineTo(W,H+4);c.closePath()
 }
}
function artClipWater(plan){
 c.beginPath();c.rect(0,0,W,H);c.rect(765,525,W-765,219);c.clip('evenodd')
 for(const b of plan.banks){
  c.beginPath();c.rect(0,0,W,H)
  c.moveTo(0,H);for(let x=0;x<=W;x+=4)c.lineTo(x,Math.min(H,plan.shore(x,b)))
  c.lineTo(W,H);c.closePath();c.clip('evenodd')
 }
}
function artBank(plan){
 if(!plan.banks.length)return
 c=ctx
 const buf=ctx.getImageData(0,0,W,H),data=buf.data,original=data.slice(),r=rng(seed^32419)
 const edges=Array.from({length:W},(_,x)=>Math.min(...plan.banks.map(b=>plan.shore(x,b))))
 const fold=(n,w)=>{let m=((n%(2*w))+2*w)%(2*w);return m>w?2*w-m:m}
 const tile=84,cols=Math.ceil(W/tile)+2,rows=Math.ceil(H/tile)+2,offset=Array.from({length:cols*rows},()=>[r()*265,r()*58])
 const sample=(x,y,ox,oy)=> (Math.floor(587+fold(y*.92+oy,58))*W+Math.floor(1210+fold(x*1.19+ox,265)))*4
 // Resample the original painted bank, preserving its actual paper/grain, colour and
 // weather. The foreground is a curving shore, not a rectangle or independent sprite.
 for(let x=0;x<W;x++){
  const edge=edges[x]
  for(let y=Math.max(0,Math.floor(edge)-11);y<H;y++){
   let d=y-edge,i=(y*W+x)*4
   if(d<-3){let a=.10*Math.exp(d/5);for(let j=0;j<3;j++)data[i+j]*=1-a;continue}
   const gx=Math.floor(x/tile),gy=Math.floor(y/tile),j0=gy*cols+gx,fx=x/tile-gx,fy=y/tile-gy
   const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy)
   const o0=offset[j0],o1=offset[j0+1],o2=offset[j0+cols],o3=offset[j0+cols+1]
   const j=sample(x,y,...o0),k=sample(x,y,...o1),l=sample(x,y,...o2),m=sample(x,y,...o3)
   const opacity=artClamp((d+3)/7,0,1),noise=(r()-.5)*10
   const light=(night?.67:.97)-.12*artDepth(y)+.04*Math.sin(x*.009+d*.019)-.20*Math.exp(-Math.max(0,d)/14)
   for(let ch=0;ch<3;ch++){
    const paint=(original[j+ch]*(1-sx)+original[k+ch]*sx)*(1-sy)+(original[l+ch]*(1-sx)+original[m+ch]*sx)*sy
    data[i+ch]=original[i+ch]*(1-opacity)+(paint*light+noise+(night?ch*7:0))*opacity
   }
  }
 }
 ctx.putImageData(buf,0,0)
 // Fine broken stones and grasses link the rendered bank to the original plate shoreline.
 for(let x=5;x<W;x+=30+r()*35){
  const edge=edges[Math.floor(x)]
  if(edge>H-8)continue
  const cluster=1+Math.floor(r()*3)
  for(let m=0;m<cluster;m++){
   const X=x+(r()-.5)*26,y=edge+3+r()*7,w=(12+r()*28)*artScale(y),h=w*(.26+r()*.23),rgb=artSample(X,y+22)
   const tint=rgb.map((v,i)=>v*.81+(i===2?10:0))
   glow(X,y+2,w*.76,h*.74,'#273d3550')
   const pts=[[X-w*.60,y],[X-w*.42,y-h*.72],[X-w*.07,y-h*(.84+r()*.31)],[X+w*.31,y-h*.80],[X+w*.59,y-h*.27],[X+w*.43,y+1]]
   c.beginPath();pts.forEach(([u,v],j)=>j?c.lineTo(u,v):c.moveTo(u,v));c.closePath()
   c.fillStyle=artRGB(tint);c.fill()
   c.beginPath();c.moveTo(...pts[1]);c.lineTo(...pts[2]);c.lineTo(...pts[3]);c.lineTo(X+w*.12,y-h*.46);c.lineTo(X-w*.37,y-h*.36);c.closePath()
   c.fillStyle=artRGB(tint.map(v=>v*1.21),.85);c.fill()
   line(X-w*.39,y-h*.34,X+w*.12,y-h*.43,artRGB(tint.map(v=>v*.65),.60),.9)
   for(let j=0;j<8;j++){let u=X+(r()-.5)*w*.84,v=y-h*(.1+r()*.50);line(u,v,u+1+r()*4,v-.8,artRGB(tint.map(v=>v*(j%2?.78:1.14)),.45),.6)}
  }
  // Native grass-like brush strokes soften the shore between rocks.
  for(let m=0;m<8;m++){
   const X=x+(r()-.5)*34,y=edge+12+r()*12,h=4+r()*13,tilt=(r()-.5)*18
   c.beginPath();c.moveTo(X,y);c.quadraticCurveTo(X+tilt*.22,y-h*.87,X+tilt,y-h)
   c.strokeStyle=artRGB(artSample(X,y).map(v=>v*(m%2?.63:1.16)),.65);c.lineWidth=.8+r();c.stroke()
  }
 }
 for(let i=0;i<1000;i++){
  const x=r()*W,y=edges[Math.floor(x)]+10+r()**1.8*(H-edges[Math.floor(x)])
  if(y>H||!plan.ground(x,y,5))continue
  const rgb=artSample(x,y),h=(3+r()**2*14)*artScale(y),tilt=(r()-.5)*10
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+tilt*.3,y-h*.8,x+tilt,y-h);c.strokeStyle=artRGB(rgb.map(v=>v*(i%2?.66:1.2)),.52);c.lineWidth=.5+r()*1.3;c.stroke()
 }
}
// Sample the existing plate's paper rather than adding unrelated digital noise.
// High-pass extraction removes the underlying sky colour and broad illumination.
function artPaperTexture(){
 const size=64,p=ctx.getImageData(96,72,size,size).data,l=new Float32Array(size*size),grain=new Float32Array(l.length)
 for(let i=0;i<l.length;i++)l[i]=p[i*4]*.24+p[i*4+1]*.62+p[i*4+2]*.14
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,avg=(l[y*size+(x+61)%size]+l[y*size+(x+3)%size]+l[((y+61)%size)*size+x]+l[((y+3)%size)*size+x])*.25
  grain[i]=artClamp((l[i]-avg)*1.15,-13,13)
 }
 return grain
}
// Alpha-aware, edge-preserving pigment simplification. Only intrinsic sprite
// pixels are processed; card silhouettes and distinctive markings are retained.
// Process once per asset, then reuse it at each perspective depth and scene.
function artPigment(key){
 if(artPigmentCache.has(key)){const p=artPigmentCache.get(key);artPigmentCache.delete(key);artPigmentCache.set(key,p);return p}
 const im=images[key],w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h
 const g=cv.getContext('2d');g.drawImage(im,0,0)
 const src=g.getImageData(0,0,w,h).data,lum=new Float32Array(w*h),out=new Uint8ClampedArray(src.length)
 const faunaKey=key[0]==='a'||key==='sniff',radius=faunaKey?5:2
 for(let i=0;i<lum.length;i++)lum[i]=src[i*4]*.24+src[i*4+1]*.62+src[i*4+2]*.14
 // For court animals choose the smoothest of four small overlapping brush
 // regions (Kuwahara-inspired). Alpha-weighted sums prevent colour from
 // leaking across the subject silhouette. Plants use the lighter 8-tap wash.
 let sums,stride=w+1
 if(faunaKey){
  sums=Array.from({length:6},()=>new Float64Array(stride*(h+1)))
  for(let y=0;y<h;y++){
   const row=[0,0,0,0,0,0]
   for(let x=0;x<w;x++){
    const i=y*w+x,j=i*4,alpha=src[j+3]/255,at=(y+1)*stride+x+1,L=lum[i]
    row[0]+=alpha;row[1]+=L*alpha;row[2]+=L*L*alpha
    row[3]+=src[j]*alpha;row[4]+=src[j+1]*alpha;row[5]+=src[j+2]*alpha
    for(let k=0;k<6;k++)sums[k][at]=row[k]+sums[k][at-stride]
   }
  }
 }
 const offsets=[[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,-radius],[radius,-radius],[-radius,radius]]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*4,a=src[j+3];if(!a)continue
  let sr=src[j]*1.6,sg=src[j+1]*1.6,sb=src[j+2]*1.6,total=1.6,edge=0
  for(const [dx,dy] of offsets){
   const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h){edge++;continue}
   const u=yy*w+xx,k=u*4,alpha=src[k+3]/255;edge+=1-alpha
   const delta=Math.abs(lum[u]-lum[i]),wt=alpha*Math.max(0,1-delta/55)
   sr+=src[k]*wt;sg+=src[k+1]*wt;sb+=src[k+2]*wt;total+=wt
  }
  let values=[sr/total,sg/total,sb/total],strength=faunaKey?.73:.42
  if(faunaKey&&a>200){
   let score=Infinity
   for(let q=0;q<4;q++){
    const x0=Math.max(0,x-(q&1?radius:0)),y0=Math.max(0,y-(q&2?radius:0)),x1=Math.min(w,x+(q&1?0:radius)+1),y1=Math.min(h,y+(q&2?0:radius)+1)
    const A=y0*stride+x0,B=y0*stride+x1,C=y1*stride+x0,D=y1*stride+x1
    const sum=k=>sums[k][D]-sums[k][B]-sums[k][C]+sums[k][A],count=sum(0)
    if(count<5)continue
    const mean=sum(1)/count,variance=Math.max(0,sum(2)/count-mean*mean)
    // Prefer local pigment zones, but penalize a mean far from the current
    // value: eyes, black stripes and small facial details remain identifiable.
    const metric=variance+(mean-lum[i])**2*.42+120*(1-count/((x1-x0)*(y1-y0)))
    if(metric<score){score=metric;values=[sum(3)/count,sum(4)/count,sum(5)/count]}
   }
  }
  const contour=edge/8*(faunaKey?.10:.055)
  // Fine ink on the dark side of a strong internal colour transition.
  const east=x<w-1?lum[i+1]:lum[i],west=x>0?lum[i-1]:lum[i],north=y>0?lum[i-w]:lum[i],south=y<h-1?lum[i+w]:lum[i]
  const gradient=Math.max(east,west,north,south,lum[i])-Math.min(east,west,north,south,lum[i])
  if(faunaKey)strength*=1-.62*artClamp((gradient-12)/43,0,1)
  const ink=faunaKey?Math.min(8,Math.max(0,(Math.max(east,west,north,south)-lum[i]-14)*.10)):0
  for(let ch=0;ch<3;ch++)out[j+ch]=(src[j+ch]*(1-strength)+values[ch]*strength)*(1-contour)-ink
  out[j+3]=a
 }
 cv.width=1;cv.height=1;const pigment={w,h,out}
 // Intrinsic pigment does not depend on scene or seed. Retain a bounded
 // cross-draw LRU (6 MB); avoid recomputing plant textures for every new reading.
 while(artPigmentBytes+out.byteLength>ART_PIGMENT_BUDGET&&artPigmentCache.size){
  const oldest=artPigmentCache.keys().next().value
  artPigmentBytes-=artPigmentCache.get(oldest).out.byteLength;artPigmentCache.delete(oldest)
 }
 if(out.byteLength<=ART_PIGMENT_BUDGET){artPigmentCache.set(key,pigment);artPigmentBytes+=out.byteLength}
 return pigment
}
function artImage(key,depth){
 const bucket=Math.round(artDepth(depth)*8),cacheKey=key+':'+bucket
 if(artSpriteCache.has(cacheKey))return artSpriteCache.get(cacheKey)
 const {w,h,out}=artPigment(key),tile=document.createElement('canvas');tile.width=w;tile.height=h
 const g=tile.getContext('2d'),data=g.createImageData(w,h),a=data.data
 const faunaKey=key[0]==='a'||key==='sniff',waterKey=/^p[0-7]$/.test(key)||/^a[4-7]$/.test(key)||key==='sniff',airKey=/^a1[01]$/.test(key)
 const local=waterKey?artPalette.water:airKey?artPalette.sky:artPalette.bank,sky=artPalette.sky
 const fog=.10+(1-bucket/8)*.16,light=night?.79:shade<1?.86:.97
 const season=majorPlate==='92fe'?.87:1
 for(let i=0;i<a.length;i+=4){
  if(!out[i+3])continue
  const u=i/4,x=u%w,y=Math.floor(u/w),lum=out[i]*.24+out[i+1]*.62+out[i+2]*.14
  // Natural mineral-pigment contrast: compress bright photographic highlights,
  // pull chroma gently into the scene, retain darker ink detail.
  const value=faunaKey?(lum<105?lum*.96+3:105+(lum-105)*.89):(lum<105?lum*.97+3:105+(lum-105)*.94)
  const chroma=(faunaKey?.87:.95)*season,grain=artPaper[(y%64)*64+(x%64)]*(faunaKey?1.08:.82)
  for(let ch=0;ch<3;ch++){
   const cast=sky[ch]*.46+local[ch]*.54
   const pigment=value+(out[i+ch]-lum)*chroma
   a[i+ch]=pigment*light*(1-fog)+cast*fog+(1-y/h)*sky[ch]*.035+grain
  }
  // Keep the original silhouette but let translucent anti-aliased edges settle
  // into the wash instead of displaying a hard photographic fringe.
  a[i+3]=out[i+3]<242?out[i+3]*.96:out[i+3]
 }
 g.putImageData(data,0,0);artSpriteCache.set(cacheKey,tile);return tile
}
function artStamp(key,x,y,w,h=0,angle=0,flip=false,ax=.5,ay=.5,depth=y){
 const im=artImage(key,depth);if(!h)h=w*im.height/im.width
 c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);c.drawImage(im,-w*ax,-h*ay,w,h);c.restore()
}
function artShadow(x,y,w,h){
 c.save();artGroundPath(artPlan);c.clip()
 glow(x+w*.16,y+3,w*.78,h,night?'#101e2d45':'#29291a48')
 glow(x,y,w*.34,h*.64,'#20241a60');c.restore()
}
function artBranch(x,y,X,Y,w,r,depth,taper=.73){
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,bend=(r()-.5)*Math.min(66,len*.34)
 const points=[]
 for(let i=0;i<=20;i++){
  const t=i/20,k=Math.sin(t*PI)*bend+Math.sin(t*PI*3)*bend*.15
  points.push({x:x+dx*t+nx*k,y:y+dy*t+ny*k,th:Math.max(.45,w*(1-t*taper)*(.90+r()*.20))})
 }
 const dark=artTone([61,53,40],depth),light=artTone([135,113,75],depth)
 c.beginPath()
 points.forEach((p,i)=>{const u=p.x+nx*p.th*.5,v=p.y+ny*p.th*.5;i?c.lineTo(u,v):c.moveTo(u,v)})
 for(let i=points.length-1;i>=0;i--){const p=points[i];c.lineTo(p.x-nx*p.th*.5,p.y-ny*p.th*.5)}c.closePath()
 const g=c.createLinearGradient(x-nx*w*.5,y-ny*w*.5,x+nx*w*.5,y+ny*w*.5)
 g.addColorStop(0,artRGB(dark.map(v=>v*.72)));g.addColorStop(.4,artRGB(dark));g.addColorStop(.68,artRGB(light));g.addColorStop(1,artRGB(dark.map(v=>v*.87)))
 c.fillStyle=g;c.fill()
 if(w>5){
  c.save();c.clip()
  for(let j=0;j<len*w*.055;j++){
   const i=Math.min(19,Math.floor(r()*20)),p=points[i],a=(r()-.5)*p.th*.91,u=p.x+nx*a,v=p.y+ny*a,l=2+r()*Math.min(15,w*.7)
   line(u,v,u+dx/len*l+(r()-.5)*2,v+dy/len*l,artRGB(j%3?dark.map(v=>v*.64):light,.35+r()*.27),.45+r()*1.3)
  }
  c.restore()
 }
}
function artLeaf(x,y,angle,l,yDepth,r){
 c.save();c.translate(x,y);c.rotate(angle)
 const n=r(),green=artTone(majorPlate==='92fe'?[105,117,80]:n>.57?[78,101,55]:[121,126,69],yDepth)
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.37,-l*(.24+n*.10),l,-l*.035)
 c.quadraticCurveTo(l*.54,l*(.18+n*.06),0,0)
 const paint=c.createLinearGradient(0,-l*.21,l*.43,l*.16)
 paint.addColorStop(0,artRGB(green.map(v=>v*.76),.79));paint.addColorStop(.52,artRGB(green,.78));paint.addColorStop(1,artRGB(green.map(v=>v*1.18),.55))
 c.fillStyle=paint;c.fill()
 line(l*.07,0,l*.80,-l*.035,artRGB(green.map(v=>v*.72),.50),.65)
 c.restore()
}
function artTree(p,r){
 const {x,y,h,dir,apex,perch,flowers}=p,compact=p.group!==undefined,shrink=compact?.60:1
 artShadow(x,y,128*shrink,22*shrink)
 for(let j=0;j<5;j++)artBranch(x,y-5,x+(j-2)*17*shrink,y+5+r()*9,9*shrink,r,y)
 const fork={x:x+dir*86*shrink,y:y-h*.40}
 artBranch(x,y,fork.x,fork.y,43*artScale(y)*shrink,r,y,.45)
 artBranch(fork.x,fork.y,apex.x,apex.y,24*artScale(y)*shrink,r,y,.78)
 // A supporting bough joins the trunk, and the animal anchor lies on its end.
 if(p.subject){artBranch(fork.x,fork.y,perch.x,perch.y,16*shrink,r,y);artBranch(perch.x,perch.y,perch.x+dir*69*shrink,perch.y-18,8*shrink,r,y)}
 const anchors=Array.from({length:7},(_,i)=>({x:artClamp(apex.x+dir*((i-3)*59*(compact?.74:1)),36,W-36),y:apex.y+32*shrink+Math.sin(i*1.4)*70*shrink}))
 for(let j=0;j<anchors.length;j++){
  const a=anchors[j],root=j<2?fork:apex
  artBranch(root.x,root.y,a.x,a.y,(5+r()*7)*shrink,r,y)
  // Washes of narrow cherry leaves on twig ends; no uncounted blossoms.
  for(let m=0;m<(compact?3:6);m++){
   const ex=artClamp(a.x+(r()-.5)*113*shrink,18,W-18),ey=a.y+(r()-.5)*72*shrink
   artBranch(a.x,a.y,ex,ey,1.8+r(),r,y)
   for(let n=0;n<5;n++){
    const ang=r()*PI*2,rx=ex+(r()-.5)*22,ry=ey+(r()-.5)*17,l=(14+r()*19)*(compact?.75:1)
    artLeaf(rx,ry,ang,l,y,r)
   }
  }
 }
 for(let i=0;i<flowers.length;i++){
  const f=flowers[i],a=anchors.reduce((best,q)=>Math.hypot(q.x-f.x,q.y-f.y)<Math.hypot(best.x-f.x,best.y-f.y)?q:best)
  artBranch(a.x,a.y,f.x,f.y,2+r(),r,y)
  // Sparse foliage, distinct from the numbered blossoms.
  const angle=Math.atan2(f.y-a.y,f.x-a.x)
  artLeaf(f.x-7*Math.cos(angle),f.y-7*Math.sin(angle),angle+.55,24,y,r)
 }
 for(const f of flowers){
  artStamp('p'+(8+Math.floor(r()*4)),f.x,f.y,f.w,0,(r()-.5)*1.1,r()<.5,.5,.5,y)
  tag(f.id,f.x,f.y,f.w*.57)
 }
 // Ground cover only (no additional counted flowers).
 for(let j=0;j<7;j++)artStamp('p15',x+(r()-.5)*78,y+5,24+r()*22,22+r()*19,(r()-.5)*.6,r()<.5,.5,1,y)
}
function artBamboo(p,r){
 const {x,y,h,w,lean,id}=p,green=artTone([61,91,61],y),dark=artRGB(green.map(v=>v*.63)),tone=artRGB(green),edge=artRGB(artTone([144,157,101],y),.62)
 artShadow(x,y,w*3,10)
 let px=x,py=y
 // Organic continuous taper and uneven nodes, avoiding digital cylinder stripes.
 const sway=(r()-.5)*Math.min(20,w*1.7),coord=t=>({X:x+lean*t*t+Math.sin(t*PI)*sway,Y:y-h*t})
 for(let i=1;i<=8;i++){
  const t=i/8,{X,Y}=coord(t),th=w*(1-t*.48),pw=w*(1-(t-.125)*.48)
  c.beginPath();c.moveTo(px-pw*.50,py);c.quadraticCurveTo((px+X)/2-th*.53,(py+Y)/2,X-th*.50,Y)
  c.lineTo(X+th*.50,Y);c.quadraticCurveTo((px+X)/2+th*.54,(py+Y)/2,px+pw*.50,py);c.closePath()
  const g=c.createLinearGradient(X-th*.57,Y,X+th*.57,Y)
  g.addColorStop(0,artRGB(green.map(z=>z*.79)));g.addColorStop(.37,tone);g.addColorStop(.57,artRGB(green.map(z=>z*1.13)));g.addColorStop(1,artRGB(green.map(z=>z*.84)))
  c.fillStyle=g;c.fill()
  // Brush grain within the stem and narrow ink joins.
  for(let n=0;n<7;n++){
   const u=r(),ax=px+(X-px)*u+(r()-.5)*th*.58,ay=py+(Y-py)*u
   line(ax,ay,ax+(X-px)*.12,ay+(Y-py)*(.05+r()*.23),artRGB(green.map(z=>z*(n%2?.72:1.22)),.24+r()*.12),.5+r()*.65)
  }
  line(X-th*.58,Y+1,X+th*.58,Y+1,dark,Math.max(1,th*.18));line(X-th*.48,Y-1,X+th*.48,Y-1,edge,.65)
  if(i===8||i>=3&&r()<(p.group!==undefined?.33:.55)){
   for(const direction of (i===8?[-1,1]:[r()<.5?-1:1])){
    const ex=X+direction*(14+r()*38),ey=Y-10-r()*32
    const subject=artPlan.subject||artPlan.objects.find(o=>o.group!==undefined&&['land','water'].includes(o.kind)&&Math.abs(ex-o.x)<o.w*.55&&Math.abs(ey-(o.y-o.w*.54))<o.w*.58)
    // At the depth of a court animal, avoid placing a leaf cluster directly
    // across its most recognizable upper body. Culms may still overlap naturally.
    const covered=subject&&['land','perch','water'].includes(subject.kind)&&p.depth>=subject.depth&&Math.abs(ex-subject.x)<subject.w*.56&&Math.abs(ey-(subject.y-subject.w*(subject.kind==='land'?.62:.38)))<subject.w*.42
    line(X,Y,ex,ey,tone,1.5)
    if(!covered)artStamp('p14',ex,ey,(48+r()*64)*artScale(y)*(p.group!==undefined?.66:1),0,direction*(-.24-r()*.64),direction<0,.03,.12,y)
   }
  }
  px=X;py=Y
 }
 tag(id,x+lean*.52+Math.sin(.69*PI)*sway,y-h*.69,Math.max(14,w))
}
function artRice(p,r){
 const {x,y,h,w,lean,id}=p,headX=x+lean,headY=y-h
 artShadow(x,y,w*.92,9)
 for(let i=0;i<2;i++)artStamp('p15',x+(r()-.5)*8,y,35+r()*26,h*.70,(r()-.5)*.47,i===1,.5,1,y)
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+lean*.17,y-h*.67,headX,headY+9);c.strokeStyle=artRGB(artTone([99,118,48],y));c.lineWidth=2.9;c.stroke()
 let flip=lean>0,key=flip?'p13':'p12'
 artStamp(key,headX,headY+10,w*1.18,w*1.04,0,false,flip?.07:.96,1,y)
 tag(id,headX+(flip?1:-1)*w*.44,headY-w*.40,w*.48)
}
function artRipple(x,y,w,r,n=6){
 const tone=artPalette.water.map(v=>Math.min(255,v+48))
 for(let i=0;i<n;i++){let a=r()*PI*2,R=w*(.42+r()*.42+i*.029);c.beginPath();c.ellipse(x,y+i*.6,R,R*(.10+.035*artDepth(y)),0,a,a+.48+r()*1.65);c.strokeStyle=artRGB(tone,.40-i*.024);c.lineWidth=.6+r()*.95;c.stroke()}
}
function artWaterReflect(key,x,y,w,h,flip,base,depth){
 // Reflection is horizontally rippled and vertically foreshortened; fade to actual water.
 const im=artImage(key,depth),r=rng(Math.floor(x*17+y*71+seed))
 c.save();artClipWater(artPlan)
 const rh=Math.min(h*base*.55,H-y-2)
 if(rh>0)for(let i=0;i<rh;i+=2){
  const sy=(base-(i/rh)*base)*im.height,sw=Math.min(im.height-sy,Math.max(1,im.height*base/rh*2))
  if(sw<=0||sy<0)continue
  c.globalAlpha=(night?.35:.43)*(1-i/rh)*(.65+r()*.35)
  c.save();c.translate(x+Math.sin(i*.31)*2+(r()-.5)*4,y+i);if(flip)c.scale(-1,1)
  c.drawImage(im,0,sy,im.width,sw,-w/2,0,w,2.3);c.restore()
 }
 c.restore()
}
function artLotus(p,r){
 const {x,y,w,id}=p,leafY=y+6,stemH=w*(.36+r()*.25),bloomY=y-stemH
 const leafKey='p'+(4+Math.floor(r()*4)),flower='p'+(id%3===0?2:id%3===1?0:1),flip=r()<.5
 c.save();artClipWater(artPlan)
 glow(x,leafY+5,w*.92,w*.14,'#17383b43')
 artWaterReflect(flower,x,bloomY+stemH,w,w*.72,flip,.9,y)
 artRipple(x,leafY,w*.93,r,5)
 artStamp(leafKey,x+w*.20,leafY,w*1.20,w*.43,(r()-.5)*.14,flip,.5,.5,y)
 if(w>54)artStamp('p6',x-w*.47,leafY+5,w*.72,w*.24,.04,!flip,.5,.5,y)
 c.restore()
 const green=artRGB(artTone([80,104,64],y))
 c.beginPath();c.moveTo(x+2,leafY);c.quadraticCurveTo(x-4,y-stemH*.52,x,bloomY);c.strokeStyle=green;c.lineWidth=2.6;c.stroke()
 artStamp(flower,x,bloomY,w,0,(r()-.5)*.20,flip,.5,.5,y)
 tag(id,x,bloomY,w*.51)
}
function artAnimal(p,r){
 const {id,k,x,y,w,kind,flip}=p;let fl=flip
 let key='a'+k,base=kind==='land'?.99:kind==='perch'?({3:.965,8:.75,9:.48})[k]:kind==='water'?[.72,.92,.94,.74][k-4]:.5
 // Otter sniffing a nearby flower uses the already-authored alternate pose.
 if(k===7&&artPlan.lilies.length){
  const f=artPlan.lilies.reduce((a,b)=>artDistance(p,a)<artDistance(p,b)?a:b)
  if(Math.abs(f.x-x)<w*1.35){key='sniff';base=.943;fl=f.x<x}
 }
 const im=images[key],h=w*im.height/im.width
 if(kind==='land'){
  artShadow(x,y,w*.84,Math.max(10,w*.09))
  // Project silhouette away from the light source and clip to land.
  const silhouette=document.createElement('canvas');silhouette.width=im.width;silhouette.height=im.height
  const sg=silhouette.getContext('2d');sg.drawImage(im,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=night?'#101d2a':'#332d21';sg.fillRect(0,0,im.width,im.height)
  c.save();artGroundPath(artPlan);c.clip();c.translate(x,y);c.transform(1,0,x<760?.45:-.45,-.10,0,0);c.globalAlpha=night?.32:.27;c.filter='blur(3px)'
  if(fl)c.scale(-1,1)
  c.drawImage(silhouette,-w*.5,-h*base,w,h);c.restore()
  silhouette.width=1;silhouette.height=1
 }else if(kind==='water'){
  c.save();artClipWater(artPlan)
  glow(x,y,w*.68,w*.10,'#132b394c');artWaterReflect(key,x,y,w,h,fl,base,y);c.restore()
 }else if(kind==='perch')glow(x,y,w*.32,8,'#202a1e65')
 if(kind==='water'&&k!==6){
  // Waterline partially submerges body/paws instead of floating above the lake.
  c.save();c.beginPath();c.rect(0,0,W,y+2);c.clip();artStamp(key,x,y,w,h,0,fl,.5,base,y);c.restore()
 }else artStamp(key,x,y,w,h,kind==='air'?(r()-.5)*.22:0,fl,.5,base,kind==='air'?550:y)
 if(kind==='water'){
  c.save();artClipWater(artPlan);artRipple(x,y,w*.83,r,8)
  for(let i=0;i<20;i++){const u=x+(r()-.5)*w*.90,v=y+(r()-.4)*7;line(u,v,u+r()*w*.09,v+.4,artRGB(artPalette.water.map(z=>z+69),.40),.8+r())}
  if(k===6)for(let i=0;i<30;i++){let u=x+(r()-.5)*w*.62,v=y-r()**2*w*.22;oval(u,v,.6+r()*1.7,.5+r()*1.4,'#ecf1db9c')}
  c.restore()
 }
 if(kind==='land'){
  // Fine grasses in the same light, in front of paws, not covering the body.
  for(let i=0;i<16;i++){const u=x+(r()-.5)*w*.89,v=y+1+r()*5,l=3+r()*8
   c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+2,v-l*.6,u+(r()-.5)*7,v-l);c.strokeStyle=artRGB(artTone([113,115,70],y),.85);c.lineWidth=.7+r()*.7;c.stroke()}
 }
 tag(id,x,y+h*(.5-base),Math.max(w,h)*.53)
}
function paint(base=null){
 $('resetZoom').hidden=focus<0
 const cacheKey=JSON.stringify([state.seed,state.ms,state.cards,state.groups??null,state.view??null,hide])
 if(!base&&cacheKey===artLastKey){
  ctx.drawImage(artFinished.canvas,0,0);marks=artLastMarks.map(m=>({...m}));c=ctx
 }else{
 marks=[];seed=state.seed;main=state.ms.at(-1);animal=((state.type==='pair'?state.groups.flatMap(g=>g.cards):state.cards).find(id=>id>=40)??39)-40
 artPlan=state.type==='pair'?makePairPlan(state):makeArtPlan(state);mirror=artPlan.mirror
 scene();artPalette={sky:artSample(700,300),bank:artSample(1360,608),water:artSample(675,780)};artPaper=artPaperTexture()
 for(const im of artSpriteCache.values()){im.width=1;im.height=1}
 artSpriteCache.clear();artBank(artPlan);if(state.type==='pair')pairMajorAccents(state)
 if(base){base.save();if(mirror){base.translate(960,0);base.scale(-1,1)}base.drawImage(cv,0,0,960,640);base.restore()}
 ink.clearRect(0,0,W,H);fauna.clearRect(0,0,W,H)
 for(const [i,p] of artPlan.objects.entries()){
  c=artObject;c.clearRect(0,0,W,H);let r=rng((seed^Math.imul(i+1,9371))>>>0)
  if(p.kind==='tree'){
   artTree(p,r);ink.drawImage(c.canvas,0,0);ctx.drawImage(c.canvas,0,0)
   if(p.subject&&!hide){c.clearRect(0,0,W,H);artAnimal(p.subject,r);fauna.drawImage(c.canvas,0,0);ctx.drawImage(c.canvas,0,0)}
   continue
  }
  if(p.kind==='bamboo')artBamboo(p,r)
  else if(p.kind==='rice')artRice(p,r)
  else if(p.kind==='lotus')artLotus(p,r)
  else if(!hide)artAnimal(p,r)
  if(['bamboo','rice','lotus'].includes(p.kind))ink.drawImage(c.canvas,0,0)
  else fauna.drawImage(c.canvas,0,0)
  ctx.drawImage(c.canvas,0,0)
 }
 c=ctx;wash(night?'#233d61':'#cfaa7a',.045,'soft-light')
 if(mirror){reflect.clearRect(0,0,W,H);reflect.drawImage(cv,0,0);ctx.save();ctx.translate(W,0);ctx.scale(-1,1);ctx.drawImage(reflect.canvas,0,0);ctx.restore();marks.forEach(m=>m.x=W-m.x)}
 artFinished.clearRect(0,0,W,H);artFinished.drawImage(cv,0,0);artLastMarks=marks.map(m=>({...m}));artLastKey=cacheKey
 }
if(focus>=0){
let id=(state.type==='pair'?state.groups[pairActive].cards:state.cards)[focus]
let list=marks.filter(m=>m.id===id)
if(list.length){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const bounds=(key,dir)=>Math.min(...list.map(p=>p[key]*dir-p.r*1.35-50))*dir
 const l=bounds('x',1),t=bounds('y',1),right=bounds('x',-1),bottom=bounds('y',-1)
 const z=clamp(Math.min(W/(right-l),H/(bottom-t)),1,2.8)
 const dx=clamp((l+right-W/z)/2,0,W-W/z),dy=clamp((t+bottom-H/z)/2,0,H-H/z)
 reflect.clearRect(0,0,W,H);reflect.drawImage(cv,0,0)
 c.drawImage(reflect.canvas,dx,dy,W/z,H/z,0,0,W,H)
 c.save();c.beginPath();c.rect(0,0,W,H)
 const pts=list.map(({x,y,r})=>[(x-dx)*z,(y-dy)*z,Math.max(24,r*z*1.14)])
 for(const [x,y,r] of pts){c.moveTo(x+r,y);c.arc(x,y,r,0,2*PI)}
 c.fillStyle='rgba(11,29,26,.34)';c.fill('evenodd');c.restore()
 for(const [x,y,r] of pts){c.beginPath();c.arc(x,y,r,0,2*PI);c.strokeStyle='#263426cc';c.lineWidth=6;c.stroke();c.strokeStyle='#fff6c6';c.lineWidth=3;c.stroke()}
}
}
return marks
}
