const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const root=path.resolve(__dirname,'..')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
new Function(html.split('<script>')[1].split('</script>')[0])
const bundle=html.split('// V18 ENGINE START\n')[1].split('// V18 ENGINE END')[0]
const files=['card-data.js','context-data.js','interpret.js'].map(x=>fs.readFileSync(path.join(__dirname,x),'utf8').trimEnd()).join('\n')+'\n'
assert.equal(bundle,files,'embedded offline engine matches source')
const E=vm.runInNewContext(bundle+'\nV18')
const tree=vm.runInNewContext(html.slice(html.indexOf('const QTREE='),html.indexOf('const askText='))+';\n({QTREE,cats,intents})')
const {QTREE,cats,intents}=tree
assert.equal(E.MAJORS.length,22)
assert.equal(E.MINORS.length,56)
assert.equal(new Set([...E.MAJORS,...E.MINORS].map(x=>x.name)).size,78)
for(const x of [...E.MAJORS,...E.MINORS]){
 assert(x.core&&x.strength&&x.challenge&&x.good&&x.bad)
 assert(Number.isInteger(x.value)&&Math.abs(x.value)<=2)
 assert([-1,0,1].includes(x.speed))
}
const allTopics=cats.flatMap((cat,d)=>[...QTREE[cat],...(d===8?[]:['其他'])].map(sub=>({cat:d,sub})))
for(const {sub} of allTopics)if(sub!=='其他')assert(E.TOPIC_ROWS[sub],sub)
const data={cat:4,sub:'朋友',intent:4,days:14}
const hand={ms:[9],cards:[10,28,35]}
function q(cat,sub,text,intent=4,days=14,extra={}){return {engine:'V18',cat,sub,text,intent,days,...extra}}
function read(h,question){return E.interpret(h,question)}
let a=read(hand,q(4,'朋友','朋友失業請我幫忙，我已幫他投履歷，現在怎麼做？'))
assert.equal(a.context.stage,1);assert.equal(a.context.role,'helper')
assert.match(a.head,/履歷已轉交/);assert.match(a.head,/繼續投其他職缺/)
assert.match(a.no,/不|不要|保證錄取/)
assert.match(a.detail(28),/焦慮|擔憂/);assert.match(a.cells[3][1],/桂竹9/)
assert(!a.cells[2][1].includes('桂竹9'))
assert.match(a.detail(35),/援助|支援/)
let b=read(hand,q(4,'朋友','朋友問我有沒有工作機會，我還沒幫他投履歷，現在要怎麼做？'))
assert.equal(b.context.stage,0)
assert.match(b.head,/履歷|職缺/)
let reply=read(hand,q(4,'朋友','朋友失業，我已經幫他投履歷，他又有傳訊息給我'))
assert.equal(reply.context.replied,true)
assert.match(reply.head,/回覆.*進度/)
const hireHand={ms:[17],cards:[52,18,39]}
let hire=read(hireHand,q(1,'招募補人','部門新人什麼時候到職？',0,30,{hire:true,phase:0,goal:0}))
assert.match(hire.head,/新人報到有望.*進度偏慢.*報到日還看不出來/)
assert.match(hire.yes,/現有人力/);assert(!/問主管|詢問人資|催促/.test(hire.yes))
let career=read(hand,q(1,'求職','我已經投履歷了，會收到面試嗎？',0))
assert.equal(career.context.stage,1)
assert.match(career.watch,/面試邀請/)
let notYet=read(hand,q(1,'求職','我還沒投履歷，什麼時候有機會？',0))
assert.equal(notYet.context.stage,0)
assert.equal(read(hand,q(1,'求職','如果投履歷會如何？')).context.stage,0)
const examples=[
 [0,'曖昧','我跟對方曖昧很久，該主動邀約嗎？',/見面|邀約/],
 [1,'升遷','這次我有升遷機會嗎？',/成果|職責/],
 [2,'借貸','我有朋友想借錢，我該怎麼做？',/用途|還款/],
 [3,'考試','我下個月要考試，現在怎做？',/測驗|錯題/],
 [4,'同事','我跟同事負責同一個案子，怎麼做？',/交付責任/],
 [5,'手足','我跟手足如何分配照顧責任？',/共同責任|負擔/],
 [6,'迷惘','我不知道該選哪個方向？',/低成本嘗試/],
 [7,'搬家','我準備搬家，要先做什麼？',/入住|退租|搬遷/],
 [8,'其他問題','我想整理一件事情的下一步',/可驗證的目標/]
]
for(const [cat,sub,t,rx] of examples){
 const r=read(hand,q(cat,sub,t))
 assert.match(r.yes,rx,sub+' → '+r.yes)
 assert(!/未定義|undefined|NaN/.test(JSON.stringify(r.cells)))
}
const fast=read({ms:[19],cards:[0,7,30]},q(3,'考試','考試怎樣準備？'))
const slow=read({ms:[12],cards:[23,28,36]},q(3,'考試','考試怎樣準備？'))
assert.notEqual(fast.head,slow.head);assert(fast.risk<slow.risk)
for(const [cat,sub] of [[2,'投資'],[2,'偏財'],[7,'買房'],[2,'借貸']]){
 for(const i of [0,1,2,3,5,6,7]){
  const r=read({ms:[19],cards:[0,7,39]},q(cat,sub,'接下來如何？',i))
  assert.match(r.head,/不能預測|現實決策/)
 }
}
let count=0,cardSeen=new Set(),headings=new Set()
const variants=[{cards:[10,28,35]},{cards:[52,18,39]},{cards:[4,24,29]},{cards:[0,7,30]}]
for(const {cat,sub} of allTopics)for(let intent=0;intent<10;intent++)for(const days of ([0,2].includes(intent)?[7,14,30,60,90]:[1,4].includes(intent)?[0,7,14,30,60,90]:[0]))for(let major=0;major<22;major++){
 const v=variants[(major+intent)%variants.length],ms=major===10||major===20?[major,17]:[major],s={ms,cards:v.cards}
 const question=q(cat,sub,'關於'+sub+'，想知道'+intents[intent],intent,days,{engine:'V18.5',hire:sub==='招募補人',phase:0,goal:0})
 const o=read(s,question),panel=E.facets(question,s,o)
 const text=[o.head,o.scene,o.check,...s.cards.map(o.detail),...panel.cells.flat(),panel.yes,panel.no].join(' ')
 assert(o.synthesis&&s.cards.every(i=>o.synthesis.includes(E.rwsName(E.MINORS[i]))))
 assert(o.head.length>3&&panel.cells.length===8&&o.idx>=0&&o.idx<=4&&o.risk>=1&&o.risk<=5)
 assert(!/undefined|NaN|\[object Object\]/.test(text),question.text+' '+text)
 assert(o.check.startsWith(days?days+' 天內｜':'觀察線索｜'))
 if(intent===9){assert(['偏向是','偏向否','尚不明朗','無法判定'].includes(o.verdict));assert.equal(panel.cells[1][0],'判斷依據')}
 assert(!/一定會|必定|保證會|百分之百/.test(text))
 if(sub!=='招募補人')assert(!/員額核准|新人報到|部門補人/.test(text))
 count++;headings.add(o.head)
}
for(let m=0;m<22;m++)for(let i=0;i<56;i++){
 const cards=[i,...[0,1,2,3].filter(j=>j!==i).slice(0,2)]
 const ms=[10,20].includes(m)?[m,17]:[m],r=read({ms,cards},q(0,'戀愛','最近交往狀況如何？',1))
 assert(r.detail(i).includes(E.MINORS[i].core));cardSeen.add(i)
}
for(let phase=0;phase<5;phase++)for(let goal=0;goal<4;goal++)for(let i=0;i<10;i++){
 if(goal&&goal<phase)continue
 let o=read(hireHand,q(1,'招募補人','部門招募如何？',i,30,{hire:true,phase,goal}))
 assert(!/undefined|NaN/.test(o.head+o.check))
}
console.log(JSON.stringify({cards:78,minorsIndividually:cardSeen.size,domains:cats.length,topics:allTopics.length,intents:intents.length,windows:5,batch:count,uniqueHeadings:headings.size,qualitative:examples.length+12,majorMinorPairs:22*56,hireStages:'PASS'}))
console.log('同牌跨領域：',examples.map(([d,s,t])=>s+'：'+read(hand,q(d,s,t)).head).join('\n'))
console.log('引薦案例：',a.head,'｜',a.no)
console.log('星景招募：',hire.head)

