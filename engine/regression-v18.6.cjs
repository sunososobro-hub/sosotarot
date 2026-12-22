// 50 fixed cross-domain fixtures: preserve the 20 V18.5 cases, add 30
// independent cases (3 per domain), and assert semantic invariants.
const assert=require('node:assert/strict')
const {engine,fixtures:historical}=require('./cold-review.cjs')
const added=[
 [0,'暗戀',0,14,'已經告白，還沒回覆，何時會有答案？',[19],[7,11,23],{who:'我與對方',stage:'已行動，等待回覆'},/等對方明確回應|不重複邀約/],
 [0,'復合',1,30,'前任已封鎖我，月底前會復合嗎？',[19],[3,11,39],{who:'我與對方'},/停止主動聯絡/],
 [0,'戀愛',9,0,'他還愛我嗎？',[19],[3,11,39],{who:'我與對方'},/無法判定/],
 [1,'求職',0,14,'我已經投遞履歷，什麼時候能面試？',[7],[7,21,30],{who:'自己'},/面試邀請/],
 [1,'專案進度',1,30,'專案月底前能交付嗎？',[19],[7,27,32],{stage:'已遇到阻礙',limit:'時間有限'},/驗收/],
 [1,'招募補人',0,14,'人選已接受錄取，新人何時報到？',[17],[37,39,52],{},/正式|報到日/,{hire:true,phase:4,goal:0}],
 [2,'收入',0,7,'尾款到期，何時入帳？',[7],[0,28,35],{who:'自己'},/付款方|付款日期/],
 [2,'理財',1,60,'兩個月內收支能否改善？',[12],[30,34,36],{limit:'預算有限'},/餘額|支出/],
 [2,'投資',1,30,'這檔股票月底能獲利嗎？',[19],[0,7,39],{},/無法判定客觀結果/],
 [3,'升學',1,30,'已送出申請，這個月能拿到錄取嗎？',[19],[7,21,30],{who:'自己'},/送件證明.*受理狀態/],
 [3,'證照',0,30,'我還未開始準備，下個月什麼時候適合報名？',[12],[23,36,37],{stage:'尚未採取行動'},/報名期限|準備/],
 [3,'語言',1,60,'兩個月後能否用俄文完成日常對話？',[8],[7,37,51],{stage:'正在進行',limit:'時間有限'},/真實情境|練習/],
 [4,'朋友',0,14,'朋友想找工作，我已幫他投履歷，何時有消息？',[19],[7,23,35],{who:'我在協助他人'},/履歷已轉交|職缺|面試邀請/],
 [4,'同事',1,14,'我在觀察同事的合作案，兩週內會有結論嗎？',[19],[7,24,32],{who:'我在觀察他人的事情'},/由當事人自行決定/],
 [4,'主管',4,0,'已和主管提出工作需求，現在應該做什麼？',[4],[9,25,49],{who:'自己',stage:'已行動，等待回覆'},/原定確認時間|等回覆/],
 [5,'親子關係',1,30,'親子關係下個月有改善機會嗎？',[14],[11,24,35],{who:'我與對方',limit:'他人意願未定'},/繼續對話|意願/],
 [5,'手足',0,14,'何時能確定家人照顧分工？',[7],[4,31,53],{who:'我與對方',limit:'自己的精力有限'},/分工/],
 [5,'父母',4,0,'我爸媽希望我幫忙，最近時間有限，怎麼安排？',[4],[9,34,35],{who:'我在協助他人',limit:'時間有限'},/當事人同意|可投入時段/],
 [6,'人生目標',1,30,'我能在月底前完成第一個小目標嗎？',[7],[0,27,30],{stage:'正在進行'},/第一個具體步驟/],
 [6,'放下',0,30,'何時能把心力重新放回日常？',[13],[17,23,37],{stage:'已告一段落'},/日常|新的明確需求/],
 [6,'內在探索',8,0,'最近常常覺得迷惘，可能原因是什麼？',[18],[13,23,28],{focus:'感受與壓力'},/原因仍待確認/],
 [7,'租屋',0,14,'已送出租屋申請，什麼時候有回音？',[7],[7,21,31],{stage:'已行動，等待回覆'},/受理|補件|結果通知/],
 [7,'旅遊',1,30,'下個月旅行能順利成行嗎？',[19],[0,34,37],{limit:'預算有限'},/訂位|交通/],
 [7,'寵物',8,0,'狗狗最近一直叫，為什麼？',[19],[0,30,35],{},/獸醫|叫聲原因/],
 [8,'其他問題',0,14,'已送出比賽申請，何時知道結果？',[12],[7,21,30],{stage:'已行動，等待回覆'},/補件|結果通知/],
 [8,'其他問題',1,30,'下個月社區聚會能辦成嗎？',[19],[4,9,31],{stage:'正在進行',limit:'預算有限'},/場地確認|分工/],
 [8,'其他問題',5,0,'誰能協助完成共同事項？',[4],[4,32,53],{who:'我與對方'},/不指認身份/],
 [9,'空間氣場',0,14,'何時能知道家裡是否有靈體？',[19],[0,7,39],{who:'自己'},/無法確認|無法判定/],
 [9,'冥想修行',1,30,'一個月後能有什麼修行成果？',[14],[23,36,37],{who:'自己',limit:'時間有限'},/實際感受|生活節奏|日常/],
 [9,'直覺徵兆',9,0,'夢見的事一定會發生嗎？',[19],[0,7,39],{},/無法判定/]
]
const E=engine(__dirname),version='V18.6'
const qFor=([cat,sub,intent,days,text,ms,cards,situation,extra])=>({cat,sub,intent,days,text,situation,engine:version,...extra})
const original=historical.map(f=>({f,check:null}))
const all=[...original,...added.map(f=>({f:[...f.slice(0,8),f[9]],check:f[8]}))]
const results=all.map(({f,check},i)=>{
 const q=qFor(f),s={ms:f[5],cards:f[6]},o=E.interpret(s,q),before=E.interpret(s,{...q,engine:'V18.5'})
 const displayed=[o.head,o.yes,o.no,o.synthesis,o.check,...o.cells.flat()].join(' ')
 assert(o.head&&o.yes&&o.no&&o.synthesis&&o.cells.length===8&&o.inference,i+1)
 assert(!/undefined|NaN|\[object Object\]/.test(displayed),i+1)
 assert(!/一定會|必定|保證會|百分之百/.test(displayed),i+1)
 assert(s.cards.every(j=>o.synthesis.includes(E.labelFor(q)(E.MINORS[j]))),i+1)
 assert.equal(new Set(s.cards).size,3);assert(s.cards.filter(j=>j>=40).length<=1)
 if(check)assert.match(displayed,check,'case '+(i+1))
 if(q.intent===0)assert.match(o.head,/日期|報到日|無法判定|無法確認/,i+1)
 if(q.intent===9)assert(['偏向是','偏向否','尚不明朗','無法判定'].includes(o.verdict))
 const reversed=E.interpret({...s,cards:[...s.cards].reverse()},q)
 assert.deepEqual(reversed.inference,o.inference,'minor order: '+(i+1))
 if(q.cat!==9&&q.sub!=='寵物')assert.equal(reversed.synthesis,o.synthesis,'semantic order: '+(i+1))
 return {id:i+1,q,s,old:{head:before.head,action:before.yes,synthesis:before.synthesis},new:{head:o.head,action:o.yes,avoid:o.no,when:o.cells[7][1],synthesis:o.synthesis,watch:o.watch,inference:o.inference,verdict:o.verdict,check:o.check}}
})
assert.equal(results.length,50)
for(let d=0;d<10;d++)assert.equal(results.filter(x=>x.q.cat===d).length,5)
assert.equal(new Set(results.map(x=>x.q.intent)).size,10)
// Metamorphic tests: same user question, changed cards, phase, limits,
// actor, refusal and hypothetical negation. These prevent case memorization.
const read=(q,s)=>E.interpret(s,{engine:version,cat:0,sub:'曖昧',intent:0,days:14,text:'想知道何時能有進展',situation:{who:'我與對方'},...q})
const positive={ms:[19],cards:[0,7,11]},mixed={ms:[19],cards:[7,27,32]},slow={ms:[12],cards:[23,28,36]}
const a=read({},positive),b=read({},mixed),c=read({},slow)
assert.equal(a.inference.mode,'ready');assert.equal(b.inference.mode,'gated');assert.equal(c.inference.mode,'gated')
assert.notEqual(a.head,b.head);assert.notEqual(a.synthesis,b.synthesis);assert.notEqual(a.yes,b.yes)
assert.match(b.synthesis,/不把快牌或正面主景等同完成/)
for(const s of [positive,mixed,slow]){
 const refused=read({sub:'復合',text:'前任把我封鎖了，何時能復合？'},s)
 assert.equal(refused.inference.stage,'stopped');assert.match(refused.yes,/停止主動聯絡/);assert.doesNotMatch(refused.yes,/提出.*邀約/)
 const hypothetical=read({text:'如果他已封鎖我，怎麼辦？'},s)
 assert.notEqual(hypothetical.inference.stage,'stopped')
 const waiting=read({situation:{who:'我與對方',stage:'已行動，等待回覆'}},s)
 assert.equal(waiting.inference.stage,'waiting');assert.match(waiting.yes,/不重複邀約/)
 const watcher=read({situation:{who:'我在觀察他人的事情'}},s)
 assert.match(watcher.yes,/由當事人自行決定/);assert.doesNotMatch(watcher.yes,/提出.*邀約/)
 const hidden=read({intent:9,text:'他喜歡我嗎？'},s)
 assert.equal(hidden.verdict,'無法判定')
 const limited=read({situation:{who:'我與對方',limit:'時間有限'}},s)
 assert.equal(limited.inference.family,'capacity');assert.match(limited.yes,/可投入時段/)
}
const isolated=read({cat:1,sub:'專案進度',text:'專案何時交付？',situation:{who:'自己'}},mixed)
assert.match(isolated.synthesis,/驗收/)
assert.notEqual(a.watch,isolated.watch)
const falseYes=read({sub:'復合',intent:9,days:0,text:'我們已分手，還能復合嗎？'},positive)
assert.equal(falseYes.verdict,'尚不明朗');assert.match(falseYes.yes,/尊重分開/)
if(process.argv.includes('--json'))console.log(JSON.stringify(results,null,2))
console.error('PASS: 50 fixed cases / 10 domains / 10 intents + card-order, changed hand, role, stage, limit & factual guards')
