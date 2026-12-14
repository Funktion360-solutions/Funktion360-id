import {parseMembershipDisplay,parseProductDisplay,type IdentityBinding,type AdministrationMembership,type RegisteredProducts} from '@funktion360/identity-client/contracts';
const TRUSTED_ORIGIN='https://administration.funktion360.dk';
const TRUSTED_ISSUER='https://fthalqavjmsydmqszvkk.supabase.co/auth/v1';
const MAX_RESPONSE_BYTES=8*1024*1024;
type DisplayPath='/api/identity/memberships'|'/api/identity/products';
type TransportOptions={baseUrl?:string;fetcher?:typeof fetch;timeoutMs?:number;maxBytes?:number};
async function boundedJson(response:Response,maxBytes:number):Promise<unknown>{
 const declared=response.headers.get('content-length');
 if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>maxBytes)){await response.body?.cancel();throw Error('Response size');}
 if(!response.body)throw Error('Missing response');
 const reader=response.body.getReader();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let size=0,body='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>maxBytes)throw Error('Response size');
   body+=decoder.decode(value,{stream:true});
  }
  body+=decoder.decode();
  return JSON.parse(body);
 }catch(error){try{await reader.cancel();}catch{}throw error;}finally{reader.releaseLock();}
}
/** Server-only caller supplies a trusted authenticated subject. This adapter does not validate JWTs. */
export function createAdministrationTransport(options:TransportOptions={}){
 const fetcher=options.fetcher??fetch;
 const timeoutMs=options.timeoutMs??8000;
 const maxBytes=options.maxBytes??MAX_RESPONSE_BYTES;
 if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>8000||!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>MAX_RESPONSE_BYTES)throw Error('Invalid transport limits');
 async function display<T>(path:DisplayPath,token:string|undefined,subject:string,parse:(body:unknown,expected:IdentityBinding)=>T|null):Promise<T|null>{
  if(!token||!/^[^\s]{1,8192}$/.test(token)||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subject))return null;
  try{
   const base=new URL(options.baseUrl||TRUSTED_ORIGIN);
   if(base.origin!==TRUSTED_ORIGIN||base.username||base.password)return null;
   const response=await fetcher(new URL(path,base),{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(timeoutMs)});
   if(!response.ok||response.redirected){await response.body?.cancel();return null;}
   return parse(await boundedJson(response,maxBytes),{issuer:TRUSTED_ISSUER,subject});
  }catch{return null;}
 }
 return {
  memberships:(token:string|undefined,subject:string):Promise<AdministrationMembership[]|null>=>display('/api/identity/memberships',token,subject,parseMembershipDisplay),
  products:(token:string|undefined,subject:string):Promise<RegisteredProducts|null>=>display('/api/identity/products',token,subject,parseProductDisplay),
 };
}
