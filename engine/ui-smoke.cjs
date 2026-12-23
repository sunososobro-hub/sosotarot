// Optional native-canvas integration smoke test: npm install --no-save @napi-rs/canvas
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dom={},el=()=>({setCustomValidity(){},reportValidity(){},scrollIntoView(){},click(){},selectedIndex:0,children:[],appendChild(e){this.children.push(e);if(e.id)dom[e.id]=e},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},replaceChildren(){this.children=[]},showModal(){},close(){},value:'',checked:false,hidden:true})
global.document={addEventListener(k,fn){this[k]=fn},getElementById:id=>dom[id]??=(id==='painting'?Object.assign(createCanvas(1536,1024),el()):el()),createElement:t=>t==='canvas'?createCanvas(1536,1024):el()}
global.window=global
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
assert(html.includes(fs.readFileSync(path.join(__dirname,'feedback.js'),'utf8')));assert(html.includes(fs.readFileSync(path.join(__dirname,'portable.js'),'utf8')))
const code=html.split('<script>')[1].split('</script>')[0].split('Promise.all(Object.keys(atlas)')[0]
eval(code.replace('(()=>{','')+`
;(async()=>{
 await Promise.all(Object.keys(atlas).map(async k=>images[k]=await loadImage(Buffer.from(atlas[k],'base64'))))
 window.scrollTo=()=>{}
 const db={};global.localStorage={getItem:k=>db[k],setItem:(k,x)=>db[k]=x,removeItem:k=>delete db[k]}
 const requests=[],remote=new Map()
 global.fetch=async(url,opts)=>{const body=JSON.parse(opts.body);requests.push({url,body});assert(opts.credentials==='omit');if(url.endsWith('/reading'))remote.set(body.id,{...remote.get(body.id),...body});else{assert(remote.has(body.id));remote.set(body.id,{...remote.get(body.id),...body})}return {ok:true}}
 global.confirm=()=>true;setup()
 const question={engine:CURRENT_ENGINE,goal:0,days:30,date:period(30),cat:1,sub:'招募補人',intent:0,text:'測試私密文字：部門新人什麼時候到職？',hire:true,phase:0}
 function draw(){last={...question};state=fill({m:17,cards:[52,18,39],seed:80});paint();display();remember();return current}
 async function drain(o){await syncQueues.get(o.id);await Promise.resolve()}
 let first=draw();await drain(first)
 assert.equal(requests.length,1);assert.equal(remote.size,1);assert.equal(requests[0].body.question,'');assert.equal(requests[0].body.reading,'（僅統計，未分享文字）');assert.equal(requests[0].body.engine_version,'V18.6');assert(requests[0].body.visitor_id)
 assert.match(dom.headline.textContent,/報到日仍無法判定/)
 assert.equal(dom.details.children.length,4)
 for(const [j,name] of ['星星','台灣黑熊','蓮花','稻穗'].entries())assert(dom.details.children[j].innerHTML.includes(name))
 for(let j=1;j<4;j++){dom.details.children[j].onclick();assert.equal(focus,j-1)}
 dom.details.children[0].onclick();assert.equal(focus,-1)
 $('note').value='測試私密實際結果';$('note').oninput()
 $('votes').children[1].onclick();$('votes').children[2].onclick();await drain(first)
 assert.equal(remote.size,1);assert.equal(remote.get(first.id).rating,'不準');assert.equal(remote.get(first.id).actual,'')
 assert(requests.every(r=>!JSON.stringify(r.body).includes('測試私密')))
 $('shareRaw').checked=true;await sendFeedback()
 assert.equal(remote.get(first.id).question,last.text);assert(!remote.get(first.id).reading.includes('行動方向'));assert.equal(remote.get(first.id).actual,'')
 $('shareActual').checked=true;await sendFeedback()
 assert.equal(remote.get(first.id).actual,'測試私密實際結果')
 $('shareReading').checked=true;await sendFeedback();assert(remote.get(first.id).reading.includes('行動方向'))
 assert.equal(remote.get(first.id).question,last.text);assert.equal(remote.size,1)
 let second=draw();await drain(second);assert.notEqual(second.id,first.id);assert.equal(remote.get(first.id).visitor_id,remote.get(second.id).visitor_id);assert.equal(remote.size,2)
 // Offline and retry: one id, no duplicate row, clear status on success.
 const transport=global.fetch;global.fetch=async()=>{throw Error('offline')}
 let offline=draw();await drain(offline);assert(offline.syncError);assert.match($('uploadStatus').textContent,/未確認送達/)
 global.fetch=transport;await syncRecord(offline,{forceRating:true});assert(offline.statsSent&&!offline.syncError);assert.equal(remote.size,3)
 // Blocked HTTP response, 200 JSON error.
 global.fetch=async()=>({ok:false,status:422});let refused=draw();await drain(refused);assert(refused.syncError&&!refused.statsSent)
 global.fetch=async()=>({ok:true,headers:{get:()=> 'application/json'},json:async()=>({ok:false})});await syncRecord(refused);assert(refused.syncError&&!refused.statsSent)
 global.fetch=transport
 // User can opt out. No network calls during draw/rating, even after earlier opt-in.
 $('statsOptIn').checked=false;$('statsOptIn').onchange();let count=requests.length
 let local=draw();await drain(local);$('votes').children[0].onclick();await drain(local)
 assert.equal(requests.length,count);assert(local.id.startsWith('local_'));assert.equal(db[OPT_OUT_KEY],'1')
 // Portable files omit all IDs, feedback and upload flags; preserve exact spread.
 const exported=portableReading(first),raw=JSON.stringify(exported)
 assert(raw.includes(question.text));assert(!raw.includes(first.id));assert(!raw.includes('測試私密實際結果'))
 assert.equal(exported.engine,'V18.6');assert.deepEqual(exported.spread.major,[17]);assert.deepEqual(exported.spread.minor,[52,18,39]);assert.equal(exported.spread.seed,80)
 const portableOld={...exported,engine:'V17',originalEngine:'V17',previousSummary:'舊結論'};const imported=importReading(JSON.stringify(portableOld))
 assert.equal(imported.q.engine,'V18.6');assert.equal(imported.sourceEngine,'V17');assert.deepEqual(imported.s.ms,[17]);assert.deepEqual(imported.s.cards,[52,18,39]);assert.equal(imported.s.seed,80)
 assert.equal(imported.q.text,question.text);assert.equal(imported.day,first.day);assert.match($('forecast').textContent,/未重抽/);assert.match($('replayInfo').textContent,/舊結論/)
 $('statsOptIn').checked=true;$('statsOptIn').onchange();$('votes').children[0].onclick();await drain(imported);assert.equal(requests.length,count)
 const bads=[
 {...exported,version:2},{...exported,schema:'foreign'},{...exported,spread:{...exported.spread,minor:[52,52,39]}},
 {...exported,spread:{...exported.spread,minor:[52,53,39]}},{...exported,spread:{...exported.spread,minor:[56,18,39]}},
 {...exported,spread:{...exported.spread,major:[10]}},{...exported,spread:{...exported.spread,major:[17,9]}},
 {...exported,spread:{...exported.spread,seed:-1}},{...exported,question:{...exported.question,domain:'<script>'}},
 {...exported,question:{...exported.question,days:99}},{...exported,question:{...exported.question,text:'x'.repeat(161)}},
 {...exported,question:{...exported.question,text:'健康診斷'}}
 ]
 for(const b of bads)assert.throws(()=>parsePortable(JSON.stringify(b)))
 assert.throws(()=>parsePortable('not json'));assert.throws(()=>parsePortable('x'.repeat(40000)))
 const doubled={...exported,spread:{...exported.spread,major:[10,20,17]}};assert.deepEqual(parsePortable(JSON.stringify(doubled)).s.ms,[10,20,17])
 // Historical review does not send new readings.
 const legacy={...first,id:'test-old',q:{...first.q,engine:undefined},statsAllowed:undefined,summary:'舊版摘要'}
 records.unshift(legacy);persist();listPast();const p=$('past').children[0];p.children[3].children[0].onclick();assert.equal(last.engine,'V17');$('votes').children[1].onclick();await drain(legacy);assert.equal(requests.length,count)
 const png=cv.toBuffer('image/png');assert(png.length>1000)
 last={...last,engine:CURRENT_ENGINE}
 for(let m=0;m<22;m++){state=fill({m,cards:[52,18,39],seed:80});paint();display();assert.equal(dom.details.children.length,4)}
 assert.equal(reviewSet(state,-1,-1,30).length,900)
 const spiritual={...exported,question:{...exported.question,domain:'玄學',topic:'空間氣場',intent:'原因',text:'想了解空間感受',phase:0,goal:0}}
 const si=importReading(JSON.stringify(spiritual))
 assert.equal(si.q.cat,9);assert.equal(si.q.intent,8);assert.equal(si.q.days,0);assert.equal(si.end,null);assert.match(dom.headline.textContent,/原因仍未確定/)
 assert.match(dom.details.children[0].innerHTML,/rws-tag.*星星/);assert.match(dom.details.children[1].innerHTML,/錢幣國王/)
 assert.equal(portableReading(si).question.domain,'玄學')
 assert.equal(requests.length,count)
 // Dynamic form: all 10 modes; optional window toggles and timed modes.
 for(let i=0;i<10;i++){
  $('intent').selectedIndex=i;$('limitTime').checked=false;suggested()
  assert.equal($('timeBlock').hidden,![0,1,2,4].includes(i))
  assert.equal($('timeChoices').hidden,![0,2].includes(i))
  assert.equal(selectedDays(i,false,30),[0,2].includes(i)?30:0)
  $('limitTime').checked=true;updateTime()
  assert.equal(selectedDays(i,true,30),[0,1,2,4].includes(i)?30:0)
 }
 const unknown={...spiritual,engine:'V18.5',question:{...spiritual.question,intent:'是非判斷',days:0}}
 const ui=importReading(JSON.stringify(unknown))
 assert.equal(ui.q.days,0);assert.equal(ui.end,null);assert.equal(due(ui),false)
 assert.equal(dom.luck.textContent,'無法判定');assert(!dom.forecast.textContent.includes('未來 0 天'));assert(!dom.until.textContent.includes('1970'))
 assert.equal(portableReading(ui).question.days,0);assert.equal(readingBody(ui).observe_days,0)
 assert.equal(parsePortable(JSON.stringify(portableReading(ui))).q.intent,9)
 assert.throws(()=>parsePortable(JSON.stringify({...unknown,question:{...unknown.question,intent:'時機'}})))
 listPast();assert.equal(requests.length,count)
 // Real form: select functional-space subset and draw without uploading.
 $('statsOptIn').checked=false;$('statsOptIn').onchange();const priorRequests=requests.length
 choose(9);$('sub').value='居家風水';$('sub').onchange();assert(!$('spaceBlock').hidden)
 assert.equal($('spaceChoices').children.length,8)
 const zone=$('spaceChoices').children.find(x=>x.textContent==='休息區');zone.onclick()
 $('ctxFocus').value='休息與安定';$('ctxWho').value='自己';$('ctxStage').value='尚未採取行動';$('ctxLimit').value='時間有限'
 assert.deepEqual(getSituation().spaces,['休息區'])
 $('intent').selectedIndex=4;suggested();$('q').value='想知道套房如何調整';openDraw();await drain(current)
 assert.equal(current.q.days,0);assert.deepEqual(current.q.situation.spaces,['休息區']);assert.match(dom.headline.textContent,/休息區/);assert.match(dom.insight.innerHTML,/合讀/);assert(!dom.headline.textContent.includes('陽台'))
 const ctxFile=portableReading(current);assert.equal(ctxFile.question.situation.focus,'休息與安定');assert.deepEqual(parsePortable(JSON.stringify(ctxFile)).q.situation.spaces,['休息區'])
 assert.equal(requests.length,priorRequests);assert(!JSON.stringify(readingBody(current)).includes('休息區'))
 choose(1);$('sub').value='招募補人';$('sub').onchange();assert($('spaceBlock').hidden);assert($('ctxStageField').hidden)
 assert(!getSituation().spaces)
 // V19 conditional choice, 44 physical majors, 56 minors, same hand on export/import.
 choose(0);$('sub').value='桃花';$('sub').onchange();assert($('spreadChoice').hidden)
 $('sub').value='戀愛';$('sub').onchange();assert($('spreadChoice').hidden)
 $('q').value='不知道曖昧對象在想什麼';$('q').oninput();assert(!$('spreadChoice').hidden);assert.equal($('pairSelect').value,'single')
 $('sub').value='曖昧';$('sub').onchange();assert(!$('spreadChoice').hidden);assert.equal($('pairSelect').value,'single')
 $('q').value='他已封鎖我，我想知道他在想什麼';$('q').oninput();$('pairSelect').value='pair'
 openDraw();await drain(current);assert.equal(last.engine,PAIR_ENGINE);assert(validPairSpread(state));assert.equal(state.groups.length,5);assert.equal($('pairGroups').children.length,5);assert.equal($('details').children.length,4);assert.match($('headline').textContent,/停止聯絡/)
 assert.equal(requests.length,priorRequests)
 const pr=portableReading(current),was=JSON.stringify(state)
 assert.equal(pr.version,2);assert.equal(parsePortable(JSON.stringify(pr)).q.engine,'V19')
 const pb=readingBody(current);assert.equal(pb.spread_groups.length,5);assert(!JSON.stringify(pb).includes('他已封鎖'))
 const badPair=JSON.parse(JSON.stringify(pr));badPair.spread.groups[1].cards[0]=badPair.spread.groups[0].cards[0];assert.throws(()=>parsePortable(JSON.stringify(badPair)))
 const pi=importReading(JSON.stringify(pr));assert.equal(JSON.stringify(state),was);assert.equal(pi.imported,true);assert.equal(requests.length,priorRequests)
 $('pairGroups').children[1].onclick();assert.equal(pairActive,1);$('details').children[1].onclick();assert.equal(focus,0);$('resetZoom').onclick();assert.equal(focus,-1)
 choose(1);assert($('spreadChoice').hidden);assert.equal($('pairSelect').value,'single')
 console.log('PASS: V19 conditional pair selection, physical spread, role switching, zoom, privacy-safe portable round-trip and rejection boundary')
 console.log('PASS: V18.6 context form, functional-zone selection, portable, no implicit context upload, synthesis')
 console.log('PASS: dynamic windows, zero-day portable, no false deadlines, yes/no UI')
 console.log('PASS: default minimal stats, unique browser id, 3 upserted mock rows, vote ordering, explicit share, errors/retry, opt-out, old/imported no auto-upload, portable file round-trip, 14 invalid files, 22 canvas scenes, QA')
})().catch(e=>{console.error(e);process.exitCode=1})`)
