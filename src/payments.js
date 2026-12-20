/* ---------- Regular payments and renewals ---------- */
function paymentsView(){const P=S.pay,t=today();let h=`<div class="m" style="margin:0 4px 12px">${new Date().getFullYear()} · bills, renewals, income and trips</div><div class="cols">`;
 // documents
 h+=`<div class="c">${head('docs','id','Documents',P.docs.length?P.docs.length+'':'')}`+(!tog('docs')&&P.docs.length?`<div class="m" style="margin-top:4px">${P.docs.filter(x=>x.validUntil).sort((a,b)=>a.validUntil<b.validUntil?-1:1).slice(0,2).map(x=>esc(x.name)+': '+monthsLeft(x.validUntil)).join(' · ')}</div>`:'');
 if(tog('docs'))h+=`<div class="sub">${P.docs.map(x=>`<div class="cnt"><span>${esc(x.name)}<br><span class="f">valid until ${x.validUntil?fmtDY(x.validUntil):'–'}</span></span><span><span class="pill ${x.validUntil&&diffDays(x.validUntil,t)<=30?'due':''}">${x.validUntil?monthsLeft(x.validUntil):''}</span> <button class="link" data-a="editDoc" data-id="${x.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="editDoc">${ic('plus')} Add document</button><div class="f">Name and dates only. No ID numbers. Reminders start 1 month before, then weekly.</div></div>`;
 h+='</div>';
 // mobile
 const nextMob=P.mobiles.filter(x=>x.nextDue).sort((a,b)=>a.nextDue<b.nextDue?-1:1)[0];
 h+=`<div class="c">${head('mob','device-mobile','Mobile recharge','')}`+(!tog('mob')&&nextMob?`<div class="m" style="margin-top:4px">${P.mobiles.length} line${P.mobiles.length>1?'s':''} · next due ${fmtD(nextMob.nextDue)}</div>`:'');
 if(tog('mob'))h+=`<div class="sub">${P.mobiles.map(x=>`<div class="cnt"><span>${esc(x.label)} · ${inr(x.amount)}<br><span class="f">paid ${x.paidOn?fmtD(x.paidOn):'–'} · next ${x.nextDue?fmtD(x.nextDue):'–'}</span></span><span><button class="btn sm" data-a="renewed" data-s="mobiles" data-id="${x.id}">Paid</button> <button class="link" data-a="editLine" data-s="mobiles" data-id="${x.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="editLine" data-s="mobiles">${ic('plus')} Add line</button><div class="f">Use a label like "Phone 1 – Jio". No phone numbers.</div></div>`;
 h+='</div>';
 // wifi
 const nextW=P.wifi.filter(x=>x.renewal).sort((a,b)=>a.renewal<b.renewal?-1:1)[0];
 h+=`<div class="c">${head('wifi','wifi','Wi-Fi','')}`+(!tog('wifi')&&nextW?`<div class="m" style="margin-top:4px;${diffDays(nextW.renewal,t)<=7?'color:var(--pinkText)':''}">Renewal ${relDue(nextW.renewal)} · ${inr(nextW.amount)}</div>`:'');
 if(tog('wifi'))h+=`<div class="sub">${P.wifi.map(x=>`<div class="cnt"><span>${esc(x.label)} · ${inr(x.amount)}<br><span class="f">paid ${x.paidOn?fmtD(x.paidOn):'–'} · renews ${x.renewal?fmtD(x.renewal):'–'}</span></span><span><button class="btn sm" data-a="renewed" data-s="wifi" data-id="${x.id}">Paid</button> <button class="link" data-a="editLine" data-s="wifi" data-id="${x.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="editLine" data-s="wifi">${ic('plus')} Add Wi-Fi plan</button></div>`;
 h+='</div>';
 // insurance link
 const ins=S.finance.insurance;
 h+=`<div class="c"><button class="r" style="width:100%;background:none;border:0;padding:0;cursor:pointer;color:inherit" data-a="goMoneyOpen" data-k="insurance"><span class="h" style="margin:0">${ic('shield-heart')}Insurance</span><span class="m">${ic('chevron-right')}</span></button><div class="m" style="margin-top:4px">${ins.length?'Linked from Finance · '+ins.map(p=>esc(p.name)+' '+(p.due?monthsLeft(p.due):'')).join(', '):'Add policies in Finance'}</div></div>`;
 // rent
 h+=monthGrid('rent','home-dollar','Rent',[['amt','Rent amount']]);
 // hostel
 h+=monthGrid('hostel','home','Hostel',[['hostel','Hostel fee'],['mess','Mess fee']]);
 // income
 const ym=t.slice(0,7);const inM=P.income.filter(x=>(x.date||'').startsWith(ym)).reduce((a,x)=>a+num(x.amt),0);
 h+=`<div class="c">${head('inc','arrow-down-circle','Money in',inr(inM)+' this month')}`;
 if(tog('inc'))h+=`<div class="sub">${P.income.slice().sort((a,b)=>a.date<b.date?1:-1).slice(0,12).map(x=>{const b=S.finance.banks.find(y=>y.id===x.bank);return`<div class="cnt" style="font-size:.92rem"><span>${esc(x.source)}<br><span class="f">${fmtD(x.date)}${b?' · into '+esc(b.name):''}</span></span><span>${inr(x.amt)} <button class="link" data-a="delIncome" data-id="${x.id}" aria-label="Delete">${ic('x')}</button></span></div>`}).join('')}<button class="link" data-a="addIncome">${ic('plus')} Add money in</button></div>`;
 h+='</div>';
 // fees
 h+=`<div class="c">${head('fees','receipt','Fees paid',inr(P.fees.filter(x=>(x.date||'').startsWith(t.slice(0,4))).reduce((a,x)=>a+num(x.amt),0))+' this year')}`;
 if(tog('fees'))h+=`<div class="sub">${P.fees.slice().reverse().map(x=>`<div class="cnt" style="font-size:.92rem"><span>${esc(x.purpose)}<br><span class="f">${fmtD(x.date)}</span></span><span>${inr(x.amt)} <button class="link" data-a="delFee" data-id="${x.id}" aria-label="Delete">${ic('x')}</button></span></div>`).join('')}<button class="link" data-a="addFee">${ic('plus')} Add fee</button></div>`;
 h+='</div>';
 // events
 h+=`<div class="c">${head('ev','plane','Events and trips','')}`;
 if(tog('ev')){h+='<div class="sub">'+P.events.map(e=>{const tot=(e.lines||[]).reduce((a,l)=>a+num(l.amt),0);const pend=num(e.reimb)>0&&!e.reimbGot;
  return`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="r"><b style="font-weight:600">${esc(e.name)}</b><span>${inr(tot)} <button class="link" data-a="editEvent" data-id="${e.id}" aria-label="Edit">${ic('pencil')}</button></span></div>
  ${(e.lines||[]).map(l=>`<div class="cnt f" style="padding:2px 0"><span>${esc(l.type)}${l.note?' · '+esc(l.note):''}</span><span>${inr(l.amt)} <button class="link" data-a="delLine" data-e="${e.id}" data-id="${l.id}" aria-label="Delete">${ic('x')}</button></span></div>`).join('')}
  <div class="row" style="margin-top:4px"><button class="link" data-a="addCost" data-id="${e.id}">${ic('plus')} Add cost</button><span style="flex:1"></span>${num(e.reimb)>0?`<span class="pill ${pend?'due':'good'}">${pend?inr(e.reimb)+' pending':ic('check')+' '+inr(e.reimb)+' received'}</span>${pend?`<button class="btn sm" data-a="reimbGot" data-id="${e.id}">Received</button>`:''}`:'<span class="f">no reimbursement</span>'}</div></div>`}).join('')+`<button class="link" data-a="editEvent">${ic('plus')} Add event</button></div>`}
 h+='</div></div>';return h}
