const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
global.document={getElementById:id=>id==='painting'?global.painting??=createCanvas(1536,1024):{},createElement:()=>createCanvas(1536,1024)}
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
const code=html.split('<script>')[1].split('</script>')[0].split('Promise.all(Object.keys(atlas)')[0]
const dir=process.argv[2]||'/tmp/sosotarot-pair-test';fs.mkdirSync(dir,{recursive:true})
eval(code.replace('(()=>{','')+`
;(async()=>{
 await Promise.all(Object.keys(atlas).map(async k=>images[k]=await loadImage(Buffer.from(atlas[k],'base64'))))
 const eligibility=[
 [0,'曖昧','不知道對方怎麼想',true],[0,'戀愛','何時有進展',false],[0,'戀愛','男朋友在想什麼',true],[0,'單身','我何時脫單',false],[0,'桃花','他喜歡我嗎',false],[1,'工作','主管怎麼想',false],[0,'暗戀','尚未有對象',false]
 ]
 for(const [cat,sub,text,ok] of eligibility)assert.equal(pairEligible({cat,sub,text}),ok)
 const question={engine:PAIR_ENGINE,cat:0,sub:'曖昧',intent:8,text:'曖昧中的對象最近在想什麼？',days:0,situation:{who:'我與對方'}}
 const counts=ids=>ids.reduce((a,id)=>(a[id]=(a[id]||0)+(id>=40?1:id%10+1),a),{})
 function planned(plan){
  const result={};const add=id=>result[id]=(result[id]||0)+1
  for(const p of plan.objects){
   if(p.kind==='tree'){assert(plan.ground(p.x,p.y,20));p.flowers.forEach(f=>add(f.id));if(p.subject)add(p.subject.id)}
   else {add(p.id);if(['land','bamboo','rice'].includes(p.kind))assert(plan.ground(p.x,p.y,20));if(p.kind==='lotus')assert(plan.openWater(p.x,p.y,p.w*.74));if(p.kind==='water')assert(plan.openWater(p.x,p.y,p.w*.31))}
  }
  return result
 }
 let doubleSun=false,amplified=false
 for(let i=0;i<2000;i++){
  const s=drawPair(rng(i+1));assert(validPairSpread(s));const nums=s.groups.flatMap(g=>g.ms)
  doubleSun ||= nums.filter(x=>x===19).length===2
  amplified ||= s.groups.some(g=>g.ms.length>1)
  if(i<100){const plan=makePairPlan(s);assert.deepEqual(planned(plan),counts(s.groups.flatMap(g=>g.cards)));const o=pairInterpret(s,question);assert(o.groups.length===5&&o.head&&o.yes&&o.cells.length);assert(!o.head.includes('一定'))}
 }
 assert(doubleSun&&amplified)
 // Two Suns (different physical copies), one Moon, 15 distinct minor cards.
 const groups=[[19,[1,14,41]],[41,[3,21,47]],[18,[17,28,32]],[12,[6,24,55]],[10,[9,35,49],20,43]].map(([physical,cards,...extra],i)=>{
  const physicalMajors=[physical,...extra],ms=physicalMajors.map(x=>x%22)
  return {m:ms[0],ms,cards,physicalMajors,seed:100+i}
 })
 const special=pairCanonical({type:'pair',seed:27218,groups})
 const dense=pairCanonical({type:'pair',seed:901,groups:[[0,9,19,29],[1,8,18,39],[2,7,17,38],[3,6,27,37],[4,16,28,36]].map(([m,...cards],i)=>({m,ms:[m],physicalMajors:[m],cards,seed:i}))})
 const hands=[special,dense,...[15,92,323,797].map(i=>drawPair(rng(i)))]
 const sheet=createCanvas(1536,1024*3/2),g=sheet.getContext('2d')
 for(const [i,hand] of hands.entries()){
  state=hand;focus=-1;hide=false;const t=Date.now();paint()
  const found={};for(const p of marks){found[p.id]=(found[p.id]||0)+1;assert(p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H)}
  assert.deepEqual(found,counts(hand.groups.flatMap(g=>g.cards)))
  fs.writeFileSync(path.join(dir,'pair-'+(i+1)+'.jpg'),cv.toBuffer('image/jpeg',90));g.drawImage(cv,i%2*768,Math.floor(i/2)*512,768,512)
  console.log('PAIR',i+1,Date.now()-t+'ms',hand.groups.map(g=>g.ms.join('>')+':'+g.cards.join(',')).join(' | '))
 }
 fs.writeFileSync(path.join(dir,'sheet.jpg'),sheet.toBuffer('image/jpeg',90))
 console.log('PASS 2000 draws, 100 geometry/reading cases, six rendered sheets, 2-Sun/1-Moon & compound amplifier, dense exact counts')
})().catch(e=>{console.error(e);process.exitCode=1})
`)
