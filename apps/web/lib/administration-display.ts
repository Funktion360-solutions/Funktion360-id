/** Server-side transport for the existing Administration v1 display endpoints. */
import 'server-only';
import {parseMembershipDisplay,parseProductDisplay,type IdentityBinding,type AdministrationMembership,type RegisteredProducts} from '@funktion360/identity-client/contracts';
const TRUSTED_ORIGIN='https://administration.funktion360.dk';
const TRUSTED_ISSUER='https://fthalqavjmsydmqszvkk.supabase.co/auth/v1';
const MAX_RESPONSE_BYTES=8*1024*1024;
type DisplayPath='/api/identity/memberships'|'/api/identity/products';
async function boundedJson(response:Response):Promise<unknown>{
 const declared=response.headers.get('content-length');
 if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>MAX_RESPONSE_BYTES))throw Error('Response size');
 if(!response.body)throw Error('Missing response');
 const reader=response.body.getReader();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let size=0,body='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>MAX_RESPONSE_BYTES){await reader.cancel();throw Error('Response size');}
   body+=decoder.decode(value,{stream:true});
  }
  body+=decoder.decode();
  return JSON.parse(body);
 }finally{reader.releaseLock();}
}
async function display<T>(path:DisplayPath,token:string|undefined,subject:string,parse:(body:unknown,expected:IdentityBinding)=>T|null):Promise<T|null>{
 if(!token||!/^[^\s]{1,8192}$/.test(token))return null;
 try{
  const base=new URL(process.env.ADMINISTRATION_BASE_URL||TRUSTED_ORIGIN);
  if(base.origin!==TRUSTED_ORIGIN||base.username||base.password)return null;
  const response=await fetch(new URL(path,base),{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)return null;
  return parse(await boundedJson(response),{issuer:TRUSTED_ISSUER,subject});
 }catch{return null;}
}
export function administrationMemberships(token:string|undefined,subject:string):Promise<AdministrationMembership[]|null>{
 return display('/api/identity/memberships',token,subject,parseMembershipDisplay);
}
export function administrationProducts(token:string|undefined,subject:string):Promise<RegisteredProducts|null>{
 return display('/api/identity/products',token,subject,parseProductDisplay);
}