assert.equal(E.rwsName(E.MAJORS[9]),'隱者')
assert.equal(E.rwsName(E.MINORS[3]),'權杖四')
assert.equal(E.rwsName(E.MINORS[30]),'錢幣一')
assert.equal(E.rwsName(E.MINORS[53]),'錢幣皇后')
assert.equal(new Set([...E.MAJORS,...E.MINORS].map(E.rwsName)).size,78)
const pet=q(7,'寵物','貓咪一直叫，想知道是什麼原因',3,7,{engine:'V18.2'})
const pr=read({ms:[9],cards:[3,30,53]},pet)
assert(pr.context.cause&&pr.context.petCause)
assert.match(pr.head,/照顧需求.*環境變化/);assert.match(pr.yes,/時段.*獸醫/);assert.match(pr.cells[1][0],/觀察線索/)
assert(!read({ms:[9],cards:[3,30,53]},{...pet,engine:'V18.1'}).context.cause)
for(const sub of QTREE.玄學)for(let i=0;i<9;i++){
 const r=read(hand,q(9,sub,'想了解近期的感受',i,14,{engine:'V18.2'}))
 assert.match(r.head,/無法確認超自然原因/);assert.match(r.person,/不指認靈體/)
}
console.log('V18.2: 78 RWS names, new cause/legacy routing, 63 spiritual intent cases PASS')

