// Portable, versioned single-reading envelope. No browser/user/server ID,
// feedback or share state is exported, and import is strictly local.
const PORTABLE_SCHEMA='sosotarot.reading',PORTABLE_VERSION=1
const medicalQuery=/醫療|健康|生病|癌症|用藥|診斷|病情|手術|懷孕|治療/
function portableReading(o){
 const q=o.q,s=o.s
 return {schema:PORTABLE_SCHEMA,version:s.type==='pair'?2:PORTABLE_VERSION,engine:q.engine||'V17',originalEngine:o.sourceEngine||q.engine||'V17',drawnDay:o.day,
  question:{domain:cats[q.cat],topic:q.sub,intent:intents[q.intent],text:q.text,days:q.days,phase:q.phase||0,goal:q.goal||0,...(q.situation?{situation:V18.cleanSituation(q.situation,q.cat,q.sub)}:{})},
  spread:s.type==='pair'?{type:'pair',seed:s.seed,groups:s.groups.map(g=>({m:g.m,ms:[...g.ms],cards:[...g.cards],physicalMajors:[...g.physicalMajors],seed:g.seed}))}:{major:[...s.ms],minor:[...s.cards],seed:s.seed},
  previousSummary:String(o.summary||'').slice(0,800),...(o.originalDays!=null?{originalDays:o.originalDays}:{})}
}
function validInt(n,min,max){return Number.isInteger(n)&&n>=min&&n<=max}
function parsePortable(input){
 const fail=()=>{throw Error('不是可讀取的一卦一景卦檔，或牌組／問題資料不完整。')}
 if(typeof input!=='string'||input.length>32768)fail()
 let p;try{p=JSON.parse(input)}catch{fail()}
 if(!p||p.schema!==PORTABLE_SCHEMA||![PORTABLE_VERSION,2].includes(p.version)||typeof p.engine!=='string'||!/^[A-Za-z0-9.-]{1,20}$/.test(p.engine))fail()
 const q=p.question,s=p.spread
 if(!q||!s||!validInt(p.drawnDay,10957,twDay()+1))fail()
 const cat=cats.indexOf(q.domain),intent=intents.indexOf(q.intent)
 if(cat<0||intent<0||!(QTREE[cats[cat]].includes(q.topic)||(cat!==8&&q.topic==='其他'))||
  typeof q.text!=='string'||!q.text.trim()||q.text.length>160||q.text.includes('\0')||
  !([7,14,30,60,90].includes(q.days)||q.days===0&&timeMode(intent)!=='required')||!validInt(q.phase,0,4)||!validInt(q.goal,0,3))fail()
 if(medicalQuery.test(q.text))throw Error('本系統不提供健康或醫療占卜，原卦仍可保留。')
 const ms=s.major,minor=s.minor
 const validArray=(a,max)=>Array.isArray(a)&&a.every(n=>validInt(n,0,max))&&new Set(a).size===a.length
 if(p.version===1&&(!validArray(ms,21)||ms.length<1||ms.length>3||!ms.slice(0,-1).every(amp)||amp(ms.at(-1))||
  !validArray(minor,55)||minor.length!==3||minor.filter(n=>n>=40).length>1||!validInt(s.seed,0,4294967295)))fail()
 if(p.version===2&&(!validPairSpread(s)||cat!==0||!PAIR_TOPICS.includes(q.topic)))fail()
 const hire=cat===1&&q.topic==='招募補人',duration=timeMode(intent)==='none'?0:q.days
 return {q:{engine:p.version===2?PAIR_ENGINE:CURRENT_ENGINE,cat,sub:q.topic,intent,text:q.text.trim(),days:duration,situation:V18.cleanSituation(q.situation,cat,q.topic),phase:hire?q.phase:0,goal:hire?q.goal:0,hire,date:period(duration,new Date(p.drawnDay*86400000))},
  s:p.version===2?pairCanonical(s):{m:ms[0],ms:[...ms],cards:[...minor],seed:s.seed},
  day:p.drawnDay,originalDays:validInt(p.originalDays,0,90)?p.originalDays:q.days,sourceEngine:typeof p.originalEngine==='string'&&/^[A-Za-z0-9.-]{1,20}$/.test(p.originalEngine)?p.originalEngine:p.engine,
  previousEngine:p.engine,previousSummary:typeof p.previousSummary==='string'?p.previousSummary.slice(0,800):''}
}
function exportReading(o){
 if(!o)return
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(portableReading(o),null,2)],{type:'application/json;charset=utf-8'}))
 a.href=url;a.download='sosotarot-'+labelDay(o.day).replaceAll('/','-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function replayForecast(o){
 return (o.end==null?'不限定期間':'原觀察期 '+labelDay(o.day)+' – '+labelDay(o.end))+'　｜　'+(o.q.engine||CURRENT_ENGINE)+' 重新解讀（未重抽）'
}
function importReading(contents){
 const p=parsePortable(contents)
 last=p.q;state=p.s;pairActive=2;focus=-1;hide=false;paint();display()
 current={id:newRecordId(false),q:last,s:{...state},day:p.day,end:last.days?p.day+last.days-1:null,originalDays:p.originalDays,note:'',vote:null,
 summary:$('headline').textContent,reading:readingSnapshot(last,state,interpret(state,last)),imported:true,statsAllowed:false,
 sourceEngine:p.sourceEngine,previousEngine:p.previousEngine,previousSummary:p.previousSummary}
 records.unshift(current);persist();drawVote()
 $('form').hidden=$('history').hidden=true;$('out').hidden=false;$('resume').hidden=false
 $('forecast').textContent=replayForecast(current)
 $('replayInfo').hidden=false;$('replayInfo').textContent='原解讀 '+p.previousEngine+' → '+last.engine+(p.previousSummary?'　｜　原結論：'+p.previousSummary:'')
 window.scrollTo(0,0)
 return current
}
function setupPortable(){
 $('importReading').onclick=$('importHistory').onclick=()=>{$('importStatus').textContent='';$('importFile').click()}
 $('exportReading').onclick=()=>exportReading(current)
 $('importFile').onchange=async()=>{
  const file=$('importFile').files?.[0];$('importFile').value=''
  if(!file)return
  try{if(file.size>32768)throw Error('卦檔超過 32 KB。');importReading(await file.text());$('importStatus').textContent=''}
  catch(e){$('importStatus').textContent=e.message||'卦檔無法讀取。'}
 }
}
