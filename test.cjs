const assert = require('node:assert/strict')
const html = require('node:fs').readFileSync(__dirname+'/index.html','utf8')
const {spectrum,simulate,wilson95}=require('node:vm').runInNewContext(html.split('<script id="dsp">')[1].split('</script>')[0]+';({spectrum,simulate,wilson95})')
for(const f of [64,960,250]){
 const a=spectrum(Array.from({length:1024},(_,i)=>1.5*Math.sin(2*Math.PI*f*i/1024)))
 assert.ok(Math.abs(a[Math.min(f,1024-f)]-1.5)<1e-10)
}
assert.equal(spectrum([1,1,1,1])[0],1)
assert.equal(spectrum([1,-1,1,-1])[2],1)
assert.throws(()=>spectrum([1,2,3]))
// A periodic Hann preserves bin-centred peak amplitude and spreads to both neighbours.
const tone=f=>Array.from({length:1024},(_,i)=>1.5*Math.sin(2*Math.PI*f*i/1024))
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,actual+' vs '+expected)
const samples=Object.freeze(tone(64))
const hann=spectrum(samples,'hann')
near(hann[64],1.5)
near(hann[63],0.75)
near(hann[65],0.75)
near(hann[62],0)
near(spectrum(tone(960),'hann')[64],1.5)
near(spectrum([1,1,1,1],'hann')[0],1)
near(spectrum([1,-1,1,-1],'hann')[2],1)
assert.throws(()=>spectrum(samples,'invalid'))
const offBin=tone(64.5)
const distant=a=>Math.max(...a.filter((_,k)=>Math.abs(k-64.5)>5))
assert.ok(distant(spectrum(offBin,'hann'))<0.05*distant(spectrum(offBin)))
// Exercise the embedded UI without a browser or external dependencies.
{
 const vm=require('node:vm')
 const noop=()=>{}
 const canvas=new Proxy({},{get:()=>noop})
 const element=()=>({append:noop,replaceChildren:noop,setAttribute:noop,
  clientWidth:600,clientHeight:193,getContext:()=>canvas})
 const nodes=Object.fromEntries(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>[m[1],element()]))
 const selector=nodes.fftWindow
 selector.value='rectangular'
 Object.defineProperty(selector,'selectedOptions',{get:()=>[{textContent:selector.value}]})
 const context=vm.createContext({window:{},devicePixelRatio:1,
  document:{documentElement:{},getElementById:id=>nodes[id],createElement:element}})
 for(const [,source] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))
  vm.runInContext(source,context)
 const table=()=>Array.from(vm.runInContext('rows',context))
 const raw=rows=>rows.map(line=>line.split(',').slice(0,2).join(','))
 const original=table()
 nodes.qpsk.onclick()
 const sweep=table()
 assert.equal(sweep.length,18)
 nodes.tone.onclick()
 selector.value='hann'
 selector.onchange()
 const windowed=table()
 assert.deepEqual(raw(windowed),raw(original))
 assert.notDeepEqual(windowed,original)
 nodes.qpsk.onclick()
 assert.equal(nodes.windowControl.hidden,true)
 assert.deepEqual(table(),sweep)
 nodes.lang.onclick()
 nodes.tone.onclick()
 assert.equal(nodes.windowControl.hidden,false)
 assert.equal(selector.value,'hann')
 assert.deepEqual(table(),windowed)
 nodes.reset.onclick()
 assert.equal(selector.value,'rectangular')
 assert.deepEqual(table(),original)
}
for(const [db,expected] of [[0,.07865],[4,.0125],[8,.000191]]){
 const measured=simulate(db,65536).ber
 console.log(db,measured)
 assert.ok(Math.abs(measured-expected)<5*Math.sqrt(expected*(1-expected)/131072))
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10, a+' vs '+b)
const [lo,hi]=wilson95(5,10)
close(lo,0.236593090512564)
close(hi,0.763406909487436)
const zero=wilson95(0,16384)
assert.equal(zero[0],0)
close(zero[1],3.841458820694124/(16384+3.841458820694124))
assert.equal(wilson95(10,10)[1],1)
for(const args of [[0,0],[11,10],[-1,10],[0.5,10],[1,1.5]]) assert.throws(()=>wilson95(...args))
for(let db=-4;db<=12;db++){
 const {bits,ber,interval}=simulate(db)
 assert.equal(bits,16384)
 assert.ok(0<=interval[0] && interval[0]<=ber && ber<=interval[1] && interval[1]<=1)
}
console.log('All DSP checks passed')