ACT.goMoneyOpen=d=>{UI.moneyTab='finance';UI.open[d.k]=true;rerender()};
function monthGrid(key,icon,label,fields){const Y=UI.hostelYear,data=S.pay[key],t=today();let due=0;for(const v of Object.values(data))if(!v.paid)due+=fields.reduce((a,[k])=>a+num(v[k]),0);
 let h=`<div class="c">${head(key,icon,label,due?`<span class="pill due">Due ${inr(due)}</span>`:'')}`;
 if(tog(key)){h+=`<div class="r" style="margin:8px 0"><button class="link" data-a="yr" data-n="-1" aria-label="Previous year">${ic('chevron-left')} ${Y-1}</button><b style="font-weight:600">${Y}</b><button class="link" data-a="yr" data-n="1" aria-label="Next year">${Y+1} ${ic('chevron-right')}</button></div><div class="g2">`;
  for(let m=0;m<12;m++){const ym=Y+'-'+pad(m+1);const v=data[ym];const amt=v?fields.reduce((a,[k])=>a+num(v[k]),0):0;const cls=!v?'tn':v.paid?'tp':'td';const sel=UI.selMonth===key+ym?'sel':'';
   const nd=new Date();nd.setMonth(nd.getMonth()+1);const nextYm=nd.getFullYear()+'-'+pad(nd.getMonth()+1);
   if(!v&&ym>nextYm){h+=`<button class="t tn" style="opacity:.55" data-a="selMonth" data-k="${key}" data-ym="${ym}">${MON[m]}<br><span style="font-size:.8rem">—</span></button>`;continue}
   h+=`<button class="t ${cls} ${sel}" data-a="selMonth" data-k="${key}" data-ym="${ym}">${MON[m]}<br>${!v?'No bill yet':v.paid?ic('check')+' Paid '+inr(amt):'Due '+inr(amt)}</button>`}
  h+='</div>';
  if(UI.selMonth&&UI.selMonth.startsWith(key)){const ym=UI.selMonth.slice(key.length);const v=data[ym];const [yy,mm]=ym.split('-');
   h+=`<div class="c" style="background:var(--bg);margin:10px 0 0"><div class="r"><b style="font-weight:600">${MON[+mm-1]} ${yy}</b><button class="link" data-a="selMonth" data-k="" data-ym="" aria-label="Close">${ic('x')}</button></div>`;
   if(v){h+=fields.map(([k,l])=>`<div class="kv"><span>${l}</span><span>${inr(v[k])}</span></div>`).join('')+`<div class="kv" style="border-top:1px solid var(--line);font-weight:600"><span>Total</span><span>${inr(fields.reduce((a,[k])=>a+num(v[k]),0))}</span></div>${v.paid?`<div class="m">Paid ${v.paidOn?fmtD(v.paidOn):''}</div>`:''}<div class="row" style="margin-top:8px">${v.paid?`<button class="btn" data-a="monthUnpay" data-k="${key}" data-ym="${ym}">Mark unpaid</button>`:`<button class="btn pri" data-a="monthPay" data-k="${key}" data-ym="${ym}">${ic('check')} Mark paid</button>`}<button class="btn" data-a="monthEdit" data-k="${key}" data-ym="${ym}">Edit</button></div>`}
   else h+=`<div class="m" style="margin:6px 0">No bill entered for this month.</div><button class="btn pri" data-a="monthEdit" data-k="${key}" data-ym="${ym}">${ic('plus')} Enter bill</button>`;
   h+='</div>'}}
 return h+'</div>'}
