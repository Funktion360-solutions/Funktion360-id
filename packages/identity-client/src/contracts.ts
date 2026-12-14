/** Administration v1 account display projections. Never use as authorization grants. */
export const DISPLAY_CONTRACT_VERSION = 1 as const;
export const MEMBERSHIP_ROLES = ['owner','admin','member','billing'] as const;
export const MEMBERSHIP_STATUSES = ['active','suspended'] as const;
export const REQUEST_STATUSES = ['pending','provisioning','active','failed','suspended'] as const;
export type MembershipRole = typeof MEMBERSHIP_ROLES[number];
export type MembershipStatus = typeof MEMBERSHIP_STATUSES[number];
export type RequestStatus = typeof REQUEST_STATUSES[number];
export type IdentityBinding = Readonly<{issuer:string;subject:string}>;
export type AdministrationMembership = {organization_id:string;name:string;role:MembershipRole;status:MembershipStatus;product:'favn360'};
export type RegisteredProducts = {accounts:Array<{system:string;registered:boolean}>;requests:Array<{id:string;name:string;status:RequestStatus}>};
const MAX_ITEMS = 1000;
const uuid = (value:unknown):value is string => typeof value==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const record = (value:unknown):value is Record<string,unknown> => typeof value==='object' && value!==null && !Array.isArray(value);
const text = (value:unknown,max:number):value is string => typeof value==='string' && value.trim().length>0 && value.length<=max;
const oneOf = <T extends string>(value:unknown,allowed:readonly T[]):value is T => typeof value==='string' && allowed.some(item=>item===value);
const bounded = (value:unknown):value is unknown[] => Array.isArray(value) && value.length<=MAX_ITEMS;
function envelope(body:unknown,expected:IdentityBinding):body is Record<string,unknown>{
 return record(body) && uuid(expected.subject) && text(expected.issuer,2048) &&
   body.version===DISPLAY_CONTRACT_VERSION && body.issuer===expected.issuer && body.subject===expected.subject;
}
/** null is unavailable or invalid; [] is a confirmed empty result. */
export function parseMembershipDisplay(body:unknown,expected:IdentityBinding):AdministrationMembership[]|null {
 if(!envelope(body,expected)||!bounded(body.memberships))return null;
 const result:AdministrationMembership[]=[];
 const seen=new Set<string>();
 for(const m of body.memberships){
  if(!record(m)||!uuid(m.organization_id)||!text(m.name,500)||!oneOf(m.role,MEMBERSHIP_ROLES)||!oneOf(m.status,MEMBERSHIP_STATUSES)||m.product!=='favn360')return null;
  const key=m.organization_id.toLowerCase();
  if(seen.has(key))return null;
  seen.add(key);
  result.push({organization_id:m.organization_id,name:m.name,role:m.role,status:m.status,product:m.product});
 }
 return result;
}
export function parseProductDisplay(body:unknown,expected:IdentityBinding):RegisteredProducts|null {
 if(!envelope(body,expected)||!record(body.products)||!bounded(body.products.accounts)||!bounded(body.products.requests))return null;
 const result:RegisteredProducts={accounts:[],requests:[]};
 const seen=new Set<string>();
 for(const a of body.products.accounts){
  if(!record(a)||!text(a.system,100)||typeof a.registered!=='boolean')return null;
  // Multiple external identities for the same product are valid in the existing projection.
  result.accounts.push({system:a.system,registered:a.registered});
 }
 for(const q of body.products.requests){
  if(!record(q)||!uuid(q.id)||!text(q.name,500)||!oneOf(q.status,REQUEST_STATUSES))return null;
  const key=q.id.toLowerCase();
  if(seen.has(key))return null;
  seen.add(key);
  result.requests.push({id:q.id,name:q.name,status:q.status});
 }
 return result;
}
