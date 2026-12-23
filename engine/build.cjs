// Re-embed maintained source into the standalone HTML. No network dependencies.
const fs=require('node:fs'),path=require('node:path')
const target=path.resolve(__dirname,'../index.html')
let html=fs.readFileSync(target,'utf8')
const bundle=['card-data.js','context-data.js','interpret.js'].map(x=>fs.readFileSync(path.join(__dirname,x),'utf8').trimEnd()).join('\n')+'\n'
const start='// V18 ENGINE START\n',end='// V18 ENGINE END'
const first=html.indexOf(start),last=html.indexOf(end,first+start.length)
if(first<0||last<0)throw Error('engine markers absent')
html=html.slice(0,first+start.length)+bundle+html.slice(last)
const feedback=fs.readFileSync(path.join(__dirname,'feedback.js'),'utf8')
const a=html.indexOf('// Default minimal statistics;'),b=html.indexOf('function remember(){',a)
if(a<0||b<0)throw Error('feedback markers absent')
html=html.slice(0,a)+feedback+'// PORTABLE START\n'+fs.readFileSync(path.join(__dirname,'portable.js'),'utf8')+'// PORTABLE END\n'+html.slice(b)
const art=fs.readFileSync(path.join(__dirname,'art.js'),'utf8').trimEnd()+'\n'
const artStart='// ART ENGINE START\n',artEnd='// ART ENGINE END'
const ai=html.indexOf(artStart),aj=html.indexOf(artEnd,ai+artStart.length)
if(ai<0||aj<0)throw Error('art markers absent')
html=html.slice(0,ai+artStart.length)+art+html.slice(aj)
const pair=['pair.js','pair-art.js'].map(x=>fs.readFileSync(path.join(__dirname,x),'utf8').trimEnd()).join('\n')+'\n'
const ps='// PAIR ENGINE START\n',pe='// PAIR ENGINE END',pi=html.indexOf(ps),pj=html.indexOf(pe,pi+ps.length)
if(pi<0||pj<0)throw Error('pair markers absent')
html=html.slice(0,pi+ps.length)+pair+html.slice(pj)
fs.writeFileSync(target,html)
console.log('V19 HTML rebuilt')
