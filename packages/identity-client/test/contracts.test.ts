import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMembershipDisplay,parseProductDisplay,MEMBERSHIP_ROLES,MEMBERSHIP_STATUSES,REQUEST_STATUSES} from '../src/contracts.ts';
const expected={issuer:'https://identity.example.invalid/auth/v1',subject:'00000000-0000-4000-8000-000000000001'};
const org='10000000-0000-4000-8000-00000000000a';
const req='20000000-0000-4000-8000-00000000000b';
const member={organization_id:org,name:'Synthetic tenant',role:'owner',status:'active',product:'favn360'};
const request={id:req,name:'Synthetic request',status:'pending'};
const account={system:'voreskok',registered:true};
const envelope={version:1,...expected};
const memberships=(items:unknown[])=>({...envelope,memberships:items});
const products=(accounts:unknown[],requests:unknown[])=>({...envelope,products:{accounts,requests}});
test('valid v1 empty collections are distinct from unavailable or malformed responses',()=>{
 assert.deepEqual(parseMembershipDisplay(memberships([]),expected),[]);
 assert.deepEqual(parseProductDisplay(products([],[]),expected),{accounts:[],requests:[]});
 for(const v of [null,undefined,[],{},true,'error']){assert.equal(parseMembershipDisplay(v,expected),null);assert.equal(parseProductDisplay(v,expected),null);}
});
test('both contracts require exact issuer, verified subject and numeric v1',()=>{
 for(const patch of [{version:2},{version:'1'},{issuer:expected.issuer+'/'},{subject:'00000000-0000-4000-8000-000000000002'}]){
  assert.equal(parseMembershipDisplay({...memberships([member]),...patch},expected),null);
  assert.equal(parseProductDisplay({...products([account],[request]),...patch},expected),null);
 }
 assert.equal(parseMembershipDisplay(memberships([member]),{...expected,subject:'bad'}),null);
});
test('all supported membership roles and statuses retain display semantics',()=>{
 for(const role of MEMBERSHIP_ROLES)for(const status of MEMBERSHIP_STATUSES){
  const row={...member,role,status};assert.deepEqual(parseMembershipDisplay(memberships([row]),expected),[row]);
 }
});
test('malformed membership rows reject entire response including valid siblings',()=>{
 for(const patch of [{organization_id:'-'.repeat(36)},{name:''},{name:'x'.repeat(501)},{role:'superadmin'},{status:'removed'},{product:'other'}]){
  assert.equal(parseMembershipDisplay(memberships([member,{...member,...patch}]),expected),null);
 }
 assert.equal(parseMembershipDisplay(memberships([null]),expected),null);
});
test('duplicate organization identities reject even across UUID letter case',()=>{
 assert.equal(parseMembershipDisplay(memberships([member,{...member,organization_id:org.toUpperCase(),role:'admin'}]),expected),null);
});
test('projection allowlist drops unexpected privilege and private fields',()=>{
 assert.deepEqual(parseMembershipDisplay(memberships([{...member,permissions:['all'],secret:'ignored'}]),expected),[member]);
 assert.deepEqual(parseProductDisplay(products([{...account,entitlement:'all'}],[{...request,internal:'ignored'}]),expected),{accounts:[account],requests:[request]});
});
test('product display accepts known request statuses and additional system codes',()=>{
 const rows=REQUEST_STATUSES.map((status,i)=>({...request,id:'20000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),status}));
 const accounts=[account,{system:'future-product',registered:false},account];
 assert.deepEqual(parseProductDisplay(products(accounts,rows),expected),{accounts,requests:rows});
});
test('malformed product display rows fail closed',()=>{
 for(const a of [null,{system:'',registered:true},{system:'x'.repeat(101),registered:true},{system:'voreskok',registered:1}])assert.equal(parseProductDisplay(products([account,a],[request]),expected),null);
 for(const q of [null,{...request,id:'invalid'},{...request,name:'x'.repeat(501)},{...request,status:'withdrawn'}])assert.equal(parseProductDisplay(products([account],[request,q]),expected),null);
});
test('duplicate request IDs reject even across UUID letter case',()=>{
 assert.equal(parseProductDisplay(products([account],[request,{...request,id:req.toUpperCase()}]),expected),null);
});
test('collection bounds reject oversized responses without truncation',()=>{
 assert.equal(parseMembershipDisplay(memberships(Array(1001).fill(member)),expected),null);
 assert.equal(parseProductDisplay(products(Array(1001).fill(account),[]),expected),null);
 assert.equal(parseProductDisplay(products([],Array(1001).fill(request)),expected),null);
 assert.equal(parseProductDisplay(products(Array(1000).fill(account),[]),expected)?.accounts.length,1000);
});