const yesno=q(1,'工作','這個合作是否可行？',9,0,{engine:'V18.3'})
const yes=read({ms:[19],cards:[3,5,39]},yesno)
const no=read({ms:[16],cards:[9,22,29]},yesno)
const unclear=read({ms:[21],cards:[16,41,15]},yesno)
assert.equal(yes.verdict,'偏向是');assert.equal(no.verdict,'偏向否');assert.equal(unclear.verdict,'尚不明朗')
const spirit=q(9,'空間氣場','總覺得家中某處有好兄弟，是不是有靈體？',9,0,{engine:'V18.3'})
const sr=read({ms:[21],cards:[16,41,15]},spirit)
assert.equal(sr.verdict,'無法判定');assert.match(sr.head,/無法判定有或沒有/)
assert.match(sr.detail(16),/多種|各種可能解釋/);assert.match(sr.detail(41),/主導權/);assert.match(sr.detail(15),/過往記憶/)
assert(!sr.detail(15).includes('不代表外在靈體'));assert(!sr.detail(15).includes('人脈'));assert(!sr.check.includes('天內'))
assert.equal(read({ms:[19],cards:[3,5,39]},{...yesno,text:'是不是有鬼？'}).verdict,'無法判定')
assert.equal(read({ms:[19],cards:[3,5,39]},{...yesno,cat:2,sub:'投資'}).verdict,'無法判定')
assert.match(read({ms:[21],cards:[16,41,15]},{...spirit,intent:8}).head,/主景意象偏安定.*原因仍未確定/)
console.log('V18.3: yes/no/disagreement/unknown, spiritual cues, no duration and context guard PASS')

