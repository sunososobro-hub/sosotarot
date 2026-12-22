// 兩岸觀心：五張大牌的感情牌陣。只在問特定對象時出現；不畫山水、不寫入卦紀錄。
const PAIR_NAME='兩岸觀心'
// 順序即 A1～A5：我的心態、我愛的程度、現況、對方愛的程度、對方心態。
const PAIR_SLOTS=[['mind-me','我的心態'],['love-me','我愛的程度'],['now','現況'],['love-them','對方愛的程度'],['mind-them','對方心態']]
function pairEligible(cat,sub,text){
 if(cat!==0)return false
 const named=/他|她|對方|前任|伴侶|老公|老婆|男友|女友|曖昧對象/.test(text)
 if(sub==='單身'||sub==='桃花')return named
 return named||!/單身|桃花|新對象|脫單|正緣/.test(text)
}
// 大牌兩副共 44 張實體牌，不放回；命運之輪、審判在原位置再補一張放大。
function pairDeal(rand=Math.random){
 const deck=Array.from({length:44},(_,i)=>i%22),take=()=>deck.splice(Math.floor(rand()*deck.length),1)[0]
 return PAIR_SLOTS.map(()=>{const chain=[take()];while(amp(chain.at(-1)))chain.push(take());return chain})
}
function pairRead(hand){
 const cards=hand.map(chain=>V18.MAJORS[chain.at(-1)])
 const tone=c=>c.value>0?c.strength:c.value<0?c.challenge:c.strength+'；也要留意'+c.challenge
 const lines=[
  '你帶著「'+cards[0].core+'」在看這段關係：'+tone(cards[0])+'。',
  (cards[1].value>0?'你這邊投入偏深':cards[1].value<0?'你這邊目前有卡住或降溫':'你這邊有投入，但還在看')+'：'+tone(cards[1])+'。',
  (cards[2].value>0?'橋是穩的':cards[2].value<0?'橋上有缺口':'橋上起霧')+'，重點是「'+cards[2].core+'」：'+tone(cards[2])+'。',
  (cards[3].value>0?'牌面上對岸投入偏深':cards[3].value<0?'牌面上對岸偏冷或有顧慮':'牌面上對岸還在看')+'：'+tone(cards[3])+'。',
  '對岸的視角落在「'+cards[4].core+'」：'+tone(cards[4])+'。']
 const gap=cards[1].value-cards[3].value
 const balance=gap>0?'這組牌裡，你這一岸比較高，先別替對方把話補完。':gap<0?'這組牌裡，對岸比較高，可以看看你自己還想不想往前。':'兩岸高低相近，看橋：'+(cards[2].value<0?'先處理中間卡住的事。':'從一次具體的互動開始。')
 return {lines,balance}
}
let pairLast=null
function pairChosen(){return !$('spreadBox').hidden&&$('spreadPick').value==='pair'}
function pairRefresh(){
 const ok=pairEligible(cat,$('sub').value,$('q').value)
 $('spreadBox').hidden=!ok
 if(!ok)$('spreadPick').value='four'
}
function pairSend(path,body){
 $('pairStatus').textContent='匿名統計傳送中…'
 return postStats(path,body).then(()=>{$('pairStatus').textContent='匿名統計已送達。'},()=>{$('pairStatus').textContent='未確認送達，不影響這一卦。'})
}
function openPair(text,sub){
 const hand=pairDeal(),o=pairRead(hand),shared=!!$('shareAsk').checked
 $('shareAsk').checked=false
 pairLast={id:newRecordId(statsEnabled),sent:statsEnabled}
 $('pairQuery').textContent=text||'（未輸入問題）'
 PAIR_SLOTS.forEach(([key,label],i)=>{
  const chain=hand[i]
  $('pair-'+key).innerHTML='<small>A'+(i+1)+' '+label+'</small><b>'+themes[chain.at(-1)]+'</b>'+(chain.length>1?'<em>'+chain.slice(0,-1).map(x=>themes[x]).join('、')+' 放大</em>':'')+'<span>'+o.lines[i]+'</span>'
 })
 $('pairBalance').textContent=o.balance
 $('pairStatus').textContent=''
 $('pairVotes').replaceChildren()
 answers.forEach(a=>{
  const b=document.createElement('button');b.type='button';b.textContent=a
  b.onclick=()=>{if(pairLast.sent&&statsEnabled)pairSend('/feedback',{id:pairLast.id,rating:a,actual:'',consent:false});else $('pairStatus').textContent='未開啟匿名統計，評價不上傳。'}
  $('pairVotes').appendChild(b)
 })
 $('form').hidden=true;$('out').hidden=true;$('pairOut').hidden=false;window.scrollTo(0,0)
 if(!statsEnabled)return
 const match=/^v181_([a-f0-9]{16})_/.exec(pairLast.id),touchedIntent=touched.intent?'':'（預設）'
 pairSend('/reading',{id:pairLast.id,visitor_id:match?match[1]:undefined,category:cats[cat],subcategory:sub+(touched.sub?'':'（預設）'),question_type:intents[$('intent').selectedIndex]+touchedIntent,question:shared?text:'',consent:shared,question_consent:shared,observe_days:0,major:PAIR_NAME,minors:hand.map(chain=>chain.map(x=>themes[x]).join('>')),reading:'（僅統計，未分享文字）',engine_version:CURRENT_ENGINE+'-pair'})
}
