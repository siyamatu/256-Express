import {createClient} from '@supabase/supabase-js';import {useCallback,useEffect,useState} from 'react';
export const supabase=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY);
export const STATUSES:[string,string][]=[['submitted','Collection Request Submitted'],['awaiting_approval','Awaiting Administrative Approval'],['approved','Approved'],['agent_assigned','Agent Assigned'],['collection_scheduled','Collection Scheduled'],['collected','Item Collected'],['payment_confirmed','Payment Confirmed'],['processing','Processing for Dispatch'],['dispatched','Dispatched from Algeria'],['in_transit','In Transit'],['arrived','Arrived in Nigeria or Niger'],['awaiting_local_delivery','Awaiting Local Delivery'],['out_for_delivery','Out for Delivery'],['delivered','Successfully Delivered'],['rejected','Rejected']];
export const label=(s:string)=>STATUSES.find(x=>x[0]===s)?.[1]??s;
export const inp='w-full rounded-lg border border-slate-300 p-2.5 text-sm';
export const btn='rounded-full bg-brand-orange px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
export const card='rounded-xl bg-white p-4 shadow mb-3';
export const Err=({m}:{m:string})=>m?<p role="alert" className="text-sm text-red-600">{m}</p>:null;
export const nice=(m:string)=>/fetch|network/i.test(m)?'Network problem. Check your connection and try again.':/rate limit|too many/i.test(m)?'Too many attempts. Please wait a few minutes.':/Invalid login/i.test(m)?'Wrong email or password.':/expired|invalid.*(token|otp)|Token has expired/i.test(m)?'The code is wrong or has expired. Request a new one.':/row-level|not authorised|permission/i.test(m)?'You do not have permission for this action.':m;
export function useQ<T=any>(f:()=>PromiseLike<any>,deps:any[]=[]){const[d,setD]=useState<T|null>(null);const[e,setE]=useState('');
 const load=useCallback(()=>{Promise.resolve(f()).then((r:any)=>{if(r.error)setE(nice(r.error.message));else{setE('');setD(r.data)}}).catch(()=>setE('Network problem. Check your connection.'))},deps);
 useEffect(()=>{load()},[load]);return{d,e,reload:load}}
export function useAuth(){const[s,setS]=useState<any>(undefined);const[p,setP]=useState<any>(null);const[adm,setAdm]=useState<boolean|null>(null);
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setS(data.session));const{data}=supabase.auth.onAuthStateChange((_e,x)=>setS(x));return()=>data.subscription.unsubscribe()},[]);
 useEffect(()=>{if(s===undefined)return;if(!s){setP(null);setAdm(false);return}setAdm(null);
  supabase.from('profiles').select('*').eq('id',s.user.id).single().then(r=>setP(r.data));supabase.rpc('is_admin').then(r=>setAdm(!!r.data))},[s]);
 return{session:s,profile:p,isAdmin:adm,loading:s===undefined||(!!s&&adm===null)}}
export const chLink=(ch:string,v:string)=>{const h=encodeURIComponent((v||'').trim().replace(/^@/,''));if(!h)return '';return ch==='whatsapp'?`https://wa.me/${(v||'').replace(/\D/g,'')}`:ch==='telegram'?`https://t.me/${h}`:ch==='instagram'?`https://instagram.com/${h}`:ch==='facebook'?(/^https:\/\/(www\.)?facebook\.com\//i.test(v)?v:`https://facebook.com/${h}`):ch==='email'?`mailto:${v.trim()}`:''};
export const downloadCsv=(name:string,rows:any[][])=>{const t=rows.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name;a.click()};
