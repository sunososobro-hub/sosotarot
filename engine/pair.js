// V19 · 兩岸觀心 — one shared physical deck, five fixed positions.
const PAIR_ENGINE='V19'
const PAIR_POSITIONS=['我的心境','對方心境','關係現況','關係阻力','未來走向']
const PAIR_TOPICS=['戀愛','曖昧','暗戀','復合','婚姻','分手','遠距離','第三者']
function pairEligible(q){
 if(q.cat!==0||!PAIR_TOPICS.includes(q.sub))return false
 if(['我在協助他人','我在觀察他人的事情'].includes(q.situation?.who))return false
 const t=(q.text||'').replaceAll('其他','')
 if(/還沒(?:有)?(?:認識|遇到)|沒有(?:特定|喜歡的)?對象|尚未有對象|未來(?:的)?(?:另一半|對象)|下一任|何時脫單|什麼時候脫單|桃花運|何時遇到|遇見真愛/.test(t))return false
 return ['曖昧','暗戀','復合','分手','遠距離','婚姻','第三者'].includes(q.sub)||q.situation?.who==='我與對方'||/對方|另一半|男友|女友|男朋友|女朋友|伴侶|老公|老婆|前任|喜歡的人|曖昧對象|暗戀對象|心儀|[他她]/.test(t)
}
function drawPair(random=Math.random){
 const majors=seq(44),minors=seq(56),seed=Math.floor(random()*4294967296)
 const take=(pool,eligible=()=>true)=>{
  const choices=pool.filter(eligible)
  const id=choices[Math.floor(random()*choices.length)]
  if(id===undefined)throw Error('牌庫已空')
  pool.splice(pool.indexOf(id),1);return id
 }
 const groups=PAIR_POSITIONS.map((_,i)=>{
  const physicalMajors=[take(majors)]
  while(amp(physicalMajors.at(-1)%22))physicalMajors.push(take(majors))
  const ms=physicalMajors.map(x=>x%22),cards=[]
  while(cards.length<3)cards.push(take(minors,id=>id<40||!cards.some(x=>x>=40)))
  return {m:ms[0],ms,cards,physicalMajors,seed:(seed+Math.imul(i+1,2654435761))>>>0}
 })
 return {...groups[2],type:'pair',groups,seed}
}
function validPairSpread(s){
 const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
 if(s?.type!=='pair'||!int(s.seed,0,4294967295)||!Array.isArray(s.groups)||s.groups.length!==5)return false
 const seenM=new Set(),seenS=new Set()
 for(const g of s.groups){
  if(!g||!Array.isArray(g.physicalMajors)||!Array.isArray(g.ms)||!Array.isArray(g.cards)||g.physicalMajors.length!==g.ms.length||g.ms.length<1||g.ms.length>5||g.m!==g.ms[0]||!int(g.seed,0,4294967295)||!g.ms.slice(0,-1).every(amp)||amp(g.ms.at(-1))||g.cards.length!==3||g.cards.filter(x=>x>=40).length>1)return false
  for(const [i,p] of g.physicalMajors.entries()){
   if(!int(p,0,43)||seenM.has(p)||g.ms[i]!==p%22)return false
   seenM.add(p)
  }
  for(const n of g.cards){if(!int(n,0,55)||seenS.has(n))return false;seenS.add(n)}
 }
 return true
}
function pairCanonical(s){
 if(!validPairSpread(s))throw Error('兩岸觀心卦檔的實體牌有重複或不完整。')
 const groups=s.groups.map(g=>({m:g.m,ms:[...g.ms],cards:[...g.cards],physicalMajors:[...g.physicalMajors],seed:g.seed}))
 return {...groups[2],type:'pair',groups,seed:s.seed}
}
function pairLabel(id){return id>=40?animals[id-40]:flowers[id/10|0]+(id%10+1)}
function pairInterpret(s,q){
 const groups=s.groups.map((g,i)=>{
  const o=V18.interpret(g,{...q,engine:'V18.6',intent:[8,8,2,3,q.intent][i]})
  const m=V18.MAJORS[g.ms.at(-1)],cards=g.cards.map(x=>V18.MINORS[x])
  const support=cards.filter(x=>x.value>0).sort((a,b)=>b.value-a.value)[0]
  const constraint=cards.slice().sort((a,b)=>a.value-b.value)[0]
  const mood=themes[m.id]+'：'+m.core
  const hints=[
   mood+'。可回頭看自己是否把「'+m.strength+'」當成期待，以及是否受「'+constraint.challenge+'」影響。',
   mood+'。象徵可能的互動姿態是「'+m.strength+'」，同時留意「'+constraint.challenge+'」。不能據此認定對方心意。',
   mood+'。'+(support?pairLabel(support.id)+'提示'+support.strength+'，但仍須看':'先確認')+o.watch+'。',
   mood+'。'+pairLabel(constraint.id)+'提示「'+constraint.challenge+'」；'+(support?'可用'+pairLabel(support.id)+'所代表的'+support.strength+'來應對。':'先避免加重壓力。'),
   mood+'。'+(o.score>=.3?'有推進的象徵條件':o.score<=-.3?'走向仍有牽制':'暫未見單一明確走向')+'；'+o.trend+'。'
  ]
  return {group:g,o,m,support,constraint,summary:hints[i]}
 })
 const [own,other,now,block,future]=groups
 const original=V18.interpret(s.groups[2],{...q,engine:'V18.6'}),stage=original.inference?.stage
 const blocked=['stopped','closed','waiting'].includes(stage)||q.sub==='復合'
 const difference=own.o.score-other.o.score
 const contrast=Math.abs(difference)>=.65?'兩岸的牌面步調有落差':'兩岸牌面步調較接近，但仍需實際確認'
 const head=stage==='stopped'?'尊重對方停止聯絡的界線':stage==='closed'||q.sub==='復合'?'不預設關係能重啟，先確認雙方意願':stage==='waiting'?'先等對方明確回應，不重複邀約':q.intent===0?'時機取決於雙向回應，確切日期尚無法判定':q.intent===9?'牌面不能替對方作是非判定':future.o.score>.3&&now.o.score>=-.3?'關係有發展空間，仍須確認雙方意願':future.o.score<-.3?'關係發展仍有牽制，先看實際互動是否改善':'關係尚未明朗，先觀察雙向互動'
 const action=blocked?original.yes:V18.interpret(s.groups[3],{...q,engine:'V18.6',intent:4}).yes
 const synthesis=contrast+'。現況「'+themes[now.m.id]+'」與阻力「'+themes[block.m.id]+'」提示'+block.constraint.challenge+'；未來「'+themes[future.m.id]+'」'+(future.o.score>=.3?'有助力':future.o.score<=-.3?'仍受牽制':'尚待條件')+'，不能跨過對方意願。'+(blocked?'依目前已知界線行動。':'先以'+original.inference.watch+'作為進展依據。')
 const watch=blocked?original.inference.watch:original.inference?.watch||'雙方是否有持續、自願的互動'
 const cells=[['當前處境',now.summary],['未來走勢',future.summary],['有利因素',groups.filter(g=>g.support).map(g=>pairLabel(g.support.id)+' · '+g.support.strength).slice(0,3).join('；')||'仍待實際互動確認','good'],['不利因素',block.summary,'bad'],['牌面風險提示',['','低','偏低','中等','偏高','高'][Math.max(now.o.risk,block.o.risk)]],['行動時機',blocked?original.cells.find(x=>x[0]==='行動時機')?.[1]||original.condition:future.o.speed<-.25?'先觀察對方回應，不急於承諾':'依雙方自願的下一步安排']]
 return {...original,head,idx:future.o.idx,verdict:q.intent===9?'無法判定':null,synthesis,groups,cells,yes:action,no:original.no,check:(q.days?q.days+' 天內｜':'觀察線索｜')+watch+'；不代表完成日期。'}
}
let pairActive=2
function syncPairChoice(reset=false){
 const ok=pairEligible({cat,sub:$('sub').value,text:$('q').value,situation:{who:$('ctxWho').value}})
 $('spreadChoice').hidden=!ok
 if(!ok||reset)$('pairSelect').value='single'
}
function pairSelected(){return !$('spreadChoice').hidden&&$('pairSelect').value==='pair'}
function displayPair(s,q,o){
 $('path').textContent=cats[q.cat]+' › '+q.sub+' › '+intents[q.intent]+' › 兩岸觀心'
 $('query').textContent=q.text;$('headline').textContent=o.head+'。'
 const given=V18.situationText(V18.cleanSituation(q.situation,q.cat,q.sub));$('knownSituation').hidden=!given;$('knownSituation').textContent=given?'已知情境：'+given:''
 $('forecast').textContent=q.days?'未來 '+q.days+' 天 · '+q.date.range+' ｜ 觀察雙向互動':'不限定期間 · 依目前牌面解讀'
 $('name').textContent='《兩岸觀心》';$('luck').textContent=o.verdict||['大凶','偏凶','中平','偏吉','大吉'][o.idx];$('luck').setAttribute('data-level',o.verdict?2:o.idx)
 const host=$('pairGroups');host.hidden=false;host.replaceChildren()
 for(const [i,g] of o.groups.entries()){
  const b=document.createElement('button');b.className='pair-role';b.setAttribute('aria-pressed',i===pairActive)
  const name=document.createElement('b');name.textContent=PAIR_POSITIONS[i]
  const scene=document.createElement('small');scene.textContent=g.group.ms.map(k=>themes[k]).join(' → ')
  b.appendChild(name);b.appendChild(scene);b.onclick=()=>{pairActive=i;focus=-1;paint();displayPair(s,q,o)}
  host.appendChild(b)
 }
 const details=$('details');details.replaceChildren()
 const group=o.groups[pairActive],g=group.group
 const sky=document.createElement('button');sky.className='pair-scene'
 sky.innerHTML='<b>'+PAIR_POSITIONS[pairActive]+'<small class="rws-tag">'+g.ms.map(i=>V18.rwsName(V18.MAJORS[i])).join(' → ')+'</small></b><span>'+group.summary+'</span>'
 sky.onclick=()=>{focus=-1;paint();displayPair(s,q,o)};details.appendChild(sky)
 for(const [j,id] of g.cards.entries()){
  const row=document.createElement('button'),key=id>=40?'a'+(id-40):['p8','p0','p14','p12'][id/10|0]
  row.innerHTML='<img alt="" src="'+images[key].src+'"><b>'+naturalName(id)+'<small class="rws-tag">'+V18.rwsName(V18.MINORS[id])+'</small></b><span>'+group.o.detail(id)+'</span>'
  row.setAttribute('aria-pressed',focus===j);row.onclick=()=>{focus=focus===j?-1:j;paint();Array.from(details.children).slice(1).forEach((x,k)=>x.setAttribute('aria-pressed',focus===k));$('frame').scrollIntoView({behavior:'smooth',block:'center'})};details.appendChild(row)
 }
 $('tips').textContent=o.check
 $('insight').innerHTML='<div class="synthesis"><b>五景合讀</b><p>'+o.synthesis+'</p></div><div class="d-grid">'+o.cells.map(([k,v,style])=>'<div class="d-cell '+(style||'')+'"><div class="d-lab">'+k+'</div><div class="d-val">'+v+'</div></div>').join('')+'<div class="d-cell good"><div class="d-lab">✓ 宜</div><div class="d-val">'+o.yes+'</div></div><div class="d-cell bad"><div class="d-lab">× 忌</div><div class="d-val">'+o.no+'</div></div></div>'
 cv.setAttribute('aria-label','兩岸觀心，'+s.groups.map((g,i)=>PAIR_POSITIONS[i]+'：'+g.ms.map(k=>themes[k]).join('、')+'，'+g.cards.map(naturalName).join('、')).join('；'))
}
