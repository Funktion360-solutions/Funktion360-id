'use server';
import {redirect} from 'next/navigation';
import {createClient} from '@supabase/supabase-js';
import {recoveryToken,newPassword} from '../../lib/recovery';
import {recoverAccount,recoveryChoice} from '../../lib/recovery-flow';

export async function resetPassword(form:FormData){
 const token=recoveryToken(form.get('token_hash'));
 const password=newPassword(form.get('password'),form.get('confirmation'));
 const choice=recoveryChoice(form.get('authenticator'));
 const rawCode=form.get('mfaCode');
 const code=typeof rawCode==='string'?rawCode.trim():'';
 if(!token || !password || !choice || (rawCode!==null && typeof rawCode!=='string') || (code && !/^[0-9]{6}$/.test(code)))redirect('/forgot-password?notice=retry');
 const url=process.env.SUPABASE_URL;
 const key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url || !key)redirect('/forgot-password?notice=retry');
 // Fresh in-memory client per request, no browser cookies, no service key.
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const result=await recoverAccount({
   verify:async token=>{const {data,error}=await db.auth.verifyOtp({token_hash:token,type:'recovery'});return error || !data.session?undefined:data.user?.id;},
   user:async()=>{const {data,error}=await db.auth.getUser();return error?undefined:data.user || undefined;},
   challenge:async(factorId,code)=>{const {error}=await db.auth.mfa.challengeAndVerify({factorId,code});return !error;},
   assurance:async()=>{const {data,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel();return error?undefined:data?.currentLevel || undefined;},
   update:async password=>{const {error}=await db.auth.updateUser({password});return !error;},
   signOut:async scope=>{const {error}=await db.auth.signOut({scope});return !error;},
 },{token,password,choice,code});
 if(result==='password_reset' || result==='password_reset_sessions_unconfirmed')redirect('/login?notice='+result);
 redirect('/forgot-password?notice='+result);
}
