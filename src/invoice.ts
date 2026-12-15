import {jsPDF} from 'jspdf';import QR from 'qrcode';
const logoData=async()=>{const b=await (await fetch('/logo.jpg')).blob();return new Promise<string>(r=>{const f=new FileReader();f.onload=()=>r(f.result as string);f.readAsDataURL(b)})};
export async function invoicePdf(inv:any){
 const p=inv.payments,r=p.collection_requests,c=r.profiles||{};
 const qr=await QR.toDataURL(`${location.origin}/verify/${inv.verify_token}`,{margin:1,width:220});
 const d=new jsPDF();try{d.addImage(await logoData(),'JPEG',14,8,52,36.4)}catch{d.setFont('helvetica','bold');d.setFontSize(24);d.setTextColor(249,115,22);d.text('256 EXPRESS',14,22)}
 d.setFont('helvetica','normal');
 d.setFontSize(16);d.setTextColor(0);d.text('INVOICE / RECEIPT',120,20);d.addImage(qr,160,24,36,36);
 const t=new Date(p.received_at);const desc=(r.items||[]).map((i:any)=>i.description).join('; ')||'-';
 const rows:[string,string][]=[['Invoice serial','INV-'+String(inv.serial).padStart(6,'0')],['Transaction ref',p.reference],['Client',c.full_name||''],['Email',c.email||''],['Collection address',r.collection_address],['Destination',`${r.recipient_address}, ${r.destination_country}`],['Items',desc],
 ['Service charge',Number(p.service_charge).toFixed(2)+' DZD'],['Additional charges',Number(p.additional_charge).toFixed(2)+' DZD'],['TOTAL RECEIVED',Number(p.amount).toFixed(2)+' DZD'],['Payment method','CASH'],['Payment status','PAID'],
 ['Date',t.toLocaleDateString()],['Time',t.toLocaleTimeString()],['Received by',p.received_by_name]];
 let y=70;d.setFontSize(10);rows.forEach(([k,v])=>{d.setFont('helvetica','bold');d.text(k+':',14,y);d.setFont('helvetica','normal');const l=d.splitTextToSize(v,120);d.text(l,70,y);y+=6*l.length+2});
 d.setFontSize(8);d.setTextColor(120);d.text('Scan the QR code to verify this invoice. It shows no personal information.',14,y+8);
 d.save(`256EXPRESS-INV-${inv.serial}.pdf`)}
