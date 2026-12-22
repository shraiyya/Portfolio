const fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/index.html','utf8')
const core=html.split('// BEGIN MODEL')[1].split('// END MODEL')[0]
const count=new Function(core+'\n'+String.raw`let count=0
function check(condition){if(!condition)throw Error('Failed check '+(count+1));count++}
const day=face=>Array.from({length:96},(_,i)=>lit(sun(37.37,355,i/4,face),2.5,1.9,.75))
check(day(180).filter(Boolean).length===21)
check(!day(0).some(Boolean))
check(!lit(sun(18,81,0,0),2,2))
check(!lit({up:1,side:0,front:.1},2,1))
check(!lit({up:1,side:2,front:1},3,1))
check(JSON.stringify(intervals([true,true,false,true]))==='[[0,2],[3,4]]')
check(sun(37,81,9,90).front>0)
check(sun(37,81,15,270).front>0)
check(day(180).every((_,i)=>Math.abs(Math.hypot(...Object.values(sun(-33,355,i/4,135)))-1)<1e-10))`+'\nreturn count')()
console.log(count+' checks passed')
