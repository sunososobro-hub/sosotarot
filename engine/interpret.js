// No network, no random interpretation, no raw question echoed into result HTML.
const V18=(()=>{
const clip=(x,a,b)=>Math.max(a,Math.min(b,x))
const unique=a=>[...new Set(a.filter(Boolean))]
const roleRx=/(朋友|同事|家人|親人|父母|爸爸|媽媽|兒子|女兒|孩子|伴侶|男友|女友|老公|老婆|兄弟|姊妹|親戚|對方|他|她|它)/
const jobRx=/工作機會|求職|履歷|找[不步]?到?工作|失業|應徵|面試|錄取|報到|職缺|轉職|就業/
const helpRx=/幫|替|協助|推薦|引薦|介紹|轉介|代[為替]/
const moneyRx=/借錢|借款|借貸|沒錢|缺錢|還款|金錢援助|生活費/
// Match affirmative evidence only, not a proposed, negated, hypothetical or
// interrogative action. Clause-local, conservatively reject ambiguous facts.
function known(t,rx){
 for(const clause of t.split(/[，。！？；,!?;\n]/)){
  const c=clause.trim()
  for(const hit of c.matchAll(new RegExp(rx.source,rx.flags.replace('g','')+'g'))){
   const before=c.slice(Math.max(0,hit.index-15),hit.index),after=c.slice(hit.index+hit[0].length)
   if(/(?:還沒|尚未|未曾|沒有|沒能|不曾|不能|不想|不會|是否|有沒有|能不能|要不要|可不可以|該不該|想要|打算|準備|如果|假如|假設|可能|希望|預計|計畫|聽說|不確定|尚不清楚|還不知道|不知道|想|要|會|沒)(?:[^，。！？；]{0,8})$/.test(before)&&!/已經|已完成|已正式/.test(before))continue
   if(/^(?:嗎|呢|了嗎|了沒|與否|行不行|的話|是否)/.test(after))continue
   return true
  }
 }
 return false
}
const jobStages=[
 ['求職階段尚未明朗','先整理合適的職缺與申請資料','是否開始投遞並得到回音','準備好再投遞','別只等單一機會'],
 ['履歷已送出','保留其他投遞管道，等正式回覆','是否收到面試邀請','收到面試邀請再準備下一步','不要把投遞當成錄取'],
 ['已進入面試','整理相關經驗，準備下一輪或等待結果','是否收到正式結果或下一輪邀請','等正式通知再調整安排','不要把面試氣氛當成錄取'],
 ['已收到錄取通知','核對書面條件及可報到時間','雙方是否接受書面條件','接受條件後再安排交接','不要把口頭意向當成正式聘用'],
 ['已接受錄取','確認報到安排並完成必要交接','是否敲定正式到職日','日期確認後準備報到','日期未定不要做不可逆安排']
]
const hireStages=[
 ['招募階段尚未明朗','先按現有人力排定優先事項','是否有具體面試或人選消息','收到新消息再調整排程','不要把未報到的人算進工作安排'],
 ['員額待核准','暫按現有人力保留短期調度彈性','是否有正式員額核准','核准後再安排後續人力','不要把申請視為核准'],
 ['面試中','先整理新人交接重點','是否敲定人選並發出錄取通知','面試結果明朗後再確認交接','不要把面試當成錄取'],
 ['已發錄取通知','保留交接彈性，等待候選人回覆','候選人是否接受錄取','收到明確答覆後再排交接','不要把通知當成接受'],
 ['人選已接受錄取','先準備新人第一週的工作','是否確定報到日','日期敲定後再排正式交接','不要把尚未確認的日期當成定案']
]
const familyTags={
new:'新的嘗試或接觸機會',skill:'已有能力或可用經驗',clarity:'可以釐清問題',care:'善意與支持',order:'明確責任與規則',mutual:'雙方意願及合作',action:'實際推進與訊息',steady:'耐心與持續投入',change:'調整方向的空間',choice:'比較不同選項',hope:'保有改善的可能',success:'成果與穩定安排',resource:'可用資源及實質支援',
uncertain:'關鍵資訊仍不明朗',overload:'責任或投入可能超出負荷',boundary:'支援與責任界線容易失衡',control:'決策權或實際條件受限',conflict:'不同意見可能造成摩擦',isolation:'外部支持或聯繫有限',delay:'仍需時間，可能等候',loss:'原有期待或安排可能落空',anxiety:'壓力與反覆擔心可能影響判斷',scarcity:'實際資源不足'
}
const CARD_ROLES=['有決策或資源權限的人','能協調、照顧或提供支持的人','實際推進或執行的人','正在學習或傳遞初步消息的人']
const stageRx=[/投(?:遞|了|完|過)?履歷|頭履歷|送出履歷|履歷已送|履歷投出|履歷送了|提交履歷|投了職缺|已推薦|已引薦/,/正在面試|面試中|面試完|面試結束|面試了|已面試|已經面試|面試過|通過初試|進入面試/,/已收到(?:正式)?錄取|收到(?:正式)?錄取通知|已獲錄取|拿到offer|收到offer|拿到錄取/i,/已接受錄取|接受了錄取|已答應入職|等報到|已接受offer/i]
// Quick questions for the most asked combinations: [text, what to watch, what to do].
const PRESETS={
 '戀愛|0':[
  ['什麼時候會遇到對的人？','是否有認識新朋友的場合與後續聯絡','固定參加一個能認識新朋友的活動，聊得來的主動約下一次'],
  ['什麼時候適合告白？','對方是否主動回應、願意單獨見面','先約一次單獨相處，看對方的回應再決定要不要開口'],
  ['對方什麼時候會主動約我？','對方是否開始主動傳訊或提出邀約','拋一個好回的話題一次，之後留空間讓對方接'],
  ['這段感情什麼時候會穩定下來？','兩人是否談到彼此期待並安排固定相處','找輕鬆的時機說出自己的期待，也問對方的']
 ],
 '戀愛|1':[
  ['我跟喜歡的人會在一起嗎？','雙方是否都持續投入時間','提出一個具體邀約，用對方實際的回應判斷'],
  ['現在告白會成功嗎？','對方是否回應熱絡、願意再約','先確認相處是否自在，再清楚表達心意並接受任何答案'],
  ['這段關係能走得長久嗎？','遇到分歧時兩人是否願意談','挑一件常卡住的事，兩人講好一個做法試一陣子'],
  ['這次約會會順利嗎？','時間地點是否敲定、對方是否期待','先確認時間地點，準備一個備案，多聽對方說']
 ],
 '求職|0':[
  ['什麼時候會收到面試通知？','投遞後是否有回覆或面試邀約','挑最匹配的職缺調整履歷後投出，並記錄投遞日期'],
  ['什麼時候會拿到錄取通知？','招募方是否告知下一步與回覆日期','向招募窗口詢問預計回覆時間，同時繼續投其他職缺'],
  ['投出去的履歷何時有回音？','已投職缺是否有已讀、回覆或追問','過了約定或合理的等待時間，禮貌追問一次'],
  ['什麼時候適合換一批職缺投？','目前這批的回覆比例','回覆太少就先改履歷開頭或調整職務範圍，再投下一批']
 ]
}
function context(q){
 const t=(q.text||'').trim().slice(0,1200)
 const d=clip(Number(q.cat)||0,0,DOMAIN_FALLBACK.length-1),sub=q.sub||'其他問題'
 const refined=q.engine==='V18.5'||q.engine==='V18.6'
 const situation=(refined||q.engine==='V18.4')?cleanSituation(q.situation,d,sub):{}
 const subject=t.replaceAll('其他','')
 let topic=TOPIC_ROWS[sub]?sub:DOMAIN_FALLBACK[d]
 // When the label is relational or unspecified, use explicit event words
 // to identify the task while preserving the user's chosen category.
 const relational=d!==9&&([4,5,8].includes(d)||sub==='其他')
 const eventTopics=[
  [/借錢|借款|借貸|還款/,'借貸',2],[/股票|基金|投資|買幣|加碼/,'投資',2],
  [/面試|履歷|應徵|失業|求職|工作機會/,'求職',1],
  [/升學|錄取學校|申請大學/,'升學',3],[/考試|考證照|備考/,'考試',3],
  [/搬家|搬遷|入住新家/,'搬家',7],[/租屋|租房|租約/,'租屋',7],[/買房|購屋/,'買房',7],
  [/出國|留學簽證/,'出國',7],[/創業|開店/,'創業',1],[/復合|和好重新交往/,'復合',0],
  [/分手|結束關係/,'分手',0]
 ]
 const event=relational?eventTopics.find(([rx])=>rx.test(t)):null
 if(event)topic=event[1]
 let [goal,action,watch,gate,avoid,actor]=TOPIC_ROWS[topic]
 let now='尚未提供具體進度',when='先從可驗證的小步驟開始',kind=topic,relation=event?event[2]:d,stage=-1
 let role=roleRx.test(subject)&&(/幫|替|協助|代為|問我|找我|請我|介紹/.test(subject))?'helper':roleRx.test(subject)&&/他|她|它|朋友|同事|孩子/.test(subject)&&!/我們|我和|我跟|我與/.test(t)?'observer':'self'
 if(q.engine==='V18.6'&&d===0&&role==='observer'&&/我/.test(t)&&!/朋友|同事|孩子/.test(t))role='mutual'
 if(situation.who)role=({'自己':'self','我與對方':'mutual','我在協助他人':'helper','我在觀察他人的事情':'observer'})[situation.who]||role
 const job=jobRx.test(t),money=moneyRx.test(t)
 const support=role==='helper'||role==='observer'&&/幫|協助|求助|問我|找我|想借/.test(t)
 const sent=stageRx.findLastIndex(rx=>known(t,rx))
 const replied=known(t,/傳(?:了|過|來)?訊息給我|又有傳訊息|回(?:覆|訊|了訊息)|收到回覆|聯絡我/)
 const tried=known(t,/已經幫|已幫|幫過|已介紹|已推薦|已經借|已付|已經提供|已經談過|已聯絡|已發訊息|已送出申請|已提交|已報名|已簽約|已預約|已付款|已搬家|已送件|已經練習|已完成面談/)
 const refusal=known(t,/被拒絕|已拒絕|拒絕了|沒錄取|未錄取|已分手|分手了|取消了|已取消/)
 const resource=known(t,/失業|沒錢|缺錢|找[不步]到工作|沒收入|沒有收入|資金不足|付不出/)
 const delayed=known(t,/一直沒回|還沒回覆|沒有回覆|沒有消息|等了很久|延遲|延期|延後/)
 const contrast=/或是|還是|跟.*比|兩個|二選一|比較|選哪|要不要|是否該|繼續.*放棄/.test(t)
 const facts=[]
 if(d===9){
  // Spiritual topics are symbolic and reflective, not factual detection.
  kind='spiritual';role='self';now='先區分自己的感受與可確認的現象';when='先記錄一次，再觀察是否重複出現'
 }else if(q.hire||topic==='招募補人'){
  relation=1;kind='hiring';stage=clip(Number(q.phase)||0,0,4)
  ;[now,action,watch,when,avoid]=hireStages[stage]
  const gs=['新人報到','員額核准','人選敲定','接受錄取']
  goal=gs[clip(Number(q.goal)||0,0,3)]
  if(q.goal>0)watch=['','是否有正式員額核准','是否有正式錄取決定','是否收到接受錄取的回覆'][q.goal]||watch
  actor='用人決策者、招募窗口與候選人';gate='員額、人選意願和正式報到安排';role='observer'
 }else if(job&&topic!=='借貸'&&(support||['求職','失業','轉職','面試','工作'].includes(topic))){
  relation=1;kind='job';stage=sent+1;goal='求職進展'
  ;[now,action,watch,when,avoid]=jobStages[stage]
  gate='合適職缺、履歷與招募方的正式回覆';actor='求職者與招募方'
  if(support){
   kind='job-help';goal='協助找到工作';actor='求職者負責求職，招募方負責決定'
   if(stage>=1){
    action=stage===1?'告知對方履歷已轉交，留意正式回覆，讓對方繼續找其他職缺':stage===2?'可協助準備面試，但把應徵與結果交回對方':'協助核對必要安排，讓對方自己做職務決定'
    avoid='反覆催促招募方、替對方保證錄取或承擔求職結果'
    when=stage===1?'等招募方回覆；對方再聯絡時，先回覆目前已完成的進度':'對方有具體下一步需求時再協助'
    if(replied)action='回覆目前已完成的進度，問對方還需要哪一項具體協助；其餘交由招募流程'
   }else{
    action='先請對方提供最新履歷與可接受的職務；有合適缺再引薦'
    avoid='為了人情承諾職缺或代替對方決定'
    when='資料齊全、職缺確實合適時再引薦'
   }
   if(resource&&money)facts.push('對方另有生活資源壓力')
  }
  if(refusal){now='原有申請或安排受挫';action=support?'回覆對方目前的結果，若願意再協助尋找其他職缺':'整理這次經驗，改投其他匹配職缺';watch='是否有新的可行職缺或申請進度';when='有相符的新機會時再推進'}
 }else if(money&&support){
  relation=2;kind='money-help';goal='實質協助與資源界線';actor='需要協助的人與能提供支援的人'
  action='先確認對方需要的是哪種具體協助，僅承諾自己可承擔的範圍'
  if(/借錢|借款|借貸/.test(t)){action='先核對用途、金額和還款安排，再決定是否能負擔';gate='可核實的用途、金額及承擔能力'}
  watch='是否形成具體且可負擔的協助安排';avoid='替他人承擔無法負擔的財務責任';when='需求及自己可承擔的範圍明確後'
 }else{
  // Reusable cross-domain stages: concrete request, already acted, response,
  // setback, waiting. Use observable facts only; don't assert mental states.
  if(tried){now='已採取初步行動';action='先等這次行動的具體回應，再決定是否需要追加投入';when='已有回覆或到了原先約定的確認時間'}
  if(known(t,/已送出申請|申請已送出|已提交申請|已送件|已經報名/)){
   now='申請或報名已送出';action='保留申請紀錄，照規定補齊資料並等待正式通知';watch='是否收到受理、補件或結果通知';when='有正式補件或結果通知時'
  }else if(known(t,/已簽約|已簽租約|已確認入住|已完成付款/)){
   now='已有正式安排或付款';action='核對已確認的條件，保留紀錄並安排後續交接';watch='約定的下一步是否履行';when='依已約定的日期安排'
  }else if(known(t,/已經練習|已完成模擬考|做完模擬考|已考完|考完試/)&&relation===3){
   now='已有實際練習或考試進度';action='用已知結果整理弱項，按剩餘時間調整準備';watch='下一次測驗或正式成績的資訊';when='有成績或評量回饋後'
  }else if(event&&support){
   action='先確認對方需要的具體協助，自己可做的是：'+action;actor='當事人與提供協助者';avoid='替對方決定或承擔超過自己能力的責任'
  }
  if(refusal){now='先前安排已有挫折';avoid='反覆重做已被拒絕或取消的安排';when='出現新條件或有新的可行方案時'}
  if(replied){facts.push('已有聯絡或回應');if(support){action='先回覆對方目前能提供的具體協助，確認下一步由誰負責';avoid='把對方的再次聯絡視為必須繼續承擔的責任'}}
  if(delayed){facts.push('目前仍在等待回覆');if(!tried){when='等原先約定的時間，或出現新的可核實訊號'}}
 }
 if(resource&&!facts.some(x=>x.includes('資源')))facts.push('現有資源可能有壓力')
 if(replied&&kind.startsWith('job')&&support)facts.push('對方已有聯絡或回覆')
 if(delayed&&kind.startsWith('job'))facts.push('目前仍在等待回覆')
 if(refined){
  // Shared event patterns; no person's motives or hidden facts inferred.
  if(topic==='其他問題'&&/活動|聚會|讀書會|講座|義賣|市集/.test(t)){
   goal='活動準備與落實';action='確認場地、日期、參與人數與負責分工，先完成一項必要安排';watch='場地確認、參與回覆及分工是否到位';gate='場地、時間、參與意願及可用資源';avoid='未確認場地與需求就擴大投入';actor='主辦者、參與者與場地窗口'
  }
  if(known(t,/已(?:經)?(?:送出|提交|遞交|提出|寄出)[^，。！？；]{0,12}申請|申請已(?:經)?送出/)&&!kind.startsWith('job')&&kind!=='hiring'){
   goal='申請結果';now='申請已送出';action='保存送件證明，核對受理狀態、補件要求及原定審查時程';watch='是否收到受理、補件或正式結果通知';gate='申請紀錄及審查條件';when='有補件通知或到原定確認日再跟進';avoid='把受理當成核准，或在結果前做不可逆安排';actor='申請者與審查窗口'
  }
  if(['收入','生意財運','金錢'].includes(topic)&&known(t,/尾款到期|款項到期|逾期未(?:入帳|付款)|應收[款帳]逾期/)){
   now='已有到期款項待確認';goal='款項入帳';action='核對約定付款日與帳務紀錄，向付款方確認付款狀態並保留書面紀錄';watch='是否確認付款日期及實際入帳';gate='付款約定、帳務紀錄與必要支出';when='已到約定付款日即可核對，不必等待牌面時機';avoid='把尚未入帳的款項當成可用現金'
  }
 }
 const cause=Number(q.intent)===8||(['V18.2','V18.3','V18.4','V18.5','V18.6'].includes(q.engine)&&Number(q.intent)===3&&/為什麼|為啥|怎麼會|啥原因|什麼原因|何故|原因是|因為啥/.test(t))
 const petCause=topic==='寵物'&&cause
 if(petCause){
  goal='了解寵物行為';now='行為原因尚待確認'
  action='記錄叫聲出現的時段、位置與前後事件，查看飲水、食物、貓砂及環境變化；若持續異常，請獸醫評估'
  watch='行為是否與照顧需求或環境變化同時出現'
  gate='實際行為、基本照顧需求與環境變化'
  actor='照顧者';avoid='僅靠牌面判定寵物的身體狀況、情緒或靈異原因';when='現在即可開始記錄；持續異常時請專業評估'
 }
 const preset=PRESETS[q.sub+'|'+Number(q.intent)]?.find(p=>p[0]===t)
 if(preset)[,watch,action]=preset
 return {d,relation,topic,kind,goal,action,watch,gate,avoid,actor,role,stage,now,when,contrast,facts,resource,replied,tried,refusal,delayed,cause,petCause,situation}
}
function name(i){return i>=40?['猛虎','赤狐','赤馬','赤腹松鼠','揚子鱷','天鵝','鮭魚','小水獺','熊鷹','台灣藍鵲','遊隼','寬尾鳳蝶','台灣黑熊','梅花鹿','水牛','台灣野兔'][i-40]:['山櫻','蓮花','桂竹','稻穗'][Math.floor(i/10)]+(i%10+1)}
// V18.6: deterministic constraint graph, independent of minor draw order.
// Each card has a role (support / constraint / conditional resource); the
// strongest unresolved constraint gates *completion*, not the luck score.
// Gates express symbolic questions to verify, never a discovered fact.
const GATE_FAMILY={
 uncertain:'evidence',choice:'evidence',anxiety:'evidence',
 control:'authority',boundary:'consent',conflict:'consent',
 overload:'capacity',scarcity:'capacity',delay:'pace',isolation:'consent',loss:'closure'
}
const GATE_LABEL={evidence:'關鍵資訊',authority:'決定權與必要條件',consent:'雙方意願與界線',capacity:'可承擔的資源',pace:'等待與執行節奏',closure:'舊安排的收尾與替代方案'}
const GATE_SUPPORT={
 evidence:['clarity','skill','order'],authority:['order','skill','resource'],
 consent:['mutual','care','clarity'],capacity:['resource','steady','order'],
 pace:['steady','action','order'],closure:['change','hope','care']
}
const GATE_ACTION={
 evidence:'把已確認的內容與待查事項分開，只核對最影響下一步的一項',
 authority:'列出需要正式確認的必要條件及負責窗口',
 consent:'先確認相關當事人是否願意繼續及各自可接受的範圍',
 capacity:'把計畫縮成目前時間、資源可負擔的一步',
 pace:'確認下一個可觀察節點及原定確認時間',
 closure:'先處理未完成事項，保留可逆的替代安排'
}
const RELATION_186={
 closed:{now:'已知關係告一段落',watch:'分開原因是否有可驗證的改善，以及雙方是否自願重新接觸',action:'尊重分開的現況；只有在雙方都願意重新聯絡時，才談分開原因是否改善',avoid:'把懷念、一次回覆或牌面當成復合承諾'},
 stopped:{now:'已有拒絕或停止聯絡的訊號',watch:'對方是否在不受催促下自行、明確地表示願意聯絡',action:'停止主動聯絡及透過他人試探，把時間留給自己的日常安排',avoid:'繞過封鎖、反覆邀約或把沉默當作同意'},
 waiting:{now:'已提出接觸或邀約，仍在等回應',watch:'對方是否明確回應並提出具體安排',action:'保留對方回應空間，不重複邀約；先安排自己的生活',avoid:'用回訊速度猜測心意或反覆催促'},
 established:{now:'以既有伴侶關係為討論起點',watch:'能否就一項共同需求談妥並持續履行',action:'挑一件實際相處問題，先說自己的需求，再聽對方能接受的安排',avoid:'單方面承諾或要求對方立即表態'},
 exploring:{now:'尚待雙向互動的事實確認',watch:'是否有雙向、持續的聯絡及自願安排見面',action:'提出一次具體、可拒絕的邀約，依實際回應決定是否繼續',avoid:'把單次好感或自己的期待當成對方承諾'}
}
const SCENES='晨霧初開 雲隙透光 靜湖映月 春回大地 赤峰臨水 群山環抱 雙溪交會 飛瀑奔流 暗火藏峰 雪峰獨立 風雲流轉 清光分水 霧鎖重山 冰消雪霽 煙暖平湖 暮色深潭 雷動千山 疏星入夜 滿月湧潮 朝陽普照 雲開天光 山水同輝'.split(' ')
const labelFor=q=>x=>q.engine!=='V18.6'?rwsName(x):MAJORS[x.id]===x?SCENES[x.id]:name(x.id)
function relationStage186(c,t){
 // Explicit refusal/withdrawal takes precedence over hopeful cards and
 // coarse form fields. Do not infer a refusal merely from an unanswered text.
 if(known(t,/已封鎖我|把我封鎖了|封鎖了我|明確拒絕(?:我|聯絡|邀約)|拒絕了我的邀約|要求我不要聯絡|說不要再聯絡|說不想再聯絡|要求停止聯絡/))return 'stopped'
 if(known(t,/已(?:經)?分手|分手了|離婚了|已離婚|已結束關係|結束了關係/)||c.situation.stage==='已告一段落')return 'closed'
 if(c.situation.stage==='已行動，等待回覆'||c.delayed||known(t,/已(?:經)?(?:發訊息|傳訊息|邀約|告白)|提出邀約了|告白了/))return 'waiting'
 if(['戀愛','婚姻','遠距離','分手','第三者'].includes(c.topic)||known(t,/已(?:經)?交往|交往了|已(?:經)?結婚/))return 'established'
 return 'exploring'
}
function reason186({q,s,c,major,original,amplified,values,verifyOnly,verdict,action,avoid,when,head,future,outcome,now,synthesis,trend}){
 const cardLabel=labelFor(q)
 const intent=Number(q.intent),sit=c.situation,t=q.text||''
 const rel=c.relation===0,reflect=c.kind==='spiritual'||c.petCause
 const minors=s.cards.slice().sort((a,b)=>a-b).map(i=>MINORS[i])
 const support=minors.filter(x=>values(x)>0),constraints=minors.filter(x=>values(x)<0)
 const conditional=minors.filter(x=>values(x)===0)
 // Neutral slow cards are waiting conditions; court cards carry a resource
 // only if a real actor can perform the role. Favor explicit negative cards.
 const blockers=[...constraints.map(x=>({card:x,weight:2+Math.abs(values(x)),family:GATE_FAMILY[x.bad]})),
  ...conditional.map(x=>({card:x,weight:x.speed<0?2:1,family:GATE_FAMILY[x.bad]}))]
 if(values(major)<0)blockers.push({card:major,weight:3+Math.abs(values(major)),family:GATE_FAMILY[major.bad]})
 if(amplified&&values(original)<0)blockers.push({card:original,weight:2,family:GATE_FAMILY[original.bad]})
 const limitFamily={'時間有限':'capacity','預算有限':'capacity','自己的精力有限':'capacity','資訊不足':'evidence','他人意願未定':'consent'}[sit.limit]
 const rank=b=>b.weight+(b.family===limitFamily?2:0)+(rel&&b.family==='consent'?1:0)
 blockers.sort((a,b)=>rank(b)-rank(a)||a.card.name.localeCompare(b.card.name,'zh-Hant'))
 const bottleneck=blockers[0]
 const family=limitFamily||bottleneck?.family||null
 // A matching supportive tag is more relevant than a generic positive
 // score. A mismatch cannot be assumed to resolve the main constraint.
 const resources=[...support,...conditional.filter(x=>x.id>=40),...(values(major)>0?[major]:[])]
 const bridge=family?resources.find(x=>GATE_SUPPORT[family].includes(x.good)):resources[0]
 const held=constraints.length>0||values(major)<0||conditional.some(x=>x.speed<0)||Boolean(limitFamily)
 const fast=major.speed>0||minors.filter(x=>x.speed>0).length>=2
 const slow=major.speed<0||minors.filter(x=>x.speed<0).length>=2
 const mode=held?'gated':slow?'gradual':fast?'ready':'conditional'
 const stage=rel?relationStage186(c,t):null
 const blockedRelation=rel&&['stopped','closed','waiting'].includes(stage)
 const own=c.role==='self'||c.role==='mutual'
 const specialized=c.kind.startsWith('job')||c.kind==='hiring'||c.kind==='money-help'||c.now!=='尚未提供具體進度'
 const phase=specialized?'known':sit.stage==='已行動，等待回覆'?'waiting':sit.stage==='已告一段落'?'closed':sit.stage==='已遇到阻礙'?'blocked':sit.stage==='正在進行'?'active':'initial'
 let watch=c.watch.replace(/^是否/,'')
 if(rel){
  const r=RELATION_186[stage]
  // Keep topic-specific milestone (e.g. travel for distant relationships)
  // while applying hard relationship boundaries and observable consent.
  if(blockedRelation||stage==='exploring')watch=r.watch
  if(stage==='stopped'||stage==='closed'||stage==='waiting'){
   action=r.action;avoid=r.avoid;now=r.now
  }else if(stage==='exploring'&&['曖昧','暗戀','復合'].includes(c.topic)){
   action=c.topic==='曖昧'?'提出一次具體見面邀約，保留對方拒絕的空間':r.action
  }else if(stage==='established'&&family==='consent'&&c.topic!=='分手'){
   action=c.action+'；談妥雙方都能接受的安排'
  }
  if(!blockedRelation&&stage==='exploring'&&sit.limit==='他人意願未定')action+='；等待明確回應，不代替對方決定'
  if(c.topic==='復合'&&stage==='exploring'){
   action='先確認是否有雙方自願的重新聯絡；未確認前不主動追問復合'
   watch=RELATION_186.closed.watch;avoid=RELATION_186.closed.avoid
  }
 }
 // Synthesis: identify what would unlock a constraint, and what success
 // actually looks like. Names remain visible for all three minor cards.
 const names=a=>a.map(cardLabel).join('、')
 const main=(amplified?s.ms.map(i=>cardLabel(MAJORS[i])).join(' → '):cardLabel(major))
 const elementCounts=[0,0,0,0];for(const x of minors)elementCounts[x.id>=40?(x.id-40)>>2:Math.floor(x.id/10)]++
 const elementLine=elementCounts.map((n,i)=>n?['火','水','風','土'][i]+'×'+n:'').filter(Boolean).join('、')
 const group=[support.length?'可用助力 '+names(support):'',constraints.length?'牽制 '+names(constraints):'',conditional.length?'待落實 '+names(conditional):''].filter(Boolean).join('；')
 const gate=family?GATE_LABEL[family]:'將機會轉為實際安排'
 const reason=limitFamily?'已知限制是「'+sit.limit+'」'+(bottleneck?'；'+cardLabel(bottleneck.card)+'另提示「'+bottleneck.card.challenge+'」':''):bottleneck?cardLabel(bottleneck.card)+'的「'+bottleneck.card.challenge+'」':'主景與小牌未見突出的負向牽制'
 const secondary=unique(blockers.filter(b=>b.family!==family).map(b=>GATE_LABEL[b.family]))
 const aligned=blockers.filter(b=>b.family===family).length
 const otherResources=resources.filter(x=>x!==bridge&&x!==major)
 const link=family?(bridge?cardLabel(bridge)+'的「'+bridge.strength+'」可作為處理'+gate+'的方向，但須核實是否可用': '目前沒有直接對應'+gate+'的明確助力，不能把其他正面訊號當成限制已解除'):'把'+(bridge?cardLabel(bridge)+'的「'+bridge.strength+'」':'牌面的可能性')+'落到下一項可驗證行動'
 const coordination=[
  aligned>1?'多張牌指向同一道門檻，優先處理而非增加投入':'',
  secondary.length?'即使解除主要限制，仍須檢視'+secondary.join('、'):'',
  otherResources.length?(family?'其餘助力 '+names(otherResources)+'可維持投入，但不代替必要條件':'其餘助力 '+names(otherResources)+'須和主要行動一起落實'):'',
  conditional.some(x=>x.id>=40)?'宮廷牌的能力須有人實際承擔，不能當成已找到人選':''
 ].filter(Boolean).join('；')
 if(!reflect){
  synthesis=main+'以「'+major.core+'」定調。'+group+'。'+reason+'提示'+gate+'；'+link+'。'+(coordination?coordination+'。':'')+
   (held?'因此先確認條件，不把快牌或正面主景等同完成。':'因此可逐步推進，但仍要看實際回應。')+'以「'+watch+'」檢驗進展。'
 }
 // Preserve the earlier spiritual/pet branches and explicit A/B comparison;
 // those have different evidence and safety semantics.
 if(!reflect&&intent!==7&&!c.cause){
  const recurringFamily=c.d===5&&/每週|週末|每個禮拜/.test(t)&&sit.limit==='時間有限'
  if(!specialized&&!rel&&!recurringFamily&&own&&phase!=='waiting'&&phase!=='closed')action=c.action
  if(!rel&&!specialized&&phase==='waiting')action='保留已完成的紀錄，到原定確認時間核對'+watch+'，未確認前不重做'
  else if(!rel&&!specialized&&phase==='closed')action='先整理已知結果及未完成事項；'+c.action
  else if(!rel&&!specialized&&phase==='blocked'&&family)action=c.action+'；'+GATE_ACTION[family]
  else if(family&&!limitFamily&&own&&!blockedRelation&&phase!=='waiting'&&phase!=='closed'&&!specialized&&!verifyOnly&&!recurringFamily)
   action+='；'+GATE_ACTION[family]
  if(rel&&stage==='stopped')when='現在先停止聯絡；僅在對方自行明確表示願意時再評估'
  else if(rel&&(stage==='closed'||c.topic==='復合'))when='只有雙方自願重新接觸、且分開原因有實際改善時才談下一步'
  else if(rel&&stage==='waiting')when='等對方明確回應，不設定催促或再次邀約的日期'
  else if(!specialized&&(phase==='waiting'||phase==='closed'))when=phase==='waiting'?'收到回覆或原定確認日再跟進':'有新的明確需求或條件再行動'
  else if(!specialized&&(intent===0||intent===1))when=held?'先核對'+gate+'，條件到位再推進':'先做可逆的一步，收到實際回應再承諾'
  if(c.role==='observer'&&c.kind!=='hiring')action='觀察'+watch+'；由當事人自行決定，不替對方行動'
  else if(c.role==='helper'&&!specialized)action='先取得當事人同意；可協助的是：'+c.action
  const limits={'時間有限':'只保留一個可投入時段','預算有限':'不增加未確認支出，先用現有資源','資訊不足':'先核對一項能驗證的資訊','他人意願未定':'尊重對方決定，不代替對方承諾','自己的精力有限':'縮小投入範圍並保留休息'}
  if(sit.limit&&!action.includes(limits[sit.limit])&&!recurringFamily&&!(rel&&['stopped','waiting','closed'].includes(stage)&&sit.limit==='他人意願未定')&&!(rel&&stage==='exploring'&&sit.limit==='他人意願未定'))action+='；'+limits[sit.limit]
  trend=held?'取決於條件是否解除':slow?'宜循序觀察':fast?'可能先出現較快的行動或消息':'需看下一個實際回應'
  const qualifier=rel&&stage==='stopped'?'目前以停止聯絡為先':rel&&stage==='closed'?'不能判定會重新建立關係':rel&&stage==='waiting'?'先等對方明確回應':held?'須先確認'+gate:support.length?'有可利用的推進條件':'仍需實際回饋'
  outcome=c.goal+'：'+qualifier
  if(intent===0&&!verifyOnly){
   const timing=rel&&blockedRelation?qualifier:held?'先確認'+gate+'，再看'+watch:slow?'宜循序觀察'+watch:fast?'可先留意'+watch+'的消息或安排':'先看'+watch
   head=timing+'；確切'+(c.kind==='hiring'&&!q.goal?'報到日':'日期')+'仍無法判定'
   future='在觀察期內先看'+watch+'；'+(held||slow?'這可能只是前置進展，不代表目標完成':'有進展也需確認是否真正完成目標')
  }
  if(intent===1&&!verifyOnly){
   head=c.goal+'：'+qualifier+'；'+(q.days?'期限內':'後續')+'留意'+watch
   future='先用下一個可核實訊號評估：'+watch+'；'+(held?'若條件未解除，結果可能維持未定或延後':'確認實際成果後才視為完成')
   if(rel&&blockedRelation)future=stage==='stopped'?'尊重停止聯絡的要求；不以觀察期作為再次聯絡的期限':'不預設關係恢復；留意'+watch
  }
  if(intent===4&&!verifyOnly)head=action.split('；')[0]
 }
 if((rel||!reflect)&&verifyOnly){
  // No claims about hidden feelings, infidelity, medical outcomes, market
  // moves, or other externally verifiable facts. No promise of a date.
  if(intent!==9)head=rel?'牌面無法確認對方心意或關係事實；以實際言行與明確意願為準':'牌面無法判定客觀結果或日期；以可核實資訊為準'
  future='以可核實的資訊為準；不把牌面吉凶當作事實'
  outcome=head
  if(rel&&!blockedRelation&&own&&c.topic!=='第三者'&&c.topic!=='分手'&&c.topic!=='復合')action='以雙方實際互動及明確意願為準；'+c.action
 }
 if(!reflect&&!c.cause&&intent!==9&&!verifyOnly&&rel&&blockedRelation){
  if(intent===2)head=RELATION_186[stage].now+'；'+qualifierText(stage)
  if(intent===6)head=stage==='stopped'?'尊重停止聯絡的界線':stage==='closed'?'先確認雙方自願及分開原因是否改善':'先等明確回應，不重複邀約'
 }
 const windowHint=held||slow||blockedRelation?'觀察前置條件和實際訊號；不預設期限內完成':'觀察下一項實際回饋；不是完成日期的預測'
 // Only fixed vocabulary / card data is rendered as HTML. Never echo q.text.
 return {action,avoid,when,head,future,outcome,now,synthesis,trend,inference:{mode,family,stage,phase,bridge:bridge?cardLabel(bridge):null,bottleneck:bottleneck?cardLabel(bottleneck.card):null,watch,windowHint}}
}
function qualifierText(stage){return stage==='stopped'?'尊重界線':stage==='closed'?'不預設關係重啟':'先等明確回應'}

// The main scene sets the reading; change/amplifier cards preserve the
// transition rather than silently replacing the first main card.
function interpret(s,q){
 const cardLabel=labelFor(q)
 const reasoning=q.engine==='V18.6',refined=q.engine==='V18.5'||reasoning,layered=refined||q.engine==='V18.4',modern=layered||q.engine==='V18.3',binary=Number(q.intent)===9,noWindow=!q.days
 const c=context(q), m=s.ms.at(-1), major=MAJORS[m], cards=s.cards.map(i=>MINORS[i])
 const original=MAJORS[s.ms[0]],amplified=s.ms.length>1
 const changing=/分手|離職|放下|疏遠/.test(c.topic)||c.refusal
 const values=x=>changing&&x.good==='change'&&['死神','高塔','聖杯八','寶劍六','寶劍十'].includes(x.name)?Math.max(0,x.value):x.value
 const mv=amplified?values(major)*.8+values(original)*.2:values(major)
 const score=mv*.7+cards.reduce((sum,x)=>sum+values(x)*.1,0)
 const idx=score>=1.15?4:score>=.30?3:score<=-1.15?0:score<=-.30?1:2
 const speed=(major.speed*.7+cards.reduce((v,x)=>v+x.speed*.1,0))
 const slow=speed<=-.25,fast=speed>=.25
 let trend=slow?'進度偏慢':fast?'變化可能較快':'進度仍需條件配合'
 const negative=cards.filter(x=>values(x)<0)
 const strong=cards.filter(x=>values(x)>0)
 const neutral=cards.filter(x=>values(x)===0)
 let risk=clip(Math.round(2.5-score*.65+negative.length*.35+(c.resource?.4:0)+(c.delayed?.2:0)+(c.refusal?.3:0)),1,5)
 const verifyOnly=(reasoning&&(/醫療|診斷|生病|懷孕|死亡|病情|會不會中獎|中樂透|彩票|彩券/.test(q.text||'')||c.topic==='第三者'||c.relation===0&&/內心|心裡|心裏|想我|愛我|喜歡我|還愛|真心|對我有沒有感覺|對我有感覺|對我(?:的)?想法|對我(?:的)?感情|心意如何/.test(q.text||'')))||c.kind==='spiritual'||/靈體|好兄弟|鬼魂|鬧鬼|附身|卡陰|中邪|冤親債主|鬼|靈異|下咒|詛咒|害我|跟蹤我|監視我|偷竊|偷錢|外遇|出軌|懷孕|病因|疾病|癌症|投資|股價|報酬|賭博/.test(q.text||'')||['投資','偏財','買房','借貸'].includes(c.topic)
 // Decision tendency is based on agreement across cards, not luck grade.
 // Uncertainty cards and disagreement can withhold a yes/no tendency.
 const decisive=cards.filter(x=>values(x)!==0),confidenceGap=cards.some(x=>['uncertain','choice','conflict'].includes(x.bad)&&values(x)<=0)
 const positiveVotes=decisive.filter(x=>values(x)>0).length,negativeVotes=decisive.filter(x=>values(x)<0).length
 const signed=values(major)>0?1:values(major)<0?-1:0
 const yesSignal=signed>0&&negativeVotes===0&&positiveVotes>0&&!confidenceGap
 const noSignal=signed<0&&positiveVotes===0&&negativeVotes>0&&!confidenceGap
 let verdict=binary?(verifyOnly?'無法判定':yesSignal?'偏向是':noSignal?'偏向否':'尚不明朗'):null
 const court=s.cards.find(i=>i>=40)
 let person=court===undefined?(c.role==='helper'?c.actor+'（非牌面指認）':'未指向特定人物；'+c.actor):CARD_ROLES[court%4]+'；可留意'+c.actor+'（不指認身份）'
 const lens=DOMAIN_LENSES[c.relation]
 let action=c.action,avoid=c.avoid,when=c.when
 const obstruction=negative.slice().sort((a,b)=>values(a)-values(b))[0]||cards.find(x=>['boundary','control','overload','delay','uncertain','anxiety','scarcity'].includes(x.bad))||major
 const restriction=obstruction.bad
 // Shared policy: respect agency, actual evidence, boundary and reversibility.
 // These rules apply to all topics, rather than a single hand / question.
 if(c.kind==='job-help'){
  if(c.stage>=1&&(major.bad==='isolation'||restriction==='anxiety'||restriction==='boundary'||risk>=3)){
   action=c.replied?'如實回覆履歷已轉交的進度，讓對方繼續求職；不替他保證結果':'先讓對方知道履歷已轉交，等待正式回覆；請他繼續投其他職缺'
   if(c.stage>1)action=c.action
   avoid='反覆催招募方、保證錄取，或把對方的求職責任攬到自己身上'
  }
 }else if(c.kind==='hiring'){
  // An observer of hiring should not be told to chase decision makers.
 }else if(c.kind==='money-help'){
  avoid=c.avoid
 }else if(c.role==='helper'&&['boundary','overload','anxiety','scarcity','control'].includes(restriction)){
  avoid='替對方做決定或承擔超過自己能力的責任；'+c.avoid
 }else if(c.role==='observer'&&c.d!==6){
  action='留意'+c.watch+'，不代替當事人決定'
 }else if(c.refusal){
  action='尊重目前的結果，保留其他選擇；'+c.action
 }else if(!c.tried){
  // Select an actionable strategy based on the dominant shadow and
  // opportunity, not on the luck label alone.
  if(risk>=3&&['boundary','overload','scarcity'].includes(restriction)){
   action='先限定自己可負擔的時間或資源，再'+c.action
  }else if(risk>=3&&['control','uncertain'].includes(restriction)){
   action='先確認'+c.gate+'；'+c.action
  }else if(risk>=3&&restriction==='conflict'){
   action='先釐清各方不同需求；'+c.action
  }else if(risk>=3&&['delay','anxiety','isolation'].includes(restriction)){
   action='不急著加大投入；'+c.action
  }else if(risk>=3&&restriction==='loss'){
   action='先保留替代方案；'+c.action
  }else if(fast&&strong.some(x=>x.good==='action'||x.good==='new')){
   action='可先小步推進：'+c.action
  }
 }
 if(c.when==='先從可驗證的小步驟開始'){
  when=slow?'先完成準備；等下一步有明確訊號再推進':fast?'近期先做可逆的一步；重要承諾等條件確認':'可先做準備，等'+c.gate+'明確後再推進'
 }
 const outlook=idx>2?c.goal+'有望':idx<2?c.goal+'仍有阻力':c.goal+'尚不明朗'
 let outcome=outlook
 if(c.kind==='hiring'&&c.stage===4)outcome='人選已接受，報到仍待確認'
 if(c.kind==='job'&&c.stage===4)outcome='已接受錄取，後續看報到安排'
 const next=c.watch.replace(/^是否/,'')
 let head
 switch(Number(q.intent)){
  case 0:head=outcome+'，'+trend+'，'+(c.kind==='hiring'&&!q.goal?'報到日還看不出來':'確切日期仍看不出來');break
  case 1:head=outcome+'；'+(idx>2?'有利條件仍須落實':idx<2?'不要把阻力當成定局':'先看'+next);break
  case 2:head=(c.now==='尚未提供具體進度'?outcome:c.now)+'；'+trend+'，留意'+next;break
  case 3:head='主要留意'+(restriction==='anxiety'?'等待與壓力':restriction==='boundary'?'付出與責任界線':restriction==='scarcity'?'實際資源':restriction==='delay'?'進度與等待':restriction==='loss'?'原有安排變動':restriction==='control'?'條件與決策權':restriction==='conflict'?'立場落差':restriction==='overload'?'投入超出負荷':'資訊尚未明朗')+'；'+trend;break
  case 4:head=action;break
  case 5:head=court===undefined?'先看'+c.actor+'的實際行動；牌面未指認個人':CARD_ROLES[court%4]+'可能影響進度，身份仍未知';break
  case 6:head='先確認'+c.gate+'；'+(slow?'留出準備時間':'再決定下一步');break
  case 7:head='以'+c.gate+'比較選項；'+(risk>=3||slow?'先保留退路，不急著承諾':'先試可驗證且可調整的一項');break
  default:head=outcome
 }
 // Card-level readings retain individual meaning and contextualize the
 // material role: not all same-rank cards have the same interpretation.
 // Translate symbolic meanings into the selected kind of experience, rather
 // than repeating general relationship/work vocabulary in a spiritual topic.
 function spiritualCue(card){
  const spatial=['空間氣場','居家風水','異常感受','其他問題'].includes(c.topic)
  const tags={
   new:spatial?'留意近期是否更換物品或環境安排':'留意近期出現的新經驗',
   skill:spatial?'善用熟悉的觀察方式，核對現象能否重現':'用熟悉的方法整理自己的經驗',
   clarity:spatial?'把實際看見或聽見的事與直覺分開':'區分記得的細節與後來的解釋',
   care:spatial?'照顧自己的安心感，不必勉強靠近不舒服的地方':'溫和照顧自己的感受與界線',
   order:spatial?'檢查日常使用習慣與空間安排':'建立可持續的日常節奏',
   mutual:spatial?'若需要，請可信任的人一起觀察同一環境':'尊重自己與他人的不同感受',
   action:'試做一項無負擔、可還原的實際調整',
   steady:spatial?'對照平常與特殊時段有何差別':'觀察反覆出現的感受和習慣',
   change:spatial?'核對近期環境前後有何變化':'回想近期生活經驗的轉變',
   choice:'保留幾種解釋，不急著選定其中之一',
   hope:'把注意力放在可改善及可掌握的部分',
   success:spatial?'象徵整體與安定，先維持正常生活':'整理已有的體會，不必追求特殊結果',
   resource:spatial?'核對實際空間、光線及聲音':'以可負擔的時間、資源支持自己',
   uncertain:spatial?'感受可能有多種解釋，先記錄具體現象':'資訊不足，暫緩給經驗定性',
   overload:'減少因反覆猜測造成的負擔',
   boundary:'保留舒服的空間和個人界線',
   control:refined&&!spatial?'區分夢中受困的感受與現實可選擇的行動':'先看自己能控制的安排',
   conflict:'分開看互相矛盾的線索',
   isolation:'比較獨處與有人陪伴時的感受',
   delay:'不催促自己立即找出答案',
   loss:'核對是否因近期改變而產生陌生感',
   anxiety:'如果感到不安，先讓自己安心再觀察',
   scarcity:refined&&!spatial?'留意近期生活負擔、支持與休息':'不需要昂貴器具或儀式才能觀察'
  }
  // These cues follow the distinctive meaning of the cards, wherever the
  // topic is selected; not a fixed spread-specific answer.
  if(card.name==='聖杯六')return '留意熟悉的場景是否勾起過往記憶或聯想'
  if(card.name==='權杖后')return '保有自己的判斷與主導權，不因不確定感而失去生活節奏'
  if(card.name==='聖杯七')return '先比較各種可能解釋，別把尚未確認的感受當成事實'
  const tag=values(card)<0?card.bad:card.good
  return tags[tag]||'把主觀感受和可核對的事實分開'
 }
 function implication(card){
  const positive=values(card)>0,neg=values(card)<0,tag=positive?card.good:neg?card.bad:card.good
  let link
  if(c.petCause){
   const table={care:'留意基本照顧需求與日常互動',resource:'觀察基本用品及活動空間',order:'注意每天的安排是否改變',isolation:'觀察牠獨處或有人陪伴時的差異',uncertain:'記錄叫聲出現的情境，不猜測原因',anxiety:'觀察是否有新刺激或環境變化',steady:'比較不同時段的日常行為',new:'留意近期是否出現新事物'}
   link=table[tag]||'從近期行為及環境變化找可核實線索'
  }else if(c.kind==='spiritual'){
   link=modern?spiritualCue(card):'把此意象作為觀察提示：'+familyTags[tag]+'；不代表外在靈體'
  }else if(c.kind==='job-help'){
   const table={care:'善意與引薦可以幫忙，但不等於必須包辦',resource:'實質推薦或資源協助有作用，仍需保留自己的界線',anxiety:'求職困境可能引發擔心；牌面無法判定是誰的心情',delay:'引薦和招募回覆需要時間',boundary:'協助不等於承擔他人的求職結果',isolation:'讓求職者保有獨立選擇，不必替他解決全部問題',success:'有利於形成實際機會，仍要看正式通知'}
   link=table[tag]
  }else if(c.kind==='hiring'){
   const table={resource:'有利於人力或實際資源安排',success:'人選或交接有望落實，仍待通知',care:'有機會遇到願意加入的人',mutual:'雙方對職務的期待有機會接近',delay:'招募流程仍需時間',control:'用人條件與核准流程可能限制進度',anxiety:'空缺等待或不確定性可能增加壓力',scarcity:'預算或人力條件可能不足'}
   link=table[tag]
  }
  if(!link)link=neg?'留意'+lens[1]+'：'+familyTags[tag]:positive?'有利於'+lens[0]+'：'+familyTags[tag]:'可用於'+lens[0]+'，但需要看'+c.watch.replace(/^是否/,'')
  return link
 }
 const detail=i=>{
  const x=MINORS[i],v=values(x)
  if(modern&&c.kind==='spiritual')return x.core+'。'+spiritualCue(x)+'。'
  if(i>=40&&(c.petCause||c.kind==='spiritual'))return x.core+'。'+implication(x)+'。'
  if(i>=40)return x.core+'；'+x.strength+'。'+x.challenge+'；可留意'+c.actor+'的實際作為。'
  return x.core+'。'+(v<0?x.challenge:v>0?x.strength:x.strength+'；'+x.challenge)+'；'+implication(x)+'。'
 }
 let scene=(amplified?'先有'+original.core+'，再轉向':'')+major.core+'。'+(major.value<0?major.challenge:major.strength)+'；'+(c.kind.startsWith('job')||c.kind==='hiring'?implication(major):'就'+c.goal+'而言，'+(slow?'適合先觀察與準備':fast?'宜先採取可調整的行動':'仍需配合實際條件'))+'。'
 const pro=strong.map(x=>name(x.id)+' · '+x.strength)
 if(major.value>0)pro.unshift('主景 · '+major.strength)
 if(court!==undefined)pro.push(name(court)+' · '+MINORS[court].strength)
 if(!pro.length&&neutral.length)pro.push(name(neutral[0].id)+' · '+neutral[0].strength)
 const con=negative.map(x=>name(x.id)+' · '+x.challenge)
 if(major.value<0)con.unshift('主景 · '+major.challenge)
 if(c.resource)con.push('情境 · 現有資源壓力')
 if(!con.length)con.push((slow?'節奏 · ':'仍需留意 · ')+obstruction.challenge)
 let future=['投資','偏財','買房','借貸'].includes(c.topic)?'不以牌面推斷收益或決定交易；觀察實際條件':outcome+'；'+trend
 let now=(c.now==='尚未提供具體進度'?c.goal+' · '+major.core:c.now)+(c.facts.length?'；'+c.facts.join('、'):'')
 if(['投資','偏財','買房','借貸'].includes(c.topic)){head=Number(q.intent)===4?action:'先以'+c.gate+'評估；牌面不能預測獲利或替代現實決策'}
 // A cause reading separates symbolic leads from actual evidence. This is
 // deliberately not a diagnosis or assertion about someone else's intentions.
 const causeLeads={new:'近期新變化',skill:'經驗或執行方式',clarity:'尚未核對的資訊',care:'照顧與需求',order:'規則與日常安排',mutual:'互動與需求落差',action:'近期採取的行動',steady:'長期習慣與節奏',change:'前後條件的變化',choice:'不同選項與期待',hope:'期待與實際條件',success:'現有成果與條件',resource:'可用資源',uncertain:'不完整的資訊',overload:'負擔過重',boundary:'責任或空間界線',control:'限制與決定權',conflict:'不同需求或安排',isolation:'聯繫或支持較少',delay:'等待與時間安排',loss:'原有安排的變動',anxiety:'擔心與壓力',scarcity:'資源不足'}
 if(c.cause||c.kind==='spiritual'){
  const lead=causeLeads[restriction]||'尚未釐清的條件'
  const extra=unique(cards.map(x=>causeLeads[values(x)<0?x.bad:x.good])).filter(x=>x!==lead).slice(0,2).join('、')
  if(c.cause){
   head='牌面提示先看'+lead+'，再核對'+c.gate+'；原因仍待確認'
   future='先觀察'+c.watch.replace(/^是否/,'')
   now=(c.now==='尚未提供具體進度'?'原因尚待確認':c.now)+(c.facts.length?'；'+c.facts.join('、'):'')
   action=c.action;avoid=c.avoid;when=c.when==='先從可驗證的小步驟開始'?'現在先記錄或核對，等有新線索再判斷':c.when
   if(c.petCause){head='先從日常照顧需求與環境變化找線索；牌面不能確定叫聲原因';person='照顧者可觀察；牌面不指認特定人物'}
   if(['投資','偏財','買房','借貸'].includes(c.topic))head='先核對'+c.gate+'；牌面不能確定原因或交易結果'
  }
  if(c.kind==='spiritual'){
   action=c.action;avoid=c.avoid;when=c.when;person='不指認靈體或他人；'+c.actor
   const spiritualHeads=['先觀察感受的變化，無法判定確切日期','意象指向'+c.goal+'，仍須看實際感受','先看'+c.watch.replace(/^是否/,'')+'的變化','意象提示留意'+lead,'可以先'+c.action,'留意'+c.actor+'的可核實觀察','先確認'+c.gate,'以'+c.gate+'比較可逆的做法','意象提示留意'+lead+'，原因仍待確認']
   head=(c.cause?spiritualHeads[8]:spiritualHeads[Number(q.intent)]||spiritualHeads[1])+'；牌面無法確認超自然原因'
   future='觀察'+c.watch.replace(/^是否/,'')+'；不代表超自然現象或預言'
   now=c.now
   scene=major.core+'。'+(major.value<0?major.challenge:major.strength)+'；作為象徵性的自我觀照，不代表外在靈體或事件。'
  }
  if(c.cause){con.unshift('可能線索 · '+lead+(extra?'、'+extra:''));}
 }
 if(modern&&c.kind==='spiritual'){
  // A single factual limitation in the headline, not repeated on each card.
  const calm=major.value>0?'主景意象偏安定':major.value<0?'主景意象偏緊繃':'主景意象仍有變數'
  const uncertainty=cards.some(x=>['uncertain','choice','anxiety'].includes(x.bad)&&values(x)<=0)
  if(c.cause)head=calm+'；'+(uncertainty?'感受有多種解釋，先釐清線索':'先核對實際感受與環境變化')+'，原因仍未確定'
  scene=major.core+'。'+spiritualCue(major)+'。'
  now=calm+'；實際現象及來源尚待確認'
  future=c.cause||noWindow?'觀察'+c.watch.replace(/^是否/,''):'留意'+c.watch.replace(/^是否/,'')
  person=court===undefined?'無特定人物；可自行觀察':'象徵'+MINORS[court].core+'；未指向特定個人'
  risk=uncertainty?3:2
  pro.splice(0,pro.length,...[major,...strong,...(court===undefined?[]:[MINORS[court]])].map(x=>cardLabel(x)+' · '+spiritualCue(x)))
  con.splice(0,con.length,...(negative.length?negative.map(x=>cardLabel(x)+' · '+spiritualCue(x)):['目前資訊不足，不能確認現象來源']))
 }
 if(binary){
  head=verifyOnly?'無法判定有或沒有；牌面不能確認客觀事實':verdict==='尚不明朗'?'牌面訊號不一致，目前不宜下定論':verdict+'（牌面傾向，不是事實判定）'
  future=verifyOnly?'需以可核實的現象或資訊判斷；不能以吉凶判定真假':verdict==='尚不明朗'?'主景和小牌未形成一致的訊號':'主景與小牌的正負訊號較一致；仍需看'+c.gate
  risk=verifyOnly?5:verdict==='尚不明朗'?4:2
 }
 if((!modern||c.petCause)&& (c.petCause||c.kind==='spiritual')) {
  const label=c.petCause?'寵物行為':'主觀感受';pro.unshift('可核實線索 · '+c.gate);con.unshift('尚未確認 · '+label+'的實際原因')
 }
 // V18.4: one major anchors the situation; every minor contributes as
 // support, tension or a condition. No sequential prediction from unordered cards.
 let synthesis='',spatialSelection=[]
 if(layered){
  const sit=c.situation,focusCheck=focusRows(c.d,q.sub)[sit.focus]||'',subject=sit.who||''
  if(noWindow&&!binary&&!c.cause&&c.kind!=='spiritual')future='留意'+c.watch.replace(/^是否/,'')
  // Explicit optional context is treated as supplied information, not as
  // something the cards "detected". Facts in the original question or a
  // detailed recruitment/job phase take precedence over broad stages.
  const status=sit.stage||'',stageApplies=status&&(!refined||c.now==='尚未提供具體進度'||c.kind==='spiritual')&&!q.hire&&!c.kind.startsWith('job')&&c.kind!=='money-help'&&!c.tried&&!c.refusal&&!c.replied&&!c.delayed
  if(stageApplies){
   const nextSteps={
    '尚未採取行動':['先做一項低成本、可逆的嘗試：'+action,'完成第一步後核對實際回饋'],
    '正在進行':['回看已完成的部分，優先確認'+(focusCheck||c.gate),'下一步條件明確後再投入'],
    '已行動，等待回覆':['保留已完成的紀錄，等具體回覆；必要時再確認'+(focusCheck||c.gate),'收到回覆或到了原定確認時間再行動'],
    '已遇到阻礙':['先把已遇到的阻礙和可調整條件分開，確認'+(focusCheck||c.gate),'找到可逆的調整方案再推進'],
    '已告一段落':['整理已知結果及可改進之處，不急著重啟原安排','有新的明確需求或條件時再行動']
   }
   if(!c.petCause&&!refined){[action,when]=nextSteps[status]}
  }
  if(focusCheck){
   if(!refined&&!c.petCause&&!c.kind.startsWith('job')&&c.kind!=='hiring'&&c.kind!=='money-help'&&!stageApplies)action+='；優先核對'+focusCheck
   if(!binary)future='優先核對'+focusCheck+'；'+future
  }
  const limitAction={
   '時間有限':'限定可投入時段，只先做一件最重要的事',
   '預算有限':'先用現有資源，不增加未確認或不可承擔的支出',
   '資訊不足':'先核對一項可重複確認的資訊，不提早下結論',
   '他人意願未定':'保留對方選擇，等待明確回應，不代替對方決定',
   '自己的精力有限':'縮小投入範圍，保留休息及可承擔的界線'
  }
  if(sit.limit&&!refined)action+='；'+limitAction[sit.limit]
  if(!refined&&subject==='我在觀察他人的事情'&&!q.hire&&!c.kind.startsWith('job')&&!c.petCause){
   action='留意當事人對'+(focusCheck||c.gate)+'的實際安排；不代替對方作決定'+(sit.limit?'；'+limitAction[sit.limit]:'')
  }else if(!refined&&subject==='我在協助他人'&&!c.kind.startsWith('job')&&c.kind!=='money-help'&&!c.petCause){
   action='確認對方需要何種協助；自己可做的是：'+action
  }
  if(stageApplies)now='使用者提供的狀態：'+status+'；'+(c.kind==='spiritual'?'感受來源仍需觀察':c.now==='尚未提供具體進度'?c.goal:c.now)
  const suitOf=i=>i>=40?(i-40)>>2:Math.floor(i/10)
  const counts=[0,0,0,0];s.cards.forEach(i=>counts[suitOf(i)]++)
  const suitNames=['行動','感受與關係','思考與資訊','資源與落實']
  const interaction=[
   ['同方向的行動須有可持續節奏','行動需配合感受與彼此意願','先把資訊釐清再採取行動','把想法轉成可負擔的安排'],
   ['行動需配合感受與彼此意願','感受需要和實際回應互相核對','把感受與已確認的資訊分開','以實際照顧及可用資源承接感受'],
   ['先把資訊釐清再採取行動','把感受與已確認的資訊分開','資訊須交叉核對，避免反覆猜測','把資訊核對轉成具體可行的安排'],
   ['把想法轉成可負擔的安排','以實際照顧及可用資源承接感受','把資訊核對轉成具體可行的安排','先看資源是否足以支撐長期安排']
  ]
  const dominant=counts.indexOf(Math.max(...counts)),present=counts.map((n,i)=>n?i:-1).filter(i=>i>=0)
  const counterpart=present.find(i=>i!==dominant)??dominant
  const third=present.find(i=>i!==dominant&&i!==counterpart)
  const balance=interaction[dominant][counterpart]+(third===undefined?'':'，同時'+interaction[counterpart][third])
  const parts=s.cards.map((i,j)=>{
   const card=cards[j],value=values(card),meaning=c.kind==='spiritual'?spiritualCue(card):value<0?card.challenge:value>0?card.strength:i>=40?card.core:card.core
   return {name:cardLabel(card),value,meaning,suit:suitOf(i)}
  })
  const support=parts.filter(x=>x.value>0),tension=parts.filter(x=>x.value<0),conditional=parts.filter(x=>x.value===0)
  const describe=a=>a.map(x=>x.name+'（'+x.meaning+'）').join('、')
  const combined=[support.length?'助力來自'+describe(support):'',tension.length?'但須處理'+describe(tension):'',conditional.length?'另外要看'+describe(conditional)+'如何落實':''].filter(Boolean).join('；')
  let relationText
  if(support.length&&tension.length)relationText='助力和阻力同時存在，不能只憑主景吉凶下定論'
  else if(values(major)<0&&support.length)relationText='主景偏受限，小牌仍指出可掌握的條件'
  else if(values(major)>0&&tension.length)relationText='主景偏有利，但具體條件仍可能牽制'
  else if(support.length&&!tension.length)relationText='小牌的助力相互支持，但仍需落實條件'
  else if(tension.length&&!support.length)relationText='小牌提醒先處理限制，不宜只加大投入'
  else relationText='小牌以條件和角色為主，需要實際回應才能釐清'
  // Select from existing user-confirmed functional zones only. Element tags
  // are an illustrative prioritization, not detection of faults or entities.
  if(spaceTopic(q.sub)){
   const spaceWeights=counts.map((n,e)=>n+parts.filter(x=>x.suit===e&&x.value<0).length*0.7)
   const emphasis={'採光通風':[0,2],'動線與收納':[2,3],'休息與安定':[1,3],'工作與學習':[0,2],'家庭相處':[0,1],'財務與生活安排':[3]}
   for(const e of emphasis[sit.focus]||[])spaceWeights[e]+=.75
   spatialSelection=(sit.spaces||[]).map((zone,index)=>({zone,index,score:SPACE_ROWS[zone].suits.reduce((sum,e)=>sum+spaceWeights[e],0)/SPACE_ROWS[zone].suits.length})).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,2).map(x=>x.zone)
   if(spatialSelection.length){
    const checks=spatialSelection.map(z=>z+'：'+SPACE_ROWS[z].check).join('；')
    action='依你勾選的區域，優先檢視'+checks+'。若需要調整，先試不花錢且可還原的小改動'+(sit.limit?'；'+limitAction[sit.limit]:'')
    if(Number(q.intent)===4||Number(q.intent)===6)head='優先檢視'+spatialSelection.join('、')+'；再依實際使用感受調整'
    future='優先觀察'+checks+'；不是判定這些區域存在問題'
    when='不必等特定日期，可先按日常使用狀況檢視'
   }else{
    action='尚未指定現有功能區；先依自己實際使用的空間觀察'+(focusCheck||'光線、通風與動線')+'，不指定房間'
    if(Number(q.intent)===4)head='先檢視實際使用的空間；未指定功能區，不指認位置'
   }
  }
  const direction=focusCheck?'；回到你關注的'+focusCheck:'；回到'+c.gate
  synthesis='主景'+cardLabel(major)+'（'+major.core+'）定調；'+combined+'。'+relationText+'，'+balance+direction+'。'+(status?'目前先依「'+status+'」調整下一步。':'')
  if(spatialSelection.length)synthesis+='對應你勾選的功能區，優先觀察'+spatialSelection.join('、')+'。'
  if(Number(q.intent)===4&&!spaceTopic(q.sub)&&!verifyOnly)head=action
  if(binary&&verifyOnly)head='無法判定有或沒有；牌面不能確認客觀事實'
  if(refined){
   const intent=Number(q.intent),text=q.text||'',special=c.kind.startsWith('job')||c.kind==='hiring'||c.kind==='money-help'||c.petCause
   const el=q.engine==='V18.6'?['山櫻','蓮花','桂竹','稻穗']:['火','水','風','土']
   const elementLine=present.map(i=>el[i]+'×'+counts[i]).join('、')
   const tags=a=>a.map(x=>x.name).join('、')
   const links=[support.length?'助力：'+tags(support):'',tension.length?'牽制：'+tags(tension):'',conditional.length?'條件：'+tags(conditional):''].filter(Boolean).join('；')
   const domainElements=[
    ['主動接觸','雙向感受','溝通與界線','長期相處條件'],
    ['工作推進','人選或合作意願','資訊與決策','人力、預算與交付'],
    ['收支行動','期待與需求','帳務與條件','現金及可承擔成本'],
    ['練習行動','學習意願','理解與回饋','時間與準備成果'],
    ['互動與協助','關係意願','可核實的溝通','時間及支援界線'],
    ['共同安排','家人感受','溝通與責任','照顧資源與分工'],
    ['實際嘗試','個人期待','資訊與選擇','可持續的時間及成果'],
    ['日常行動','生活感受','資訊與安排','空間及生活資源'],
    ['可執行步驟','參與意願','資訊與條件','時間與資源'],
    ['生活行動','情緒與記憶','觀察與解釋','日常環境條件']
   ]
   const themes=spaceTopic(q.sub)?['採光與活動','舒適與感受','動線與通風','空間及物品安排']:domainElements[c.relation]
   const priority=present.length===1?'著重'+themes[dominant]:counts[dominant]>1?el[dominant]+'較多，'+themes[dominant]+'是重點；配合'+themes[counterpart]:'同時看'+present.map(i=>themes[i]).join('、')
   synthesis=(amplified?s.ms.map(i=>cardLabel(MAJORS[i])).join(' → '):cardLabel(major))+'定調：'+major.core+'。'+links+'。'+elementLine+'｜'+priority+'。'
   if(tension.length&&support.length)synthesis+='以助力處理牽制，先確認'+c.gate+'。'
   else if(tension.length)synthesis+='先處理牽制，再談推進。'
   else if(support.length)synthesis+='助力需透過'+c.gate+'落實。'
   if(values(major)>0&&tension.length)synthesis+='主景有利，不代表具體阻礙已解除。'
   else if(values(major)<0&&support.length)synthesis+='主景受限，仍有可用的支持。'
   // Keep a concrete topic action; context modifies it rather than replacing it.
   if(!special&&!spaceTopic(q.sub)){
    action=c.action
    if(c.role==='observer'&&c.d!==6&&c.kind!=='spiritual')action='觀察'+c.watch.replace(/^是否/,'')+'，由當事人自行決定'
    else if(c.role==='helper'&&c.kind!=='spiritual')action='確認對方需要哪一項協助；'+action
    if(status==='已行動，等待回覆'&&!c.tried&&c.now==='尚未提供具體進度'){
     action='保存已完成的紀錄，等回覆或原定確認時間；再視需要'+c.action
     when='收到回覆或到了原定確認時間'
    }else if(status==='已告一段落'&&!c.refusal&&c.now==='尚未提供具體進度'){
     action='先整理已知結果；有新的明確意願或條件才重啟原安排'
    }
    if(c.refusal&&c.topic==='復合'){action='尊重分開的現況；只有在雙方都願意重新聯絡時，才談分開原因是否改善';avoid='把懷念或一次回覆視為復合承諾'}
   }
   // Comparison axes reflect explicit cues, never pick an option the spread
   // was not assigned to. Useful even without option labels.
   if(intent===7&&!special&&!verifyOnly&&c.kind!=='spiritual'){
    const axes=[]
    if(/遠端|通勤|離公司|距離|交通/.test(text))axes.push('交通時間與彈性')
    if(/高薪|薪資|薪水|報酬|offer/i.test(text))axes.push('書面薪資與工作條件')
    if(/便宜|租金|價格|費用|預算|成本/.test(text))axes.push('總成本與預算')
    if(c.d===6||c.d===3)axes.push('興趣、練習時間與實際成果')
    if(!axes.length)axes.push(c.gate)
    const first=counts[3]>=2?'優先比較長期負擔':counts[2]>=2?'優先核對可驗證資訊':counts[1]>=2?'優先比較自身需求':counts[0]>=2?'優先比較執行可行性':'先把選項放在相同條件下比較'
    head=first+'，不直接指定勝出選項'
    action='逐項列出兩個選項的'+unique(axes).join('、')+'；'+(c.d===6||c.d===3?'各做一次小規模試學':'依實際資料比較，再確認是否符合底線')
   }
   if(!special&&!spaceTopic(q.sub)&&c.kind!=='spiritual'&&intent!==7&&c.role!=='observer'){
    // Prefer concrete checks over a generic warning; the card shadow changes
    // what to verify, not the known stage or the person's agency.
    const safeguards={
     boundary:'先寫清楚自己能承擔的範圍',
     overload:'只保留一項最重要的投入，其餘延後',
     scarcity:'先盤點可用時間或資源，不增加負擔',
     control:c.relation===0?'不要把自己的期待當作對方已同意':c.relation===3||c.relation===6?'分清目前可以練習的部分與外在限制':'確認誰有決定權，以及需要對方確認的條件',
     conflict:c.relation===3||c.relation===6?'用自己的練習成果比較，不讓他人的進度打亂安排':'把各方需求與已約定的責任分開',
     uncertain:'把已知資訊與待確認事項分開列出',
     anxiety:'先核對一項事實，不因擔心而增加投入',
     delay:intent===6?'按截止日倒排準備時間':'以原定期限或明確回覆作為再次行動的依據',
     isolation:'先完成自己可以獨立處理的部分',
     loss:'保留一個可逆的替代方案'
    }
    if(negative.length&&safeguards[restriction]&&!c.refusal&&!(restriction==='scarcity'&&sit.limit)&&!(restriction==='control'&&c.relation===0&&sit.limit==='他人意願未定')&&!(c.now==='已有到期款項待確認'))action+='；'+safeguards[restriction]
    if(c.d===5&&/每週|週末|每個禮拜/.test(text)&&sit.limit==='時間有限')action='先提出自己能維持的固定相處時段，與家人商量其他聯絡方式'
   }
   if(sit.limit&&!spaceTopic(q.sub)&&!c.petCause&&!action.includes(limitAction[sit.limit])&&!(c.d===5&&/每週|週末|每個禮拜/.test(text)&&sit.limit==='時間有限'))action+='；'+limitAction[sit.limit]
   if(spaceTopic(q.sub)&&spatialSelection.length){
    const zoneReasons=spatialSelection.map(z=>z+'（'+(SPACE_ROWS[z].suits.filter(e=>counts[e]>0).map(e=>el[e]).join('、')||'情境')+'相關）').join('、')
    synthesis+='依已勾選空間的元素映射，'+zoneReasons+'列為優先觀察候選，不代表查出問題。'
    future='比較調整前後的實際採光、通風、動線或舒適度；不把感受當作超自然證據'
    if(intent===4||intent===6)head='先檢視'+spatialSelection.join('、')+'的實際使用狀況'
   }
   if(c.kind==='spiritual'&&c.topic==='夢境意象'&&c.cause){
    head='夢境意象可從記憶、情緒與近期經驗整理，不判定預兆'
    future='對照夢境反覆出現的情節、醒後感受與近期事件'
    if(sit.focus)action+='；重點記下'+focusCheck
    if(cards.some(x=>x.name==='聖杯六'))synthesis+=(q.engine==='V18.6'?'蓮花6':'聖杯六')+'提示過往記憶，可與主景一起觀照，不是原因判定。'
   }
   if(!spaceTopic(q.sub)&&c.kind!=='spiritual'&&!c.petCause&&!binary){
    if(focusCheck)future='觀察重點：'+focusCheck+'；實際進展看'+c.watch.replace(/^是否/,'')
    if(intent===4)head=action.split('；')[0]
    if(intent===2&&c.now==='尚未提供具體進度'&&status)head=status+'；'+trend
    if(intent===6)head='先備妥'+c.gate
    if(intent===1&&!verifyOnly)head=(idx>2?'牌面偏向有進展':idx<2?'牌面提示仍有阻力':'目前訊號未明')+'；'+(q.days?'期間內留意'+c.watch.replace(/^是否/,''):'仍看實際回應')
    if(intent===3&&!c.cause)head='優先檢視'+(causeLeads[restriction]||'尚未確認的條件')+'，重點在'+c.gate
   }
   if(c.kind==='spiritual'&&intent===4&&!spaceTopic(q.sub))head=action.split('；')[0]
   if(c.petCause)synthesis+='這些象徵僅作為照顧觀察提示，不判定動物健康或叫聲原因。'
   // Separate known facts, hypotheses and role; do not count a neutral
   // court card twice as a positive card or label objective safety.
   if(c.now==='尚未提供具體進度'&&!status&&c.kind!=='spiritual')now='未提供具體進度；'+(c.facts.length?c.facts.join('、')+'；':'')+'主景象徵'+major.core
   if(court!==undefined&&!c.petCause&&c.kind!=='spiritual'){
    const roleCheck=['能確定資源、責任或正式條件','能把需求整理成可行協調安排','能實際執行並完成一項具體工作','提供可核實的新消息或開始學習'][court%4]
    person=CARD_ROLES[court%4]+'：留意誰'+roleCheck+'；不指認身份'
   }
   if(c.kind!=='spiritual'){
    pro.splice(0,pro.length,...unique(pro))
    if(court!==undefined&&!strong.includes(MINORS[court])){
     const duplicate=pro.indexOf(name(court)+' · '+MINORS[court].strength);if(duplicate>=0)pro.splice(duplicate,1)
    }
   }
   if(intent===9&&verifyOnly){head='無法判定；請以可核實的資訊為準';synthesis+='正面牌義不等於客觀事件成立。'}
  }
 }
 let inference=null
 if(reasoning){
  if(binary&&!verifyOnly&&c.relation===0&&['stopped','closed','waiting'].includes(relationStage186(c,q.text||''))){
   verdict='尚不明朗';head='現有關係階段尚不支持肯定答覆；以雙方明確意願為準'
   future='不能從牌面判定另一方是否會回應或重新建立關係'
  }
  const result=reason186({q,s,c,major,original,amplified,values,verifyOnly,verdict,action,avoid,when,head,future,outcome,now,synthesis,trend})
  ;({action,avoid,when,head,future,outcome,now,synthesis,trend,inference}=result)
 }
 const cells=[['當前處境',now],[binary?'判斷依據':c.cause||noWindow?'觀察線索':'未來走勢',noWindow&&!binary&&!c.cause&&c.kind!=='spiritual'&&!layered?'留意'+c.watch.replace(/^是否/,''):future],['有利因素',pro.slice(0,3).join('；')||'尚無明顯助力','good'],['不利因素',con.slice(0,3).join('；'),'bad'],[binary||modern&&c.kind==='spiritual'?'判讀不確定性':'風險程度',['低','偏低','中等','偏高','高'][risk-1]],['關鍵人物',person],['行動方向',action],['行動時機',when]]
 const timeframe=inference&&!verifyOnly&&!c.cause&&!c.petCause?inference.windowHint:slow&&q.days<=14?'較適合觀察下一步消息，不宜預設會在期限內完成':fast?'可留意近期出現的消息或安排':'先觀察條件是否逐步到位'
 const finalWatch=inference&&c.relation===0?inference.watch:c.watch
 const window=noWindow?'觀察線索｜'+finalWatch+'。':q.days+' 天內｜'+finalWatch+'；'+(c.cause||verifyOnly&&reasoning||c.kind==='spiritual'?'這是觀察期間，不是原因判定或預言':timeframe)+'。'
 return {head,idx,risk,trend,verdict,synthesis,...(reasoning?{inference}:{}),spatialSelection,person,detail,scene,watch:finalWatch,check:window,outcome,now,yes:action,no:avoid,condition:c.gate,timed:Number(q.intent)===0,cells,context:c,score,speed}
}
function facets(q,s,o){return {cells:o.cells,yes:o.yes,no:o.no}}
function windowNote(q,s,o){return o.check}
return {labelFor,context,interpret,facets,windowNote,MAJORS,MINORS,TOPIC_ROWS,PRESETS,rwsName,situationSchema,cleanSituation,situationText}
})()
