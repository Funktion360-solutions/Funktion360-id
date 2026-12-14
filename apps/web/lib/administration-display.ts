/** Server-side transport for the existing Administration v1 display endpoints. */
import 'server-only';
import {createAdministrationTransport} from './administration-transport';
function transport(){return createAdministrationTransport({baseUrl:process.env.ADMINISTRATION_BASE_URL});}
export function administrationMemberships(token:string|undefined,subject:string){return transport().memberships(token,subject);}
export function administrationProducts(token:string|undefined,subject:string){return transport().products(token,subject);}
