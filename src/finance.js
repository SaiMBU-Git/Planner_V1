/* ---------- Finance ---------- */
function netWorth(){const F=S.finance;let p={cash:num(F.cash),banks:0,stocks:0,mf:0,gold:0,fd:0,rd:0,cards:0};
 for(const b of F.banks)p.banks+=num(b.balance);
 for(const br of F.brokers)for(const s of br.items||[])p.stocks+=num(s.qty)*num(s.price);
 for(const pl of F.mf)for(const s of pl.items||[])p.mf+=num(s.units)*num(s.nav);
 for(const g of F.gold)p.gold+=num(g.grams)*num(g.rate);
 for(const f of F.fds)p.fd+=num(f.amount);
 for(const r of F.rds)p.rd+=num(r.saved);
 for(const c of F.cards)p.cards+=num(c.due);
 p.total=p.cash+p.banks+p.stocks+p.mf+p.gold+p.fd+p.rd-p.cards;return p}
const SECT=[['cash','cash','Cash'],['banks','building-bank','Banks (rough)'],['stocks','chart-line','Stocks'],['mf','chart-donut','Mutual funds'],['gold','coin','Gold'],['fd','pig-money','Bank FD'],['rd','repeat','RD'],['cards','credit-card','Credit cards'],['mandates','file-invoice','Mandates'],['insurance','shield-heart','Insurance']];
function sectEmpty(k){const F=S.finance;return{cash:!num(F.cash)&&!F.cashSet,banks:!F.banks.length,stocks:!F.brokers.length,mf:!F.mf.length,gold:!F.gold.length,fd:!F.fds.length,rd:!F.rds.length,cards:!F.cards.length,mandates:!F.mandates.length,insurance:!F.insurance.length}[k]}
function priceNote(x,k){const at=x[k+'At'];return at?'price from '+fmtD(at):'no price yet'}
ROUTES.money=()=>{const tab=UI.moneyTab;let h=`<div class="top"><div class="title">Money</div></div><div class="tabs"><button class="chip ${tab==='finance'?'on':''}" data-a="mTab" data-t="finance">Finance</button><button class="chip ${tab==='payments'?'on':''}" data-a="mTab" data-t="payments">Regular payments</button></div>`;
 return h+(tab==='payments'?paymentsView():financeView())};
