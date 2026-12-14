import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdministrationTransport} from '../lib/administration-transport.ts';
const subject='00000000-0000-4000-8000-000000000001';
const envelope={version:1,issuer:'https://fthalqavjmsydmqszvkk.supabase.co/auth/v1',subject};
const response=()=>Response.json({...envelope,memberships:[]});
test('transport binds destination and uses non-caching, redirect-denying request options',async()=>{
 const seen:string[]=[];
 const fetcher:typeof fetch=async(input,init)=>{
  seen.push(String(input));const headers=new Headers(init?.headers);
  assert.equal(headers.get('Authorization'),'Bearer synthetic-token');assert.equal(headers.get('Accept'),'application/json');
  assert.equal(init?.cache,'no-store');assert.equal(init?.redirect,'error');assert.ok(init?.signal);
  return String(input).endsWith('/products')?Response.json({...envelope,products:{accounts:[],requests:[]}}):response();
 };
 const t=createAdministrationTransport({fetcher});
 assert.deepEqual(await t.memberships('synthetic-token',subject),[]);
 assert.deepEqual(await t.products('synthetic-token',subject),{accounts:[],requests:[]});
 assert.deepEqual(seen,['https://administration.funktion360.dk/api/identity/memberships','https://administration.funktion360.dk/api/identity/products']);
});
test('untrusted destinations and URL credentials never receive tokens',async()=>{
 let calls=0;const fetcher:typeof fetch=async()=>{calls++;return response();};
 for(const baseUrl of ['http://administration.funktion360.dk','https://example.invalid','https://administration.funktion360.dk.example.invalid','https://user@administration.funktion360.dk','https://administration.funktion360.dk:8443','not a URL']){
  assert.equal(await createAdministrationTransport({baseUrl,fetcher}).memberships('token',subject),null);
 }
 assert.equal(calls,0);
});
test('invalid token or subject is rejected before network',async()=>{
 let calls=0;const t=createAdministrationTransport({fetcher:async()=>{calls++;return response();}});
 for(const token of [undefined,'','a b','a\n','a'.repeat(8193)])assert.equal(await t.memberships(token,subject),null);
 assert.equal(await t.memberships('token','bad'),null);assert.equal(calls,0);
});
test('HTTP failures, redirect and network rejection are unavailable, never empty',async()=>{
 for(const status of [301,401,403,429,500,503])assert.equal(await createAdministrationTransport({fetcher:async()=>new Response('error',{status})}).memberships('token',subject),null);
 assert.equal(await createAdministrationTransport({fetcher:async()=>{throw Error('network');}}).memberships('token',subject),null);
 const redirected=response();Object.defineProperty(redirected,'redirected',{value:true});
 assert.equal(await createAdministrationTransport({fetcher:async()=>redirected}).memberships('token',subject),null);
});
test('timeout abort is forwarded to fetch and fails closed',async()=>{
 const t=createAdministrationTransport({timeoutMs:10,fetcher:async(_input,init)=>new Promise<Response>((resolve,reject)=>{
  const keepAlive=setTimeout(()=>resolve(response()),1000);
  init?.signal?.addEventListener('abort',()=>{clearTimeout(keepAlive);reject(Error('aborted'));},{once:true});
 })});
 assert.equal(await t.memberships('token',subject),null);
});
test('declared oversize or malformed response length is rejected and body cancelled',async()=>{
 for(const size of ['1001','oops']){
  let cancelled=false;
  const stream=new ReadableStream<Uint8Array>({cancel(){cancelled=true;}});
  const t=createAdministrationTransport({maxBytes:1000,fetcher:async()=>new Response(stream,{headers:{'content-length':size}})});
  assert.equal(await t.memberships('token',subject),null);assert.equal(cancelled,true);
 }
});
test('streamed response beyond byte cap is rejected even without content length',async()=>{
 let cancelled=false;const stream=new ReadableStream<Uint8Array>({start(c){c.enqueue(new Uint8Array(65));},cancel(){cancelled=true;}});
 assert.equal(await createAdministrationTransport({maxBytes:64,fetcher:async()=>new Response(stream)}).memberships('token',subject),null);
 assert.equal(cancelled,true);
});
test('malformed JSON, invalid UTF8 and missing body fail closed',async()=>{
 for(const value of [new Response('{bad'),new Response(new Uint8Array([0xff])),new Response(null)])assert.equal(await createAdministrationTransport({fetcher:async()=>value}).memberships('token',subject),null);
});
test('chunked UTF8 valid response is decoded correctly and subject mismatch rejected',async()=>{
 const data=new TextEncoder().encode(JSON.stringify({...envelope,memberships:[{organization_id:'10000000-0000-4000-8000-000000000001',name:'Ærø',role:'owner',status:'active',product:'favn360'}]}));
 const t=createAdministrationTransport({fetcher:async()=>new Response(new ReadableStream({start(c){for(const byte of data)c.enqueue(Uint8Array.of(byte));c.close();}}))});
 assert.equal((await t.memberships('token',subject))?.[0].name,'Ærø');
 assert.equal(await t.memberships('token','00000000-0000-4000-8000-000000000002'),null);
});
test('limits cannot be increased beyond configured production bounds',()=>{
 assert.throws(()=>createAdministrationTransport({maxBytes:8*1024*1024+1}));
 assert.throws(()=>createAdministrationTransport({timeoutMs:8001}));
 assert.throws(()=>createAdministrationTransport({timeoutMs:0}));
});