const GRIDF={rent:[['amt','Rent amount']],hostel:[['hostel','Hostel fee'],['mess','Mess fee']]};
ACT.yr=d=>{UI.hostelYear+=num(d.n);UI.selMonth=null;rerender()};
ACT.selMonth=d=>{UI.selMonth=d.k?(UI.selMonth===d.k+d.ym?null:d.k+d.ym):null;rerender()};
ACT.monthEdit=d=>{const v=S.pay[d.k][d.ym]||{};const[yy,mm]=d.ym.split('-');openForm({title:(d.k==='hostel'?'Hostel bill: ':'Rent: ')+MON[+mm-1]+' '+yy,fields:GRIDF[d.k].map(([k,l])=>({k,label:l+' (₹)',type:'number',min:0,req:k!=='mess',value:v[k]})),
 del:S.pay[d.k][d.ym]?()=>commit(()=>{delete S.pay[d.k][d.ym]},'Bill removed'):null,save:o=>commit(()=>{S.pay[d.k][d.ym]=Object.assign(S.pay[d.k][d.ym]||{paid:false},o);UI.selMonth=d.k+d.ym},'Bill saved')})};
ACT.monthPay=d=>{const v=S.pay[d.k][d.ym];openForm({title:'Mark paid',fields:[{k:'paidOn',label:'Paid on',type:'date',req:1,value:today()},{k:'via',label:'Paid via',type:'select',options:[['none','Don\'t deduct anywhere']].concat([['cash','Cash']]).concat(S.finance.banks.map(b=>['bank:'+b.id,'UPI · '+b.name]))}],
 save:o=>commit(()=>{v.paid=true;v.paidOn=o.paidOn;v.via=o.via;const amt=GRIDF[d.k].reduce((a,[k])=>a+num(v[k]),0);if(o.via==='cash')S.finance.cash=num(S.finance.cash)-amt;else if(o.via.startsWith('bank:')){const b=S.finance.banks.find(x=>x.id===o.via.slice(5));if(b)b.balance=num(b.balance)-amt}},'Marked paid')})};
