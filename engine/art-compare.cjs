// Usage: node engine/art-compare.cjs <baseline-art-review-directory> [current-art-review-directory]
// Both directories must contain the identical numbered fixed fixtures.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const before=process.argv[2],after=process.argv[3]||path.join(__dirname,'art-review')
if(!before)throw Error('A directory containing the baseline manifest and 24 images is required')
;(async()=>{
 const left=JSON.parse(fs.readFileSync(path.join(before,'manifest.json'))),right=JSON.parse(fs.readFileSync(path.join(after,'manifest.json')))
 const fixtureKey=f=>JSON.stringify([f.file,f.major,f.minor,f.seed,f.counts])
 assert.deepEqual(left.fixtures.map(fixtureKey),right.fixtures.map(fixtureKey),'fixture baseline must match')
 for(const [dir,manifest] of [[before,left],[after,right]])for(const f of manifest.fixtures){
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,f.file))).digest('hex'),f.sha256,'fixture hash '+f.file)
 }
 const w=528,h=352,row=h+24
 for(let page=0;page<3;page++){
  const sheet=createCanvas(w*2+24,row*8+20),g=sheet.getContext('2d')
  g.fillStyle='#e7e0d0';g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle='#382e24';g.font='15px sans-serif'
  for(let i=0;i<8;i++){
   const f=right.fixtures[page*8+i],y=i*row+5
   g.fillText(f.file.slice(0,2)+'   BEFORE',8,y+16)
   g.fillText(f.file.slice(0,2)+'   AFTER',w+16,y+16)
   g.drawImage(await loadImage(path.join(before,f.file)),8,y+21,w,h)
   g.drawImage(await loadImage(path.join(after,f.file)),w+16,y+21,w,h)
  }
  fs.writeFileSync(path.join(after,'compare-'+(page+1)+'.jpg'),sheet.toBuffer('image/jpeg',83))
 }
 console.log('PASS 24 paired fixtures; 3 before/after sheets')
})().catch(e=>{console.error(e);process.exitCode=1})
