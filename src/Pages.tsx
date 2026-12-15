import {useState} from 'react';import {Link,useParams} from 'react-router-dom';import Logo from './Logo';import Scene from './Scene';import {supabase,STATUSES,label,inp,btn,Err,nice,useQ,chLink} from './lib';
const B=({to,children}:{to:string;children:any})=><Link to={to} className={btn+' inline-block'}>{children}</Link>;
export function Home(){return(<main className="mx-auto max-w-3xl p-6 text-center"><Logo w={300}/>
<p className="mt-4 text-slate-700">We collect your items in Algiers and coordinate delivery to your family in Nigeria or Niger. You pay cash to our verified agent, who issues a digital invoice. Alcohol, drugs, arms and other prohibited goods are never accepted.</p>
<div className="mt-6 flex flex-wrap justify-center gap-3"><B to="/register">Register</B><B to="/login">Login</B><B to="/track">Track My Delivery</B></div>
<div className="mt-8 overflow-hidden rounded-2xl"><Scene/></div>
<section className="mt-8 text-left"><h2 className="text-xl font-bold">How it works</h2><ol className="list-decimal pl-6 text-slate-700"><li>Create an account and request a collection.</li><li>We review it and assign a verified agent.</li><li>The agent collects your items. You pay cash and receive an invoice.</li><li>Follow each step until your recipient receives the items.</li></ol></section>
<section className="mt-6 text-left"><h2 className="text-xl font-bold">Questions</h2>
<p className="mt-2"><b>Is tracking live GPS?</b> No. You see clear milestones that we update.</p><p className="mt-2"><b>How do I pay?</b> Cash only, to our authorised agent, before the service goes ahead.</p><p className="mt-2"><b>Need help?</b> Register or login, then use Messages and Support.</p></section>
<Contact/><p className="mt-8 text-sm"><Link to="/agent-login" className="text-slate-400">Agent</Link> · <Link to="/admin-login" className="text-slate-400">Admin</Link></p></main>)}
export function Track({embedded}:{embedded?:boolean}){const[n,setN]=useState('');const[ev,setEv]=useState<any[]|null>(null);const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 const go=async()=>{setErr('');setEv(null);if(!/^256-[A-Z0-9]{8}$/i.test(n.trim()))return setErr('Enter a valid tracking number like 256-AB12CD34.');setBusy(true);
  const{data,error}=await supabase.rpc('track_delivery',{p_tracking:n.trim().toUpperCase()}).then(r=>r,()=>({data:null,error:{message:'network'}} as any));setBusy(false);
  if(error)return setErr(nice(error.message));if(!data?.length)return setErr('Tracking number not found.');setEv(data)};
 const done=new Set(ev?.map(e=>e.status));
 return(<main className={embedded?'':'mx-auto max-w-xl p-6'}>{!embedded&&<Link to="/">← Home</Link>}<h1 className="mt-2 text-2xl font-bold">Track My Delivery</h1>
 <input value={n} onChange={e=>setN(e.target.value)} placeholder="256-XXXXXXXX" className={inp+' mt-3'}/><button disabled={busy} onClick={go} className={btn+' mt-3'}>{busy?'Checking…':'Track'}</button><Err m={err}/>
 {ev&&<ol className="mt-4 border-l-4 border-brand-blue pl-4">{STATUSES.filter(s=>s[0]!=='rejected'||done.has('rejected')).map(([k,l])=>{const e=ev.find(x=>x.status===k);return<li key={k} className={'mb-2 '+(done.has(k)?'font-semibold':'text-slate-400')}>{done.has(k)?'✅':'○'} {l}{e&&<span className="block text-xs font-normal text-slate-500">{new Date(e.created_at).toLocaleString()}</span>}</li>})}</ol>}
 <p className="mt-4 text-xs text-slate-500">Milestone tracking. This is not live GPS.</p></main>)}
export function Verify(){const{t}=useParams();const[r,setR]=useState<any>(undefined);const[err,setErr]=useState('');
 if(r===undefined&&!err)supabase.rpc('verify_invoice',{p_token:t}).then(x=>x.error?setErr(nice(x.error.message)):setR(x.data?.[0]??null),()=>setErr('Network problem.'));
 return(<main className="mx-auto max-w-md p-6 text-center"><Logo w={200}/><h1 className="mt-4 text-xl font-bold">Invoice verification</h1><Err m={err}/>
 {r===null&&<p className="mt-3 text-red-600">Invalid invoice. Do not trust this document.</p>}
 {r&&<div className="mt-3 rounded bg-green-50 p-4"><p className="font-bold text-green-700">✔ Genuine 256 EXPRESS invoice</p><p>INV-{String(r.serial).padStart(6,'0')}</p><p>{Number(r.amount).toFixed(2)} DZD · {r.status}</p><p className="text-sm">{new Date(r.received_at).toLocaleString()}</p></div>}</main>)}
function Contact(){const{d}=useQ<any[]>(()=>supabase.from('app_settings').select('value').eq('key','channels'));const c=d?.[0]?.value||{};const on=Object.keys(c).filter(k=>c[k]?.enabled&&c[k]?.handle);
 return on.length?<section className="mt-6 text-left"><h2 className="text-xl font-bold">Contact us</h2><div className="mt-2 flex flex-wrap gap-2">{on.map(k=>{const u=chLink(k,c[k].handle);return u?<a key={k} href={u} target="_blank" rel="noreferrer" className="rounded-full border px-4 py-2 text-sm capitalize">{k}</a>:null})}</div></section>:null}
