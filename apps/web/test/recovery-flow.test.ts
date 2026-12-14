import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverAccount,recoveryChoice,selectRecoveryFactor,type RecoveryAdapter,type RecoveryFactor} from '../lib/recovery-flow.ts';

const primary: RecoveryFactor={id:'primary',status:'verified',factor_type:'totp',friendly_name:'Funktion360 ID'};
const backup: RecoveryFactor={id:'backup',status:'verified',factor_type:'totp',friendly_name:'Funktion360 ID backup'};
const input={token:'synthetic',password:'synthetic-password',code:'123456',choice:'primary' as const};
function fixture(overrides:Partial<RecoveryAdapter>={}, factors:RecoveryFactor[]=[primary,backup]) {
 const calls:string[]=[];
 const auth:RecoveryAdapter={
  verify:async()=>{calls.push('verify');return 'user';},
  user:async()=>{calls.push('user');return {id:'user',factors};},
  challenge:async id=>{calls.push('challenge:'+id);return true;},
  assurance:async()=>{calls.push('assurance');return 'aal2';},
  update:async()=>{calls.push('update');return true;},
  signOut:async scope=>{calls.push('signOut:'+scope);return true;},
  ...overrides
 };
 return {auth,calls};
}
test('recovery factor choice is explicit and ignores unverified factors',()=>{
 assert.equal(recoveryChoice(null),'primary');
 assert.equal(recoveryChoice('backup'),'backup');
 assert.equal(recoveryChoice(['backup']),undefined);
 assert.equal(selectRecoveryFactor([backup,primary],'primary')?.id,'primary');
 assert.equal(selectRecoveryFactor([primary,backup],'backup')?.id,'backup');
 assert.equal(selectRecoveryFactor([primary,{...backup,status:'unverified'}],'backup'),undefined);
 assert.equal(selectRecoveryFactor([backup,{...backup,id:'duplicate'}],'backup'),undefined);
});
test('backup code verifies only the selected factor before password change and global revocation',async()=>{
 const f=fixture();
 assert.equal(await recoverAccount(f.auth,{...input,choice:'backup'}),'password_reset');
 assert.deepEqual(f.calls,['verify','user','challenge:backup','assurance','user','update','signOut:global']);
});
test('failed MFA or missing AAL2 cannot update the password; cleanup is local',async()=>{
 for(const overrides of [{challenge:async()=>false},{assurance:async()=> 'aal1'}]){
  const f=fixture(overrides);
  assert.equal(await recoverAccount(f.auth,input),'mfa');
  assert.equal(f.calls.includes('update'),false);
  assert.equal(f.calls.at(-1),'signOut:local');
 }
});
test('expired token or wrong account never reaches MFA or password update',async()=>{
 for(const overrides of [{verify:async()=>undefined},{user:async()=>({id:'other',factors:[primary]})}]){
  const f=fixture(overrides);
  assert.equal(await recoverAccount(f.auth,input),'expired');
  assert.equal(f.calls.includes('update'),false);
  assert.equal(f.calls.at(-1),'signOut:local');
 }
});
test('changed identity or factor after MFA fails closed',async()=>{
 let reads=0;
 const f=fixture({user:async()=>({id:'user',factors:++reads===1?[primary]:[]})});
 assert.equal(await recoverAccount(f.auth,input),'mfa');
 assert.equal(f.calls.includes('update'),false);
});
test('users without verified factors can still recover',async()=>{
 const f=fixture({},[{...primary,status:'unverified'}]);
 assert.equal(await recoverAccount(f.auth,{...input,code:''}),'password_reset');
 assert.deepEqual(f.calls,['verify','user','update','signOut:global']);
});
test('unsupported verified factor or unavailable selected backup is not bypassed',async()=>{
 for(const factors of [[{...primary,factor_type:'phone'}],[primary]]){
  const f=fixture({},factors);
  assert.equal(await recoverAccount(f.auth,{...input,choice:'backup'}),'mfa');
  assert.equal(f.calls.includes('update'),false);
 }
});
test('failed password update never revokes every session',async()=>{
 const f=fixture({update:async()=>false});
 assert.equal(await recoverAccount(f.auth,input),'retry');
 assert.equal(f.calls.at(-1),'signOut:local');
});
test('failed global revocation reports partial success and cleans up local recovery session',async()=>{
 const scopes:string[]=[];
 const f=fixture({signOut:async scope=>{scopes.push(scope);return scope==='local';}});
 assert.equal(await recoverAccount(f.auth,input),'password_reset_sessions_unconfirmed');
 assert.deepEqual(scopes,['global','local']);
});
test('thrown revocation error still reports password changed and local cleanup',async()=>{
 const f=fixture({signOut:async scope=>{if(scope==='global')throw Error('offline');return true;}});
 assert.equal(await recoverAccount(f.auth,input),'password_reset_sessions_unconfirmed');
});
