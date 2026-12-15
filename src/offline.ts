import {supabase,nice} from './lib';
export type Job={type:'request'|'message'|'address';uid:string;id:string;row:any;desc?:string;files?:File[];createdAt:number};
type R={status:'ok'|'net'|'error';msg?:string;data?:any};
const isNet=(e:any)=>!navigator.onLine||/fetch|network|load failed|timeout/i.test(e?.message||String(e||''));
const fail=(e:any):R=>isNet(e)?{status:'net'}:{status:'error',msg:nice(e?.message||'Something went wrong.')};
// Every job uses a client-made id, so retrying after a lost response never creates a duplicate.
export async function runJob(j:Job):Promise<R>{try{
 if(j.type==='request'){
  let r:any=await supabase.from('collection_requests').insert({...j.row,id:j.id,client_id:j.uid}).select('reference,tracking_number').single();
  if(r.error?.code==='23505')r=await supabase.from('collection_requests').select('reference,tracking_number').eq('id',j.id).single();
  if(r.error)return fail(r.error);
  const paths:string[]=[];let failed=0;
  for(const [i,f] of (j.files||[]).entries()){const p=`${j.uid}/${j.id}-${i}-${f.name.replace(/[^\w.]/g,'_')}`;const u=await supabase.storage.from('item-photos').upload(p,f,{upsert:true});if(u.error){if(isNet(u.error))return{status:'net'};failed++}else paths.push(p)}
  const it=await supabase.from('items').insert({id:j.id,request_id:j.id,description:j.desc,photo_paths:paths});if(it.error&&it.error.code!=='23505')return fail(it.error);
  return{status:'ok',data:{...r.data,failed}}}
 const t=j.type==='message'?'messages':'address_change_requests';
 const row=j.type==='message'?{...j.row,id:j.id,sender_id:j.uid}:{...j.row,id:j.id,client_id:j.uid};
 const x=await supabase.from(t).insert(row);if(x.error&&x.error.code!=='23505')return fail(x.error);return{status:'ok'}
}catch(e){return fail(e)}}
const open=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('256q',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async<T>(m:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest<T>)=>{const d=await open();return new Promise<T>((res,rej)=>{const q=f(d.transaction('q',m).objectStore('q'));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})};
export const enqueue=(j:Job)=>tx('readwrite',s=>s.put(j));
export const pending=(uid:string)=>tx<Job[]>('readonly',s=>s.getAll() as IDBRequest<Job[]>).then(a=>a.filter(j=>j.uid===uid).sort((x,y)=>x.createdAt-y.createdAt)).catch(()=>[] as Job[]);
let running=false;
export async function flush(uid:string){let sent=0,failed=0;if(running)return{sent,failed};running=true;
 try{for(const j of await pending(uid)){const r=await runJob(j);if(r.status==='net')break;await tx('readwrite',s=>s.delete(j.id));r.status==='ok'?sent++:failed++}}finally{running=false}return{sent,failed}}
