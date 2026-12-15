import webpush from 'npm:web-push@3.6.7';import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
const L:Record<string,string>={submitted:'Collection request submitted',awaiting_approval:'Awaiting approval',approved:'Approved',rejected:'Rejected',agent_assigned:'Agent assigned',collection_scheduled:'Collection scheduled',collected:'Item collected',payment_confirmed:'Payment confirmed',processing:'Processing for dispatch',dispatched:'Dispatched from Algeria',in_transit:'In transit',arrived:'Arrived in Nigeria or Niger',awaiting_local_delivery:'Awaiting local delivery',out_for_delivery:'Out for delivery',delivered:'Successfully delivered',quoted:'Your address change has a quote. Please review it.',rejected_addr:'Address change update'};
Deno.serve(async req=>{
 if(req.headers.get('x-webhook-secret')!==Deno.env.get('WEBHOOK_SECRET'))return new Response('forbidden',{status:403});
 const{record}=await req.json();if(!record?.user_id)return new Response('ok');
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const{data:subs}=await db.from('push_subscriptions').select('*').eq('user_id',record.user_id);
 webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!,Deno.env.get('VAPID_PUBLIC_KEY')!,Deno.env.get('VAPID_PRIVATE_KEY')!);
 const payload=JSON.stringify({title:record.title,body:L[record.body]??record.body,url:'/app'});
 await Promise.all((subs||[]).map(async(s:any)=>{try{await webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}},payload)}catch(e:any){if([404,410].includes(e.statusCode))await db.from('push_subscriptions').delete().eq('id',s.id)}}));
 return new Response('ok')});