// Test common schemas, contextual contribution, synthetic fixtures only.
const newHand={ms:[21],cards:[16,41,15]}
const newQ=(cat,sub,intent,situation={},text='想了解目前情況')=>q(cat,sub,text,intent,0,{engine:'V18.4',situation})
for(const {cat,sub} of allTopics){
 const schema=E.situationSchema(cat,sub)
 const raw={who:'我與對方',stage:'正在進行',limit:'時間有限',focus:schema.focus[0],spaces:schema.spaces.slice(0,1)}
 const r=read(newHand,newQ(cat,sub,4,raw))
 assert(r.synthesis.includes(E.rwsName(E.MAJORS[21]))&&r.synthesis.includes('聖杯七')&&r.synthesis.includes('權杖皇后')&&r.synthesis.includes('聖杯六'))
 assert(!/undefined|NaN/.test(JSON.stringify(r.cells)+r.synthesis))
 assert(r.context.situation.focus===schema.focus[0])
 assert(r.yes.includes('時間')||r.yes.includes('時段'),sub+' '+r.yes)
}
const space=newQ(9,'居家風水',4,{who:'自己',focus:'採光通風',spaces:['休息區','收納區']},'套房要調整哪裡？')
const sr84=read(newHand,space)
assert(sr84.spatialSelection.length===2&&sr84.spatialSelection.every(x=>space.situation.spaces.includes(x)))
assert(!/陽台|客廳|玄關|出入口|工作區/.test(sr84.head+sr84.yes+sr84.synthesis))
const missing=read(newHand,{...space,situation:{}})
assert.equal(missing.spatialSelection.length,0);assert.match(missing.head,/未指定/)
const forged=read(newHand,{...space,situation:{spaces:['陽台','<script>'],focus:'<img>'}})
assert.equal(forged.spatialSelection.length,0);assert(!/<script>|<img>/.test(forged.synthesis+forged.head))
const dream=newQ(9,'夢境意象',8,{focus:'失落或想念'},'夢見以前的家')
const dr=read(newHand,dream);assert.match(dr.synthesis,/記憶|醒來後的感受/)
const work=newQ(1,'工作',4,{stage:'已行動，等待回覆',focus:'進度與交付',limit:'資訊不足'},'工作下一步？')
const wr=read(newHand,work);assert.match(wr.head,/等具體回覆/);assert.match(wr.yes,/核對一項/)
const another=read({ms:[9],cards:[0,28,35]},work);assert.notEqual(wr.synthesis,another.synthesis)
const fb=read({ms:[19],cards:[3,5,39]},newQ(9,'空間氣場',9,{spaces:['休息區']},'是否有靈體？'));assert.equal(fb.verdict,'無法判定')
const old=read(newHand,{...space,engine:'V18.3'});assert.equal(old.synthesis,'');assert.equal(old.spatialSelection.length,0)
console.log('V18.4: all 90 topic schemas, functional-zone filtering, stage/focus/limit, full hand interaction, older engine and factual guard PASS')
const workAlt=read(newHand,{...work,situation:{stage:'尚未採取行動',focus:'工作條件',limit:'預算有限'}})
assert.notEqual(wr.yes,workAlt.yes);assert.notEqual(wr.synthesis,workAlt.synthesis)
const allZones=E.situationSchema(9,'居家風水').spaces
const spaceAll={...space,situation:{spaces:allZones}}
const firstRank=read({ms:[21],cards:[0,1,2]},spaceAll).spatialSelection
const waterRank=read({ms:[21],cards:[10,11,12]},spaceAll).spatialSelection
assert.notDeepEqual(firstRank,waterRank);assert(firstRank.every(x=>allZones.includes(x))&&waterRank.every(x=>allZones.includes(x)))
console.log('PASS same hand/different inputs and different suit distributions change ranked zones')

// V18.6 batch: every topic x intent x window x main scene stays well-formed and deterministic.
let v6=0
for(const {cat,sub} of allTopics)for(let intent=0;intent<intents.length;intent++)for(const days of [0,7,90])for(let m=0;m<22;m++){
 const question=q(cat,sub,'關於'+sub+'，想知道'+intents[intent],intent,days,{engine:'V18.6',hire:sub==='招募補人',phase:0,goal:0}),h={ms:[m],cards:[(m*3)%40,(m*3+11)%40,40+m%16]}
 const o=E.interpret(h,question)
 assert(o.head&&!/undefined|NaN|\[object/.test(o.head+o.synthesis+o.cells.join()));assert.deepEqual(o.head,E.interpret(h,question).head);v6++
}
console.log('V18.6: '+v6+' batch interpretations PASS')