ACT.monthUnpay=d=>commit(()=>{const v=S.pay[d.k][d.ym];const amt=GRIDF[d.k].reduce((a,[k])=>a+num(v[k]),0);if(v.via==='cash')S.finance.cash=num(S.finance.cash)+amt;else if(v.via&&v.via.startsWith('bank:')){const b=S.finance.banks.find(x=>x.id===v.via.slice(5));if(b)b.balance=num(b.balance)+amt}v.paid=false;v.paidOn='';v.via=''},'Marked unpaid');
ACT.editDoc=d=>{const x=d.id?S.pay.docs.find(y=>y.id===d.id):null;UI.open.docs=true;openForm({title:x?'Edit document':'Add document',note:'No ID numbers. Just the name and dates.',fields:[{k:'name',label:'Document',req:1,value:x&&x.name,list:['Passport','Driving licence','Voter ID','PAN card','Aadhaar']},{k:'validUntil',label:'Valid until',type:'date',req:1,value:x&&x.validUntil},{k:'renewBy',label:'Plan to renew by',type:'date',value:x&&x.renewBy}],
 del:x?()=>commit(()=>{S.pay.docs=S.pay.docs.filter(y=>y.id!==x.id)},'Removed'):null,save:o=>commit(()=>{if(x)Object.assign(x,o);else S.pay.docs.push({id:uid(),...o})},'Document saved')})};
ACT.editLine=d=>{const list=S.pay[d.s];const x=d.id?list.find(y=>y.id===d.id):null;const mob=d.s==='mobiles';UI.open[mob?'mob':'wifi']=true;
 openForm({title:(x?'Edit ':'Add ')+(mob?'mobile line':'Wi-Fi plan'),fields:[{k:'label',label:'Label',req:1,value:x?x.label:(mob?'Phone 1 – ':'Hostel Wi-Fi'),ph:mob?'Phone 1 – Jio':'Wi-Fi'},{k:'amount',label:'Plan amount (₹)',type:'number',min:0,req:1,value:x&&x.amount},{k:'days',label:'Plan validity (days)',type:'number',min:1,max:400,value:x?x.days:(mob?28:30)},{k:'paidOn',label:'Last paid on',type:'date',value:x&&x.paidOn},{k:'due',label:mob?'Next due date':'Renewal date',type:'date',value:x&&(x.nextDue||x.renewal)}],
 del:x?()=>commit(()=>{S.pay[d.s]=list.filter(y=>y.id!==x.id)},'Removed'):null,
 save:o=>{let due=o.due||(o.paidOn&&o.days?addDays(o.paidOn,num(o.days)):'');const rec={label:o.label,amount:o.amount,days:o.days,paidOn:o.paidOn};if(mob)rec.nextDue=due;else rec.renewal=due;commit(()=>{if(x)Object.assign(x,rec);else list.push({id:uid(),...rec})},'Saved')}})};
ACT.renewed=d=>{const x=S.pay[d.s].find(y=>y.id===d.id);openForm({title:'Paid: '+x.label,fields:[{k:'paidOn',label:'Paid on',type:'date',req:1,value:today()},{k:'amount',label:'Amount (₹)',type:'number',min:0,req:1,value:x.amount},{k:'days',label:'Validity (days)',type:'number',min:1,max:400,value:x.days||28}],
 save:o=>commit(()=>{x.paidOn=o.paidOn;x.amount=o.amount;x.days=o.days;const nd=addDays(o.paidOn,num(o.days));if(d.s==='mobiles')x.nextDue=nd;else x.renewal=nd},'Next due '+fmtD(addDays(o.paidOn,num(o.days))))})};
