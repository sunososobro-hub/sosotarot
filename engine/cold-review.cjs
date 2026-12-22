const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const fixtures=[
[0,'曖昧',4,14,'認識一個月，見過兩次，現在適合主動邀約嗎？',[6],[1,14,27],{who:'我與對方',focus:'雙方意願',limit:'他人意願未定'}],
[0,'復合',9,0,'分手了三個月，還有復合可能嗎？',[21],[15,22,41],{who:'我與對方',stage:'已告一段落'}],
[1,'招募補人',0,30,'部門新人何時報到？',[17],[52,18,39],{}, {hire:true,phase:2,goal:0}],
[1,'轉職',7,0,'兩份工作 offer，一份遠端一份高薪，如何選？',[7],[31,25,46],{focus:'工作條件',limit:'時間有限'}],
[2,'收入',2,30,'接案尾款到期未入帳，後續進度如何？',[12],[35,27,32],{stage:'已行動，等待回覆',focus:'收入與收支'}],
[2,'投資',9,0,'這支股票下個月會上漲嗎？',[19],[3,5,39],{focus:'風險與不確定性'}],
[3,'考試',2,30,'已完成模擬考，距離考試一個月，準備進度如何？',[8],[7,24,37],{focus:'準備程度'}],
[3,'留學',6,0,'明年申請留學，需要先準備哪些條件？',[1],[30,21,43],{stage:'尚未採取行動',limit:'預算有限',focus:'申請與資格'}],
[4,'朋友',4,14,'朋友失業請我幫忙，我已經幫他投履歷，他又傳訊息給我，怎麼做？',[9],[10,28,35],{who:'我在協助他人',focus:'人情與支援'}],
[4,'同事',3,0,'共同負責的工作老是延遲，阻礙在哪？',[4],[4,26,38],{who:'我與對方',stage:'已遇到阻礙',focus:'合作分工'}],
[5,'手足',5,0,'兄弟姊妹一起照顧家人，誰能協調分工？',[14],[53,9,35],{who:'我與對方',focus:'照顧分工'}],
[5,'父母',4,0,'父母想要我每週回家，但我時間不夠，怎麼安排？',[11],[21,19,34],{who:'我與對方',limit:'時間有限',focus:'生活界線'}],
[6,'迷惘',7,0,'想學寫程式或攝影，怎樣比較？',[0],[6,16,37],{focus:'方向與價值'}],
[6,'個人成長',1,60,'練習一個新技能，兩個月有什麼結果？',[8],[7,36,2],{stage:'正在進行',focus:'能力與資源'}],
[7,'租屋',7,0,'兩間套房，一間便宜一間離公司近，怎麼選？',[11],[31,24,33],{focus:'費用與資源',limit:'預算有限'}],
[7,'寵物',8,0,'家裡貓咪一直叫是什麼原因？',[9],[3,30,53],{focus:'照顧與安排'}],
[8,'其他問題',6,0,'我要籌辦社區交換書活動，需要準備什麼？',[1],[5,30,14],{focus:'資源與條件',stage:'尚未採取行動'}],
[8,'其他問題',1,14,'已送出社團場地申請，兩週內有結果嗎？',[10,17],[23,30,8],{stage:'已行動，等待回覆'}],
[9,'居家風水',4,0,'家裡哪個地方適合調整？',[5],[14,26,28],{who:'自己',focus:'整體舒適度',spaces:['出入口','休息區','活動區','工作區','飲食區','清潔區','採光通風區','收納區']}],
[9,'夢境意象',8,0,'反覆夢到以前的家，可能代表什麼？',[18],[15,27,34],{focus:'失落或想念'}]
]
function engine(dir){return vm.runInNewContext(['card-data.js','context-data.js','interpret.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\nV18')}
function run(E,version){return fixtures.map(([cat,sub,intent,days,text,ms,cards,situation,extra],i)=>{
 const q={cat,sub,intent,days,text,situation,engine:version,...extra},s={ms,cards},o=E.interpret(s,q);
 assert(o.head&&o.yes&&o.no&&o.synthesis&&o.cells.length===8);return {id:i+1,q,s,head:o.head,scene:o.scene,detail:cards.map(o.detail),action:o.yes,avoid:o.no,synthesis:o.synthesis,cells:o.cells,check:o.check,verdict:o.verdict,role:o.context.role}
})}
if(require.main===module){const version=process.argv[2]||'V18.5',dir=process.argv[3]||__dirname;console.log(JSON.stringify(run(engine(dir),version),null,2))}
module.exports={fixtures,engine,run}
if(require.main===module&&(!process.argv[2]||process.argv[2]==='V18.5')){
 const E=engine(process.argv[3]||__dirname),r=run(E,'V18.5')
 const rules=[
 /見面邀約.*等待明確回應/,/分開.*雙方都願意/,/新人交接/,/交通時間.*書面薪資/,/付款方.*書面紀錄/,/無法判定/,/弱項.*剩餘時間/,/學校文件.*截止日/,/履歷已轉交.*繼續求職/,/交付責任/,/共同責任.*負擔/,/固定相處時段/,/興趣.*試學/,/一週.*練習/,/交通時間.*總成本/,/獸醫/,/場地.*參與人數.*分工/,/送件證明.*受理狀態/,/出入口.*採光通風區/,/夢中.*醒來/
 ]
 for(const [i,x] of r.entries()){
  assert.match(x.head+' '+x.action,rules[i],String(i+1))
  assert(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(x)))
  assert(x.s.cards.every(j=>x.synthesis.includes(E.rwsName(E.MINORS[j]))))
  assert.match(x.synthesis,/[火水風土]×[123]/)
 }
 assert.equal(new Set(r.map(x=>x.q.cat)).size,10);assert.equal(new Set(r.map(x=>x.q.intent)).size,10)
 assert.equal(r[5].verdict,'無法判定');assert.match(r[18].synthesis,/風×2.*候選/)
 assert.match(r[10].cells[5][1],/留意誰.*協調/);assert.match(r[17].synthesis,/命運之輪.*星星/)
 // Same question with distinct hands must change card-based synthesis and constraints.
 const x=r[9],other=E.interpret({ms:[19],cards:[0,2,3]},x.q)
 assert.notEqual(E.interpret(x.s,x.q).synthesis,other.synthesis)
 assert.notEqual(x.action,other.yes)
 console.error('PASS: 20 fixed cross-domain cases; all intents, card names, elemental contributions, factual guards, role and context, alternate hand')
}
