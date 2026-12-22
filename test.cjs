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
