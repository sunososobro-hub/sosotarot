// Default minimal statistics; free-text material requires separate consent.
const CURRENT_ENGINE='V18.6',FEEDBACK_ENDPOINT='https://sosotarot-feedback.sunososobro.workers.dev'
const OPT_OUT_KEY='sosotarot.stats.optout',VISITOR_KEY='sosotarot.stats.browser'
let statsEnabled=true
const syncQueues=new Map()
function randomHex(n){
 const a=new Uint8Array(n)
 if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(a)
 else for(let i=0;i<n;i++)a[i]=Math.floor(Math.random()*256)
 return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')
}
let sessionVisitor=''
function visitor(){
 if(!sessionVisitor)try{const v=localStorage.getItem(VISITOR_KEY);sessionVisitor=/^[a-f0-9]{16}$/.test(v||'')?v:randomHex(8);localStorage.setItem(VISITOR_KEY,sessionVisitor)}catch{sessionVisitor=randomHex(8)}
 return sessionVisitor
}
function loadStatsPreference(){
 try{statsEnabled=localStorage.getItem(OPT_OUT_KEY)!=='1'}catch{}
 $('statsOptIn').checked=statsEnabled;badge()
 $('statsOptIn').onchange=()=>{
  statsEnabled=$('statsOptIn').checked
  try{localStorage.setItem(OPT_OUT_KEY,statsEnabled?'0':'1');if(!statsEnabled)localStorage.removeItem(VISITOR_KEY)}catch{}
  if(!statsEnabled)sessionVisitor=''
  badge();if(current)statusText()
 }
}
function newRecordId(allowed){
 // Legacy API only guarantees an id field. Prefix enables distinct-browser
 // aggregates without a DB migration; visitor_id is also sent for newer Workers.
 return allowed?'v181_'+visitor()+'_'+randomHex(8):'local_'+randomHex(12)
}
function readingSnapshot(q,s,o){
 if(s.type==='pair')return [o.head,o.synthesis,...o.groups.flatMap((g,i)=>[PAIR_POSITIONS[i]+'：'+g.summary,g.group.ms.map(m=>themes[m]).join(' → '),...g.group.cards.map(id=>naturalName(id)+'：'+g.o.detail(id))]),o.check,...o.cells.map(([k,v])=>k+'：'+v),'宜：'+o.yes,'忌：'+o.no].join('\n')
 const f=facets(q,s,o)
 return [o.head,...(o.synthesis?[o.synthesis]:[]),s.ms.map(i=>themes[i]).join(' → '),o.scene||meanings[s.ms.at(-1)],...s.cards.map(i=>naturalName(i)+'：'+o.detail(i)),windowNote(q,s,o),...f.cells.map(([k,v])=>k+'：'+v),'宜：'+f.yes,'忌：'+f.no].join('\n')
}
function readingBody(o,raw=false,detail=false){
 const q=o.q,s=o.s
 const id=o.id,match=/^v181_([a-f0-9]{16})_/.exec(id)
 return {id,visitor_id:match?match[1]:undefined,category:cats[q.cat],subcategory:(q.sub||'')+(q.subDefault?'（預設）':''),question_type:intents[q.intent]+(q.intentDefault?'（預設）':''),question:raw||q.shareAsk||q.quick?q.text:'',consent:!!(raw||q.shareAsk||q.quick||detail),question_consent:!!(raw||q.shareAsk),observe_days:q.days,major:themes[s.ms.at(-1)],minors:s.cards.map(short),reading:detail?(o.reading||o.summary):'（僅統計，未分享文字）',engine_version:q.engine||'V17',major_sequence:[...s.ms],...(s.type==='pair'?{spread_type:'pair',spread_groups:s.groups.map(g=>({major:g.ms,minor:g.cards,physicalMajors:g.physicalMajors}))}:{})}
}
function ratingBody(o,vote,actual=''){
 if(vote==null)return null
 return {id:o.id,rating:answers[vote],actual,consent:!!actual}
}
async function postStats(path,body){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
 try{
  const r=await fetch(FEEDBACK_ENDPOINT+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,signal:ctrl.signal})
  if(!r.ok)throw Error('HTTP '+r.status)
  const type=r.headers?.get?.('content-type')||''
  if(type.includes('application/json')){
   const data=await r.json()
   if(data?.ok===false||data?.success===false||data?.error)throw Error('Worker rejected request')
  }
 }finally{clearTimeout(timer)}
}
// Each draw's operations are serialized. An earlier rating cannot overwrite
// a later rating; a failed reading is retried with its original id.
function syncRecord(o,options={}){
 if(!o||o.imported||(!options.explicit&&(!statsEnabled||!o.statsAllowed)))return Promise.resolve(false)
 const prior=syncQueues.get(o.id)||Promise.resolve()
 const vote=options.vote===undefined?o.vote:options.vote
 const raw=options.raw===true,detail=options.detail===true,actual=options.actual===true?String(o.note||'').trim():null
 const job=prior.catch(()=>{}).then(async()=>{
  if(!options.explicit&&!statsEnabled)return false
  try{
   if(!o.statsSent||raw||detail){
    await postStats('/reading',readingBody(o,raw||!!o.sharedRaw,detail||!!o.sharedReading))
    o.statsSent=true;o.sharedRaw=raw||!!o.sharedRaw;o.sharedReading=detail||!!o.sharedReading
   }
   const result=ratingBody(o,vote,actual===null?(o.sharedActual||''):actual)
   if(result&&(o.syncedVote!==vote||actual!==null||options.forceRating)){
    await postStats('/feedback',result)
    o.syncedVote=vote;if(actual!==null)o.sharedActual=actual
   }
   o.syncError=false;persist()
   if(current===o)$('uploadStatus').textContent=options.explicit?'已送出選取的分享內容。':'匿名統計已送達'+(vote!=null?'，評價已送達。':'。')
   return true
  }catch{
   o.syncError=true;persist()
   if(current===o)$('uploadStatus').textContent='未確認送達。本機紀錄已保留，可按重試。'
   return false
  }
 })
 syncQueues.set(o.id,job)
 if(current===o)statusText()
 return job.finally(()=>{if(syncQueues.get(o.id)===job)syncQueues.delete(o.id);if(current===o)statusText()})
}
async function sendFeedback(){
 const o=current
 if(!o||o.imported||syncQueues.has(o.id))return
 const raw=$('shareRaw').checked,detail=$('shareReading').checked,actual=$('shareActual').checked
 if(!raw&&!detail&&!actual)return
 if(actual&&o.vote==null){$('uploadStatus').textContent='請先選擇評價，再分享實際結果。';return}
 const ok=await syncRecord(o,{explicit:true,raw,detail,actual})
 if(ok&&current===o){$('shareRaw').checked=$('shareReading').checked=$('shareActual').checked=false;statusText()}
}