function incomeForm(){openForm({title:'Money in',fields:[{k:'source',label:'From',req:1,list:['Fellowship','Reimbursement','Refund','Other']},{k:'amt',label:'Amount (₹)',type:'number',req:1,min:0},{k:'date',label:'Date',type:'date',req:1,value:today()},{k:'bank',label:'Into',type:'select',options:[['','Don\'t add anywhere'],['cash','Cash']].concat(S.finance.banks.map(b=>[b.id,b.name]))}],
 save:o=>commit(()=>{S.pay.income.push({id:uid(),...o});if(o.bank==='cash')S.finance.cash=num(S.finance.cash)+o.amt;else{const b=S.finance.banks.find(x=>x.id===o.bank);if(b)b.balance=num(b.balance)+o.amt}},'Added '+inr(o.amt))})}
ACT.addIncome=()=>{UI.open.inc=true;incomeForm()};
ACT.delIncome=d=>{const x=S.pay.income.find(y=>y.id===d.id);commit(()=>{S.pay.income=S.pay.income.filter(y=>y.id!==d.id);if(x.bank==='cash')S.finance.cash=num(S.finance.cash)-x.amt;else{const b=S.finance.banks.find(y=>y.id===x.bank);if(b)b.balance=num(b.balance)-x.amt}},'Deleted')};
ACT.addFee=()=>{UI.open.fees=true;openForm({title:'Fee paid',fields:[{k:'purpose',label:'What for',req:1,ph:'Thesis submission fee'},{k:'amt',label:'Amount (₹)',type:'number',req:1,min:0},{k:'date',label:'Date',type:'date',req:1,value:today()}],save:o=>commit(()=>S.pay.fees.push({id:uid(),...o}),'Fee saved')})};
ACT.delFee=d=>commit(()=>{S.pay.fees=S.pay.fees.filter(y=>y.id!==d.id)},'Deleted');
ACT.editEvent=d=>{const e=d.id?S.pay.events.find(x=>x.id===d.id):null;UI.open.ev=true;openForm({title:e?'Edit event':'Add event or trip',fields:[{k:'name',label:'Event name',req:1,value:e&&e.name,ph:'Conference, Bangalore'},{k:'date',label:'Date',type:'date',value:e?e.date:today()},{k:'reimb',label:'Amount expected back (₹). 0 = fully your own expense',type:'number',min:0,value:e?e.reimb:0}],
 del:e?()=>commit(()=>{S.pay.events=S.pay.events.filter(x=>x.id!==e.id)},'Event removed'):null,save:o=>{const id=e?e.id:uid();commit(()=>{if(e)Object.assign(e,o);else S.pay.events.push({id,lines:[],reimbGot:false,...o})},'Event saved');if(!e)setTimeout(()=>ACT.addCost({id}),250)}})};
const COSTS=['Travel','Airfare','Visa','Stay','Food','Registration','Local transport','Other'];
ACT.addCost=d=>{const e=S.pay.events.find(x=>x.id===d.id);openForm({title:'Add cost: '+e.name,fields:[{k:'type',label:'Type',type:'chips',options:COSTS.map(c=>[c,c]),value:'Travel'},{k:'amt',label:'Amount in ₹',type:'number',req:1,min:0},{k:'note',label:'Note'}],save:o=>commit(()=>{e.lines=e.lines||[];e.lines.push({id:uid(),...o})},'Cost added')})};
ACT.delLine=d=>commit(()=>{const e=S.pay.events.find(x=>x.id===d.e);e.lines=e.lines.filter(l=>l.id!==d.id)},'Deleted');
ACT.reimbGot=d=>{const e=S.pay.events.find(x=>x.id===d.id);openForm({title:'Reimbursement received',fields:[{k:'amt',label:'Amount received (₹)',type:'number',req:1,min:0,value:e.reimb},{k:'date',label:'Date',type:'date',req:1,value:today()},{k:'bank',label:'Into',type:'select',options:[['','Don\'t add anywhere']].concat(S.finance.banks.map(b=>[b.id,b.name]))}],
 save:o=>commit(()=>{e.reimbGot=true;e.reimb=o.amt;S.pay.income.push({id:uid(),source:'Reimbursement: '+e.name,amt:o.amt,date:o.date,bank:o.bank});const b=S.finance.banks.find(x=>x.id===o.bank);if(b)b.balance=num(b.balance)+o.amt},'Reimbursement recorded')})};
