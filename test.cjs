const assert = require('node:assert/strict')
const html = require('node:fs').readFileSync(__dirname+'/index.html','utf8')
const {spectrum,simulate}=require('node:vm').runInNewContext(html.split('<script id="dsp">')[1].split('</script>')[0]+';({spectrum,simulate})')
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
console.log('All DSP checks passed')
