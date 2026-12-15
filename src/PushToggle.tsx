import {useEffect,useState} from 'react';import {supabase,btn,Err} from './lib';
const key=import.meta.env.VITE_VAPID_PUBLIC_KEY as string|undefined;
const b64=(s:string)=>{const r=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
const ok=()=>!!key&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
export default function PushToggle(){const[on,setOn]=useState(false);const[m,setM]=useState('');const[b,setB]=useState(false);
 useEffect(()=>{if(ok())navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>setOn(!!s&&Notification.permission==='granted')).catch(()=>{})},[]);
 if(!ok())return<p className="mb-2 text-xs text-slate-500">Push alerts are not available on this device. On iPhone, install the app to your Home Screen first.</p>;
 const toggle=async()=>{setB(true);setM('');try{const reg=await navigator.serviceWorker.ready;
  if(on){const s=await reg.pushManager.getSubscription();if(s){await supabase.from('push_subscriptions').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}setOn(false)}
  else{if(await Notification.requestPermission()!=='granted')throw new Error('Notifications were blocked. Allow them in your browser settings.');
   const s=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key!)});const j:any=s.toJSON();
   const{error}=await supabase.rpc('save_push',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});if(error)throw error;setOn(true)}}catch(x:any){setM(x.message||'Could not change push settings.')}setB(false)};
 return<div className="mb-3"><button disabled={b} className={btn} onClick={toggle}>{on?'Turn off push alerts':'Turn on push alerts'}</button><Err m={m}/></div>}
