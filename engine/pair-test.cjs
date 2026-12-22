// 兩岸觀心：出現條件、抽牌、解讀。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const html=read('index.html'),src=read('engine/pair.js')
assert(html.includes(src.trimEnd()),'run node engine/build.cjs')
const MAJORS=Array.from({length:22},(_,i)=>({id:i,core:'c'+i,strength:'s'+i,challenge:'x'+i,value:i%5-2}))
const box={amp:m=>m===10||m===20,V18:{MAJORS},Math}
vm.createContext(box);vm.runInContext(src+';this.api={pairEligible,pairDeal,pairRead}',box)
const {pairEligible,pairDeal,pairRead}=box.api
assert(pairEligible(0,'曖昧',''));assert(pairEligible(0,'戀愛','他怎麼看我'));assert(pairEligible(0,'桃花','她對我有意思嗎'))
assert(!pairEligible(0,'單身',''));assert(!pairEligible(0,'戀愛','何時脫單'));assert(!pairEligible(1,'工作','他會錄取我嗎'))
let turns=0
for(let n=0;n<20000;n++){
 const hand=pairDeal(),all=hand.flat()
 assert.equal(hand.length,5)
 for(let m=0;m<22;m++)assert(all.filter(x=>x===m).length<=2)
 for(const chain of hand){assert(![10,20].includes(chain.at(-1)));assert(chain.slice(0,-1).every(x=>x===10||x===20));turns+=chain.length-1}
 const o=pairRead(hand)
 assert.equal(o.lines.length,5);assert(o.balance);assert(!/undefined|NaN/.test(o.lines.join('')+o.balance))
}
assert(turns>0)
console.log('PASS: 兩岸觀心 eligibility, 20000 deals, amplifier positions, readings')