ACT.mTab=d=>{UI.moneyTab=d.t;rerender()};
function tog(k){return UI.open[k]}
ACT.tog=d=>{UI.open[d.k]=!UI.open[d.k];rerender()};
function head(k,icon,label,right){return`<button class="r" style="width:100%;background:none;border:0;padding:0;cursor:pointer;color:inherit" data-a="tog" data-k="${k}" aria-expanded="${!!tog(k)}"><span class="h" style="margin:0">${ic(icon)}${label}</span><span>${right} ${ic(tog(k)?'chevron-up':'chevron-down')}</span></button>`}
function financeView(){const F=S.finance,n=netWorth();const allEmpty=SECT.every(([k])=>sectEmpty(k));
 let h='';
 if(allEmpty){h+=`<div class="m" style="margin:0 4px 12px">Add what you have. You can change it anytime.</div>`+SECT.map(([k,i,l])=>`<button class="add" data-a="finAdd" data-k="${k}"><span>${ic(i)} ${l}</span>${ic('plus')}</button>`).join('');return h}
 const priced=[...F.brokers.flatMap(b=>b.items||[]),...F.mf.flatMap(b=>b.items||[]),...F.gold].map(x=>x.priceAt||x.navAt||x.rateAt).filter(Boolean).sort();
 h+=`<div class="c hero"><div class="m">Total worth (after card dues)</div><div class="big" style="font-size:1.8rem">${inr(n.total)}</div><div class="r" style="font-size:.85rem;margin-top:4px"><span>${priced.length?'Prices last entered '+fmtD(priced[priced.length-1]):'Prices: type them in for now'}</span><button class="btn sm" style="background:var(--card);color:var(--accText)" data-a="refreshPrices">${ic('refresh')} Refresh</button></div></div><div class="cols">`;
 // cash
 h+=`<div class="c"><div class="r"><span class="h" style="margin:0">${ic('cash')}Cash</span><span>${inr(F.cash)} <button class="link" data-a="editCash" aria-label="Edit cash">${ic('pencil')}</button></span></div></div>`;
 // banks
 h+=`<div class="c">${head('banks','building-bank','Banks (rough)',inr(n.banks))}`;
 if(tog('banks'))h+=`<div class="sub">${F.banks.map(b=>`<div class="cnt"><span>${esc(b.name)}</span><span>${inr(b.balance)} <button class="link" data-a="editBank" data-id="${b.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="finAdd" data-k="banks">${ic('plus')} Add bank</button></div>`;
 h+='</div>';
 // stocks
 h+=`<div class="c">${head('stocks','chart-line','Stocks',inr(n.stocks))}`;
 if(tog('stocks')){h+='<div class="sub">';for(const br of F.brokers){const v=(br.items||[]).reduce((a,s)=>a+num(s.qty)*num(s.price),0);
  h+=`<div class="r"><b style="font-weight:600">${esc(br.name)}</b><span>${inr(v)} <button class="link" data-a="editProv" data-s="brokers" data-id="${br.id}" aria-label="Rename">${ic('pencil')}</button></span></div><div class="sub">`+(br.items||[]).map(s=>`<div class="cnt" style="font-size:.92rem"><span>${esc(s.name)} × ${num(s.qty)}<br><span class="f">${s.price?inr(s.price)+' each · '+priceNote(s,'price'):'price unavailable · tap ✎ to type it'}</span></span><span>${s.price?inr(num(s.qty)*num(s.price)):'–'} <button class="link" data-a="editHolding" data-s="brokers" data-p="${br.id}" data-id="${s.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')+`<button class="link" data-a="addHolding" data-s="brokers" data-p="${br.id}">${ic('plus')} Add stock</button></div>`}
  h+=`<button class="link" data-a="finAdd" data-k="stocks">${ic('plus')} Add broker</button></div>`}
 h+='</div>';
 // mf
 h+=`<div class="c">${head('mf','chart-donut','Mutual funds',inr(n.mf))}`;
 if(tog('mf')){h+='<div class="sub">';for(const br of F.mf){const v=(br.items||[]).reduce((a,s)=>a+num(s.units)*num(s.nav),0);
  h+=`<div class="r"><b style="font-weight:600">${esc(br.name)}</b><span>${inr(v)} <button class="link" data-a="editProv" data-s="mf" data-id="${br.id}" aria-label="Rename">${ic('pencil')}</button></span></div><div class="sub">`+(br.items||[]).map(s=>`<div class="cnt" style="font-size:.92rem"><span>${esc(s.name)} · ${num(s.units)} units<br><span class="f">${s.nav?'NAV '+num(s.nav)+' · '+priceNote(s,'nav'):'NAV unavailable · tap ✎ to type it'}</span></span><span>${s.nav?inr(num(s.units)*num(s.nav)):'–'} <button class="link" data-a="editHolding" data-s="mf" data-p="${br.id}" data-id="${s.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')+`<button class="link" data-a="addHolding" data-s="mf" data-p="${br.id}">${ic('plus')} Add fund</button></div>`}
  h+=`<button class="link" data-a="finAdd" data-k="mf">${ic('plus')} Add platform</button></div>`}
 h+='</div>';
 // gold
 h+=`<div class="c">${head('gold','coin','Gold',inr(n.gold))}`+(F.gold.length&&!tog('gold')?`<div class="m" style="margin-top:4px">${F.gold.map(g=>esc(g.provider)+' · '+num(g.grams)+' g').join(', ')}</div>`:'');
 if(tog('gold'))h+=`<div class="sub">${F.gold.map(g=>`<div class="cnt"><span>${esc(g.provider)} · ${num(g.grams)} g<br><span class="f">${g.rate?inr(g.rate)+'/g · '+priceNote(g,'rate'):'rate unavailable · tap ✎'}</span></span><span>${g.rate?inr(num(g.grams)*num(g.rate)):'–'} <button class="link" data-a="editGold" data-id="${g.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="finAdd" data-k="gold">${ic('plus')} Add gold</button></div>`;
 h+='</div>';
 // fd
 const nextFd=F.fds.filter(x=>x.maturity&&diffDays(x.maturity,today())>=0).sort((a,b)=>a.maturity<b.maturity?-1:1)[0];
 h+=`<div class="c">${head('fd','pig-money','Bank FD',inr(n.fd))}${nextFd&&diffDays(nextFd.maturity,today())<=30?`<div class="m" style="color:var(--pinkText);margin-top:4px">${esc(nextFd.bank)} FD matures ${relDue(nextFd.maturity)}</div>`:''}`;
 if(tog('fd'))h+=`<div class="sub">${F.fds.map(f=>`<div class="cnt" style="font-size:.92rem"><span>${esc(f.bank)} · ${inr(f.amount)}${f.rate?' @ '+f.rate+'%':''}<br><span class="f">${f.start?fmtDY(f.start)+' → ':''}${f.maturity?fmtDY(f.maturity):''}${f.maturityAmt?' · gets '+inr(f.maturityAmt):''}</span></span><button class="link" data-a="editFd" data-id="${f.id}" aria-label="Edit">${ic('pencil')}</button></div>`).join('')}<button class="link" data-a="finAdd" data-k="fd">${ic('plus')} Add FD</button></div>`;
 h+='</div>';
 // rd
 h+=`<div class="c">${head('rd','repeat','RD',inr(n.rd))}`;
 if(tog('rd'))h+=`<div class="sub">${F.rds.map(f=>`<div class="cnt" style="font-size:.92rem"><span>${esc(f.bank)} · ${inr(f.monthly)}/month${f.rate?' @ '+f.rate+'%':''}<br><span class="f">saved so far ${inr(f.saved)}${f.maturity?' · matures '+fmtDY(f.maturity):''}</span></span><button class="link" data-a="editRd" data-id="${f.id}" aria-label="Edit">${ic('pencil')}</button></div>`).join('')}<button class="link" data-a="finAdd" data-k="rd">${ic('plus')} Add RD</button></div>`;
 h+='</div>';
 // cards
 h+=`<div class="c">${head('cards','credit-card','Credit cards',inr(n.cards)+' due')}`;
 if(tog('cards'))h+=`<div class="sub">${F.cards.map(c=>`<div class="cnt" style="font-size:.92rem"><span>${esc(c.name)} · ${inr(c.due)} due<br><span class="f">${c.billDate?'bill on '+fmtD(c.billDate):'no bill date set'}</span></span><span><button class="btn sm" data-a="billPaid" data-id="${c.id}">Bill paid</button> <button class="link" data-a="editCard" data-id="${c.id}" aria-label="Edit">${ic('pencil')}</button></span></div>`).join('')}<button class="link" data-a="finAdd" data-k="cards">${ic('plus')} Add card</button></div>`;
 h+='</div>';
 // mandates
 const mTot=F.mandates.reduce((a,m)=>a+(m.freq==='Monthly'?num(m.amount):m.freq==='Yearly'?num(m.amount)/12:m.freq==='Quarterly'?num(m.amount)/3:m.freq==='Weekly'?num(m.amount)*4.33:0),0);
 h+=`<div class="c">${head('mandates','file-invoice','Mandates',inr(mTot)+' / month')}`;
 if(tog('mandates')){const apps=[...new Set(F.mandates.map(m=>m.app))];h+='<div class="sub">'+apps.map(a=>`<b style="font-weight:600">${esc(a)}</b><div class="sub">`+F.mandates.filter(m=>m.app===a).map(m=>{const b=S.finance.banks.find(x=>x.id===m.bankId);return`<div class="cnt" style="font-size:.92rem"><span>${esc(m.reason)} · ${inr(m.amount)} ${esc((m.freq||'').toLowerCase())}<br><span class="f">${b?'from '+esc(b.name):''}${m.end?' · until '+fmtDY(m.end):''}</span></span><button class="link" data-a="editMandate" data-id="${m.id}" aria-label="Edit">${ic('pencil')}</button></div>`}).join('')+'</div>').join('')+`<button class="link" data-a="finAdd" data-k="mandates">${ic('plus')} Add mandate</button></div>`}
 h+='</div>';
 // insurance
 h+=`<div class="c">${head('insurance','shield-heart','Insurance','')}`;
 if(tog('insurance'))h+=`<div class="sub">${F.insurance.map(p=>`<div style="padding:4px 0"><div class="cnt"><span>${esc(p.name)}</span><span class="m">${p.due?monthsLeft(p.due):''}</span></div>${UI.unlocked===p.id?`<div class="c" style="background:var(--bg);margin:4px 0"><div class="kv"><span class="m">Policy number</span><span>${esc(p.number||'–')} ${p.number?`<button class="link" data-a="copyPol" data-id="${p.id}" aria-label="Copy policy number">${ic('copy')}</button>`:''}</span></div><div class="kv"><span class="m">Premium</span><span>${inr(p.premium)} ${esc(p.freq||'')}</span></div><div class="kv"><span class="m">Due</span><span>${p.due?fmtDY(p.due):'–'}</span></div><div class="row"><button class="btn sm" data-a="lockPol">${ic('lock')} Lock</button><button class="btn sm" data-a="editIns" data-id="${p.id}">${ic('pencil')} Edit</button></div></div>`:`<div class="cnt"><span class="m">${ic('fingerprint')} Policy details hidden</span><button class="btn sm" data-a="unlockPol" data-id="${p.id}">Unlock</button></div>`}</div>`).join('')}<button class="link" data-a="finAdd" data-k="insurance">${ic('plus')} Add policy</button></div>`;
 h+='</div>';
 const missing=SECT.filter(([k])=>sectEmpty(k)&&k!=='cash');
 if(missing.length)h+=`<div class="c"><div class="m" style="margin-bottom:6px">Add more</div>${missing.map(([k,i,l])=>`<button class="chip" data-a="finAdd" data-k="${k}">${ic(i)} ${l}</button>`).join('')}</div>`;
 h+='</div>';return h}
ACT.refreshPrices=()=>toast('Live prices come with the real version. For now, tap ✎ on a stock to type today\'s price.');
ACT.editCash=()=>openForm({title:'Cash in hand',fields:[{k:'cash',label:'Amount (₹)',type:'number',req:1,min:0,value:S.finance.cash}],save:o=>commit(()=>{S.finance.cash=o.cash;S.finance.cashSet=true},'Cash updated')});
const BANKF=b=>[{k:'name',label:'Bank name',req:1,value:b&&b.name,ph:'SBI'},{k:'balance',label:'Starting balance (rough, ₹)',type:'number',req:1,min:0,value:b&&b.balance}];
const FREQ=[['Monthly','Monthly'],['Quarterly','Quarterly'],['Yearly','Yearly'],['Weekly','Weekly'],['One-time','One-time']];
function bankOpts(){return[['','—']].concat(S.finance.banks.map(b=>[b.id,b.name]))}
ACT.finAdd=d=>{const F=S.finance;const k=d.k;UI.open[k]=true;
 if(k==='cash')return ACT.editCash();
 if(k==='banks')return openForm({title:'Add bank',fields:BANKF(),save:o=>commit(()=>F.banks.push({id:uid(),...o}),'Bank added')});
 if(k==='stocks')return openForm({title:'Add broker',fields:[{k:'name',label:'Broker name',req:1,ph:'Zerodha',list:['Zerodha','Groww','Upstox','Angel One','ICICI Direct','HDFC Securities']}],save:o=>{const id=uid();commit(()=>F.brokers.push({id,name:o.name,items:[]}),'Broker added');setTimeout(()=>ACT.addHolding({s:'brokers',p:id}),250)}});
 if(k==='mf')return openForm({title:'Add mutual fund platform',fields:[{k:'name',label:'Platform name',req:1,ph:'Groww',list:['Zerodha Coin','Groww','Kuvera','Paytm Money','AMC direct']}],save:o=>{const id=uid();commit(()=>F.mf.push({id,name:o.name,items:[]}),'Platform added');setTimeout(()=>ACT.addHolding({s:'mf',p:id}),250)}});
 if(k==='gold')return goldForm(null);
 if(k==='fd')return fdForm(null);
 if(k==='rd')return rdForm(null);
 if(k==='cards')return cardForm(null);
 if(k==='mandates')return mandateForm(null);
 if(k==='insurance')return insForm(null)};
ACT.editBank=d=>{const b=S.finance.banks.find(x=>x.id===d.id);openForm({title:'Edit bank',fields:BANKF(b).map(f=>f.k==='balance'?{...f,label:'Current balance (rough, ₹)'}:f),del:()=>commit(()=>{S.finance.banks=S.finance.banks.filter(x=>x.id!==b.id)},'Bank removed'),save:o=>commit(()=>Object.assign(b,o),'Bank updated')})};
ACT.editProv=d=>{const list=S.finance[d.s];const p=list.find(x=>x.id===d.id);openForm({title:'Rename',fields:[{k:'name',label:'Name',req:1,value:p.name}],del:()=>commit(()=>{S.finance[d.s]=list.filter(x=>x.id!==p.id)},'Removed'),save:o=>commit(()=>{p.name=o.name},'Saved')})};
function holdingFields(s,x){return s==='brokers'?[{k:'name',label:'Stock name or symbol',req:1,value:x&&x.name,ph:'TCS'},{k:'qty',label:'Quantity (shares)',type:'number',req:1,min:0,value:x&&x.qty},{k:'price',label:'Today\'s price per share (₹), until live prices arrive',type:'number',min:0,value:x&&x.price}]
 :[{k:'name',label:'Fund name',req:1,value:x&&x.name,ph:'Parag Parikh Flexi Cap'},{k:'units',label:'Units',type:'number',req:1,min:0,value:x&&x.units},{k:'nav',label:'Today\'s NAV (₹), until live NAV arrives',type:'number',min:0,value:x&&x.nav}]}
ACT.addHolding=d=>{const p=S.finance[d.s].find(x=>x.id===d.p);if(!p)return;openForm({title:(d.s==='brokers'?'Add stock to ':'Add fund to ')+p.name,fields:holdingFields(d.s),save:o=>commit(()=>{p.items=p.items||[];const x={id:uid(),...o};if(d.s==='brokers'&&o.price)x.priceAt=today();if(d.s==='mf'&&o.nav)x.navAt=today();p.items.push(x)},'Added '+o.name)})};
ACT.editHolding=d=>{const p=S.finance[d.s].find(x=>x.id===d.p);const x=p.items.find(i=>i.id===d.id);openForm({title:'Edit '+x.name,note:'Sold some? Just change the quantity.',fields:holdingFields(d.s,x),del:()=>commit(()=>{p.items=p.items.filter(i=>i.id!==x.id)},'Removed '+x.name),save:o=>commit(()=>{if(d.s==='brokers'&&num(o.price)!==num(x.price))x.priceAt=today();if(d.s==='mf'&&num(o.nav)!==num(x.nav))x.navAt=today();Object.assign(x,o)},'Saved')})};
function goldForm(g){openForm({title:g?'Edit gold':'Add gold',fields:[{k:'provider',label:'Provider',req:1,value:g?g.provider:'Paytm Gold'},{k:'grams',label:'Grams',type:'number',req:1,min:0,value:g&&g.grams},{k:'rate',label:'Today\'s rate per gram (₹), until live rate arrives',type:'number',min:0,value:g&&g.rate}],del:g?()=>commit(()=>{S.finance.gold=S.finance.gold.filter(x=>x.id!==g.id)},'Removed'):null,save:o=>commit(()=>{let x=g;if(!x){x={id:uid()};S.finance.gold.push(x)}if(num(o.rate)!==num(x.rate))x.rateAt=today();Object.assign(x,o)},'Gold saved')})}
ACT.editGold=d=>goldForm(S.finance.gold.find(x=>x.id===d.id));
function fdForm(f){openForm({title:f?'Edit FD':'Add FD',fields:[{k:'bank',label:'Bank',req:1,value:f&&f.bank,list:S.finance.banks.map(b=>b.name)},{k:'amount',label:'Amount (₹)',type:'number',req:1,min:0,value:f&&f.amount},{k:'rate',label:'Interest rate %',type:'number',min:0,max:20,value:f&&f.rate},{k:'start',label:'Start date',type:'date',value:f&&f.start},{k:'maturity',label:'Maturity date',type:'date',req:1,value:f&&f.maturity},{k:'maturityAmt',label:'Amount you get at maturity (₹)',type:'number',min:0,value:f&&f.maturityAmt},{k:'renewal',label:'Renewal date',type:'date',value:f&&f.renewal}],
 del:f?()=>commit(()=>{S.finance.fds=S.finance.fds.filter(x=>x.id!==f.id)},'FD removed'):null,
 save:o=>{if(o.start&&o.maturity&&o.maturity<=o.start){$('[data-err="maturity"]').textContent='Maturity must be after the start date';return false}commit(()=>{if(f)Object.assign(f,o);else S.finance.fds.push({id:uid(),...o})},'FD saved')}})}
ACT.editFd=d=>fdForm(S.finance.fds.find(x=>x.id===d.id));
function rdForm(f){openForm({title:f?'Edit RD':'Add RD',fields:[{k:'bank',label:'Bank',req:1,value:f&&f.bank,list:S.finance.banks.map(b=>b.name)},{k:'monthly',label:'Monthly amount (₹)',type:'number',req:1,min:0,value:f&&f.monthly},{k:'saved',label:'Saved so far (₹)',type:'number',min:0,value:f&&f.saved},{k:'rate',label:'Interest rate %',type:'number',min:0,max:20,value:f&&f.rate},{k:'start',label:'Start date',type:'date',value:f&&f.start},{k:'maturity',label:'Maturity date',type:'date',value:f&&f.maturity}],
 del:f?()=>commit(()=>{S.finance.rds=S.finance.rds.filter(x=>x.id!==f.id)},'RD removed'):null,save:o=>commit(()=>{if(f)Object.assign(f,o);else S.finance.rds.push({id:uid(),...o})},'RD saved')})}
ACT.editRd=d=>rdForm(S.finance.rds.find(x=>x.id===d.id));
function cardForm(c){openForm({title:c?'Edit card':'Add credit card',note:'Card name only. Never the card number.',fields:[{k:'name',label:'Card name',req:1,value:c&&c.name,ph:'HDFC card'},{k:'due',label:'Amount spent this cycle (₹)',type:'number',min:0,value:c?c.due:0},{k:'billDate',label:'Next bill date',type:'date',value:c&&c.billDate}],
 del:c?()=>commit(()=>{S.finance.cards=S.finance.cards.filter(x=>x.id!==c.id)},'Card removed'):null,save:o=>commit(()=>{if(c)Object.assign(c,o);else S.finance.cards.push({id:uid(),...o})},'Card saved')})}
ACT.editCard=d=>cardForm(S.finance.cards.find(x=>x.id===d.id));
ACT.billPaid=d=>{const c=S.finance.cards.find(x=>x.id===d.id);openForm({title:'Bill paid: '+c.name,fields:[{k:'amt',label:'Amount paid (₹)',type:'number',req:1,min:0,value:c.due},{k:'bank',label:'Paid from bank',type:'select',options:bankOpts(),value:''},{k:'date',label:'Date',type:'date',req:1,value:today()},{k:'next',label:'Next bill date',type:'date',value:c.billDate?addDays(c.billDate,30):''}],
 save:o=>commit(()=>{c.due=Math.max(0,num(c.due)-o.amt);if(o.next)c.billDate=o.next;const b=S.finance.banks.find(x=>x.id===o.bank);if(b)b.balance=num(b.balance)-o.amt;S.moves.push({id:uid(),type:'cardbill',date:o.date,amt:o.amt,card:c.id,bank:o.bank})},'Bill payment recorded')})};
function mandateForm(m){openForm({title:m?'Edit mandate':'Add mandate',fields:[{k:'app',label:'App',req:1,value:m&&m.app,list:['Google Pay','Paytm','PhonePe','Bank','Card']},{k:'reason',label:'What it is for',req:1,value:m&&m.reason,ph:'Google One storage'},{k:'amount',label:'Amount (₹)',type:'number',req:1,min:0,value:m&&m.amount},{k:'freq',label:'How often',type:'select',options:FREQ,value:m?m.freq:'Monthly'},{k:'end',label:'Ends on',type:'date',value:m&&m.end},{k:'bankId',label:'Bank it debits from',type:'select',options:bankOpts(),value:m&&m.bankId}],
 del:m?()=>commit(()=>{S.finance.mandates=S.finance.mandates.filter(x=>x.id!==m.id)},'Mandate removed'):null,save:o=>commit(()=>{if(m)Object.assign(m,o);else S.finance.mandates.push({id:uid(),...o})},'Mandate saved')})}
ACT.editMandate=d=>mandateForm(S.finance.mandates.find(x=>x.id===d.id));
function insForm(p){openForm({title:p?'Edit policy':'Add insurance policy',fields:[{k:'name',label:'Policy name',req:1,value:p&&p.name,ph:'Health policy'},{k:'number',label:'Policy number (kept locked)',value:p&&p.number},{k:'premium',label:'Premium (₹)',type:'number',min:0,value:p&&p.premium},{k:'freq',label:'Premium paid',type:'select',options:FREQ,value:p?p.freq:'Yearly'},{k:'due',label:'Next due date',type:'date',value:p&&p.due}],
 del:p?()=>commit(()=>{S.finance.insurance=S.finance.insurance.filter(x=>x.id!==p.id);UI.unlocked=null},'Policy removed'):null,save:o=>commit(()=>{if(p)Object.assign(p,o);else S.finance.insurance.push({id:uid(),...o})},'Policy saved')})}
ACT.editIns=d=>insForm(S.finance.insurance.find(x=>x.id===d.id));
ACT.unlockPol=d=>ask('Show policy details? (The real app will ask for your fingerprint here.)','Show',()=>{UI.unlocked=d.id;rerender();clearTimeout(UI.lockT);UI.lockT=setTimeout(()=>{UI.unlocked=null;if(route().name==='money')rerender()},60000)});
ACT.lockPol=()=>{UI.unlocked=null;rerender()};
ACT.copyPol=d=>{const p=S.finance.insurance.find(x=>x.id===d.id);if(p)copyText(p.number)};
