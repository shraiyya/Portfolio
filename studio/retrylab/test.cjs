const fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/index.html','utf8')
const core=html.split('// BEGIN MODEL')[1].split('// END MODEL')[0]
const count=new Function(core+'\n'+String.raw`let count=0
function check(condition){if(!condition)throw Error('Failed check '+(count+1));count++}
const trace=samples[0]
check(replay(trace).ms===4170)
check(replay(trace,{backoff:100}).ms===4470)
check(replay(trace,{retries:1}).reason==='Retry limit')
check(replay(trace,{budget:32}).reason==='Completed')
check(replay(trace,{budget:31}).cents===18)
check(replay(trace,{deadline:419}).ms===0)
check(replay(samples[2]).reason==='No more evidence')
check(replay(samples[1],{budget:50}).reason==='Cost limit')
check(replay([{name:'x',attempts:[[1,1,true],[1,1,false]]}]).events.length===1)
for(const t of [[],null,[{}],[{name:'x',attempts:[[-1,1,true]]}],[{name:'x',attempts:[[1,1,1]]}]]){
 let failed=false
 try{validate(t)}catch{failed=true}
 check(failed)
}`+'\nreturn count')()
console.log(count+' checks passed')
