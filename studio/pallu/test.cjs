const fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/index.html','utf8')
const core=html.split('// BEGIN MODEL')[1].split('// END MODEL')[0]
const count=new Function(core+'\n'+String.raw`let count=0
function check(condition){if(!condition)throw Error('Failed check '+(count+1));count++}
const r=[255,0,0],g=[0,255,0],b=[0,0,255]
check(palette([r,r,g,b])[0].hex==='#ff0000')
check(palette([g])[0].count===1)
check(palette([g]).length===3)
check(palette([r,[252,0,0],g,b])[0].hex==='#fe0000')
check(palette(Array(4096).fill(b)).reduce((n,x)=>n+x.count,0)===4096)
let failed=false
try{palette([])}catch{failed=true}
check(failed)`+'\nreturn count')()
console.log(count+' checks passed')
