const test = require('node:test');
const assert = require('node:assert/strict');
const { distributedAuthRateLimit } = require('../dist/middleware/distributedAuthRateLimit');
function invoke(middleware, ip) {
  const result = { status: 200, next: false, headers: {} };
  const req = { ip, socket: {} };
  const res = { setHeader(k,v){ result.headers[k]=v; }, status(n){result.status=n;return this;},json(){return this;} };
  return Promise.resolve(middleware(req,res,()=>{result.next=true;})).then(()=>result);
}
test('multiple processes share the same attempt bucket', async()=>{
  let time=100;
  const counts=new Map();
  const increment=async key=>{const n=(counts.get(key)||0)+1;counts.set(key,n);return n;};
  const first=distributedAuthRateLimit(increment,2,1000,()=>time);
  const second=distributedAuthRateLimit(increment,2,1000,()=>time);
  assert.equal((await invoke(first,'one')).next,true);
  assert.equal((await invoke(second,'one')).next,true);
  assert.equal((await invoke(first,'one')).status,429);
  assert.equal((await invoke(second,'two')).next,true);
  time=1000;
  assert.equal((await invoke(second,'one')).next,true);
});
test('shared store outage fails closed',async()=>{
  const limiter=distributedAuthRateLimit(async()=>{throw Error('offline');});
  assert.equal((await invoke(limiter,'one')).status,503);
});
