// Optional native-canvas integration smoke test: npm install --no-save @napi-rs/canvas
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dom={},el=()=>({setCustomValidity(){},reportValidity(){},scrollIntoView(){},selectedIndex:0,children:[],appendChild(e){this.children.push(e);if(e.id)dom[e.id]=e},setAttribute(k,v){this[k]=v},replaceChildren(){this.children=[]},showModal(){},close(){},value:'',checked:false,hidden:true})
global.document={addEventListener(k,fn){this[k]=fn},getElementById:id=>dom[id]??=(id==='painting'?Object.assign(createCanvas(1536,1024),el()):el()),createElement:t=>t==='canvas'?createCanvas(1536,1024):el()}
global.window=global
const code=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0].split('Promise.all(Object.keys(atlas)')[0]
eval(code.replace('(()=>{','')+`
;(async()=>{
 await Promise.all(Object.keys(atlas).map(async k=>images[k]=await loadImage(Buffer.from(atlas[k],'base64'))))
 window.scrollTo=()=>{}
 const db={};global.localStorage={getItem:k=>db[k],setItem:(k,x)=>db[k]=x}
 let requests=[];global.fetch=async(url,opts)=>{requests.push({url,body:JSON.parse(opts.body)});return {ok:true}}
 global.confirm=()=>true;setup()
 last={engine:'V18',goal:0,days:30,date:period(30),cat:1,sub:'招募補人',intent:0,text:'部門新人什麼時候到職？',hire:true,phase:0}
 state=fill({m:17,cards:[52,18,39],seed:80});paint();display()
 assert.match(dom.headline.textContent,/報到日還看不出來/)
 assert.equal(dom.details.children.length,4)
 for(const [j,name] of ['星星','台灣黑熊','蓮花','稻穗'].entries())assert(dom.details.children[j].innerHTML.includes(name))
 for(let j=1;j<4;j++){dom.details.children[j].onclick();assert.equal(focus,j-1)}
 dom.details.children[0].onclick();assert.equal(focus,-1)
 assert(dom.insight.innerHTML.includes('有利因素'))
 remember();assert.equal(requests.length,0)
 $('votes').children[1].onclick();assert.equal(requests.length,0)
 await sendFeedback();assert.equal(requests.length,0)
 $('consent').checked=true;await sendFeedback()
 assert.equal(requests.length,2);assert.equal(requests[0].body.question,'');assert.equal(requests[0].body.engine_version,'V18')
 assert(requests[0].body.reading.includes('行動方向'))
 $('consent').checked=$('shareRaw').checked=true;await sendFeedback()
 assert.equal(requests[2].body.question,last.text)
 assert.equal(requests[0].body.id,requests[2].body.id)
 global.fetch=async()=>{throw Error('offline')};$('consent').checked=true;await sendFeedback()
 assert.match($('uploadStatus').textContent,/未確認送達/)
 // Local journal retains original engine; a V17 record remains V17.
 const legacy={...current,id:'test-old',q:{...last,engine:undefined},summary:'舊版摘要'}
 records.unshift(legacy);persist();listPast()
 const p=$('past').children[0];p.children[3].children[0].onclick();assert.equal(last.engine,'V17')
 const png=cv.toBuffer('image/png');assert(png.length>1000)
 // All scenes retain valid render+interpretation, including supplemental major draw.
 last={...last,engine:'V18'}
 for(let m=0;m<22;m++){state=fill({m,cards:[52,18,39],seed:80});paint();display();assert.equal(dom.details.children.length,4)}
 let samples=reviewSet(state,-1,-1,30);assert.equal(samples.length,656)
 console.log('UI/canvas, 22 scenes, focus, PNG, 656 QA entries, opt-in, retry, legacy journal PASS')
})().catch(e=>{console.error(e);process.exitCode=1})`)
