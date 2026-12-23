// Shared landscape, five soft depth/shore preferences (not five panels).
const PAIR_ZONES=[{x:275,y:690},{x:1240,y:720},{x:760,y:735},{x:1150,y:915},{x:420,y:915}]
function makePairPlan(s){
 const r=rng(s.seed^792813),phase=r()*6.28
 const banks=[{side:1,width:550+r()*125,top:585+r()*40,slope:330+r()*95},{side:-1,width:520+r()*135,top:585+r()*37,slope:350+r()*90}]
 const shore=(x,b)=>{const u=(b.side===1?x:W-x)/b.width;return b.top+b.slope*Math.max(0,u)**1.55+14*Math.sin(u*5+phase)*Math.sin(Math.min(1,u)*PI)+5*Math.sin(x*.039)}
 const ground=(x,y,m=0)=>banks.some(b=>y>=shore(x,b)+m)
 const openWater=(x,y,m=0)=>x>145+m&&x<W-35-m&&y>525+m&&y<H-15-m&&(x<765-m||y>744+m)&&!banks.some(b=>y+m>=shore(x,b))
 const objects=[],trees=[],lilies=[],feet=[],waterUsed=[],canopy=[],air=[]
 function select(zone,make,valid,used){
  let best=null,score=-Infinity
  for(let i=0;i<320;i++){
   const p=make(i);if(!valid(p))continue
   const space=used.length?Math.min(...used.map(o=>artDistance(p,o)/(p.clear+o.clear))):2
   const preference=Math.hypot((p.x-zone.x)/610,(p.y-zone.y)/350)
   const v=Math.min(2,space)-preference*.44
   if(v>score){best=p;score=v}
  }
  if(!best)throw Error('兩岸觀心：找不到合理棲地')
  return best
 }
 const land=(z,clear,plant=false)=>select(z,()=>{const x=52+r()*(W-104),y=620+r()*365;return{x,y,clear}},p=>p.x>clear+9&&p.x<W-clear-9&&ground(p.x,p.y,35)&&(!plant||!objects.some(o=>['land','water'].includes(o.kind)&&p.y>o.depth-20&&p.y<o.depth+145&&Math.abs(p.x-o.x)<o.w*.70+clear)),feet)
 const wet=(z,w,margin=.74)=>select(z,()=>({x:180+r()*(W-360),y:555+r()*425,w,clear:w*.66}),p=>openWater(p.x,p.y,w*margin),waterUsed)
 const zone=i=>({...PAIR_ZONES[i],x:PAIR_ZONES[i].x+(r()-.5)*80,y:PAIR_ZONES[i].y+(r()-.5)*45})
 const groups=s.groups.map((g,i)=>({g,z:zone(i),i,counts:artCounts(g.cards),k:(g.cards.find(x=>x>=40)??39)-40}))
 // Put larger fauna and tree roots in place before competing small plants.
 for(const {g,z,i,counts,k} of groups){
  const kind=k<0?'none':k>=4&&k<=7?'water':[3,8,9].includes(k)?'perch':[10,11].includes(k)?'air':'land'
  if(kind==='land'){
   const size=({0:164,1:118,2:186,12:169,13:146,14:172,15:71})[k],p=land(z,size*.52),w=size*artScale(p.y)*.84
   const a={...p,w,id:k+40,k,group:i,kind,flip:p.x<W/2?k!==15:k===15,depth:p.y};objects.push(a);feet.push(a)
  }
  if(kind==='water'){
   const w=[172,151,130,145][k-4]*.88,p=wet(z,w,.5),a={...p,k,id:k+40,group:i,kind,flip:p.x>W/2,depth:p.y};objects.push(a);waterUsed.push(a)
  }
  if(counts[0].length||kind==='perch'){
   const p=land(z,82,true),dir=p.x<W/2?1:-1,h=(250+r()*70)*artScale(p.y)
   const x=p.x,y=p.y,apex={x:artClamp(x+dir*90,130,W-130),y:y-h},perch={x:artClamp(x+dir*148,120,W-120),y:y-h*.53}
   const tree={...p,kind:'tree',group:i,h,dir,apex,perch,depth:y-2,flowers:[]}
   if(kind==='perch')tree.subject={...perch,id:40+k,k,group:i,w:({3:72,8:108,9:95})[k]*artScale(y),kind,flip:dir<0,depth:y-1}
   for(const id of counts[0]){
    const f=select(apex,()=>{const w=(22+r()*11)*artScale(y);return{x:apex.x+(r()-.5)*270,y:apex.y+(r()-.4)*140,w,clear:w*.60}},p=>p.x>30&&p.x<W-30&&p.y>35&&p.y<y-85&&(!tree.subject||Math.hypot(p.x-perch.x,p.y-perch.y+tree.subject.w*.5)>tree.subject.w*.65),canopy)
    tree.flowers.push({...f,id});canopy.push(f)
   }
   objects.push(tree);trees.push(tree);feet.push(tree)
  }
 }
 for(const {z,i,counts,k} of groups){
  for(const [kind,ids] of [['bamboo',counts[2]],['rice',counts[3]]])for(const id of ids){
   const p=land(z,kind==='bamboo'?16:20,true),scale=artScale(p.y),h=(kind==='bamboo'?180+r()*105:80+r()*37)*scale
   const a={...p,kind,id,group:i,depth:p.y,h,w:(kind==='bamboo'?6+r()*5:30+r()*10)*scale,lean:(r()-.5)*(kind==='bamboo'?40:25)}
   objects.push(a);feet.push(a)
  }
  for(const id of counts[1]){
   const w=(39+r()*18)*(z.y>800?1:.80),p=wet(z,w),a={...p,kind:'lotus',id,group:i,depth:p.y};objects.push(a);lilies.push(a);waterUsed.push(a)
  }
  if(k===10||k===11){
   let p
   const f=lilies.find(f=>f.group===i)||trees.find(t=>t.group===i)?.flowers[0]
   if(k===11&&f)p={x:f.x+f.w*.52,y:f.y-f.w*.67,w:31,depth:(f.depth||z.y)+.02}
   else p=select({x:z.x,y:365},()=>({x:225+r()*1090,y:150+r()*350,w:k===10?76:34,clear:55,depth:450}),p=>p.x>100&&p.x<W-100,air)
   objects.push({...p,id:k+40,k,group:i,kind:'air',flip:r()<.5});air.push(p)
  }
 }
 objects.sort((a,b)=>a.depth-b.depth)
 return {layout:'兩岸長卷',mirror:false,native:false,banks,ground,openWater,shore,objects,subject:null,trees,lilies}
}
// One weather system. Secondary majors are local pigment, mist, light or
// water rhythms — never five incompatible skies or a second physical sun.
function pairMajorAccents(s){
 c=ctx
 const tones=['#f2e7c6','#ffe7a1','#b6dce5','#d8e9b7','#df8f62','#ddd5b8','#e9c9bd','#def1ef','#d98e70','#c5d7e1','#f7e2ad','#f5f0dd','#e0dfdf','#bac9d3','#f0d6ac','#916b80','#b6b5c7','#c9daed','#bdc8e2','#ffe5a1','#fff1bf','#e2daa2']
 for(let i=0;i<5;i++){
  if(i===2)continue
  const z=PAIR_ZONES[i],ids=s.groups[i].ms
  for(const m of ids){
   const r=rng(s.seed^((i+1)*4193+m*597)),x=z.x,y=i<2?304:z.y-105,t=tones[m]
   const a=night?.30:.32
   c.save();c.globalAlpha=a
   if([0,2,9,12,13,14,15,18].includes(m)){
    for(let j=0;j<6;j++)glow(x+(r()-.5)*180,y+(r()-.5)*100,145+r()*100,18+r()*28,t+'a0')
   }else if([6,7,11,21].includes(m)){
    for(let j=0;j<12;j++){const xx=x+(r()-.5)*210,yy=y+35+r()*150;line(xx,yy,xx+18+r()*72,yy+r()*3,t+'80',1+r()*3)}
   }else if(m===19){
    glow(x,y,240,155,'#ffe7a1');glow(x,z.y-55,185,70,'#ffdb94a0')
   }else if(m===17){
    for(let j=0;j<8;j++)glow(x+(r()-.5)*180,y-80+r()*80,12,12,t+'b0')
   }else if(m===16){
    for(let j=0;j<4;j++)glow(x+20*j,y+j*16,48,32,t+'90')
   }else {
    glow(x,y,215,130,t+'d0');glow(x,y+150,120,195,t+'65')
   }
   c.restore()
  }
 }
}
