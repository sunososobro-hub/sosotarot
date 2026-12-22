// Explicit local-first feedback: no network requests on draw or rating.
const FEEDBACK_ENDPOINT='https://sosotarot-feedback.sunososobro.workers.dev'
let uploading=false
function readingSnapshot(q,s,o){
 const f=facets(q,s,o)
 return [o.head,s.ms.map(i=>themes[i]).join(' → '),o.scene||meanings[s.ms.at(-1)],...s.cards.map(i=>naturalName(i)+'：'+o.detail(i)),windowNote(q,s,o),...f.cells.map(([k,v])=>k+'：'+v),'宜：'+f.yes,'忌：'+f.no].join('\n')
}
async function sendFeedback(){
 const record=current
 if(uploading||!record||record.vote==null||!$('consent').checked)return
 const raw=$('shareRaw').checked, q=record.q, s=record.s
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
 uploading=true;statusText()
 const send=async(path,body)=>{
  const response=await fetch(FEEDBACK_ENDPOINT+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal})
  if(!response.ok)throw Error('upload failed')
 }
 try{
  await send('/reading',{id:record.id,category:cats[q.cat],subcategory:q.sub||'',question_type:intents[q.intent],question:raw?q.text:'',consent:true,question_consent:raw,observe_days:q.days,major:themes[s.ms.at(-1)],minors:s.cards.map(short),reading:record.reading||record.summary,engine_version:q.engine||'V17',major_sequence:s.ms})
  await send('/feedback',{id:record.id,rating:answers[record.vote],actual:record.note||'',consent:true})
  record.sent=true;record.sentRaw=raw;persist()
  if(current===record){$('consent').checked=false;$('shareRaw').checked=false;$('uploadStatus').textContent='已送出匿名回饋。'}
 }catch{if(current===record)$('uploadStatus').textContent='未確認送達，紀錄仍存在本機，可稍後重試。'}
 finally{clearTimeout(timer);uploading=false;if(current)statusText()}
}
