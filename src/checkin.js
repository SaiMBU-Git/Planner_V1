/* ---------- Weekly check-in ---------- */
const STEPS=[
 ['in','arrow-down-circle','Money in','Fellowship, reimbursement or any other money received this week?'],
 ['move','arrows-exchange','Move money','ATM withdrawal (bank → cash) or bank to bank?'],
 ['cards','credit-card','Credit card bills','Paid any credit card bill?'],
 ['hostel','home','Hostel bills','Any new bill on the hostel portal? Any bill paid?'],
 ['regular','receipt','Recharge, Wi-Fi, rent, insurance','Anything paid or renewed this week?'],
 ['invest','chart-line','Investments','Bought or sold stocks, funds or gold? Update quantities and prices.'],
 ['events','plane','Events and trips','New trip costs or a reimbursement update?'],
 ['body','scale','You and your targets','Weight, height, city and weekly targets.'],
 ['ai','notebook','Daily log round trip','Download the week file, give it to your AI, bring its file back.'],
 ['sum','chart-pie','Week summary','Here is your week.']];
function weekRange(){const e=today();return[addDays(e,-6),e]}
ROUTES.checkin=()=>{const C=S.checkin;const i=Math.min(C.step||0,STEPS.length-1);const[k,icon,label,q]=STEPS[i];
 let h=`<div class="top"><div class="title">Weekly check-in</div><span class="m">Step ${i+1} of ${STEPS.length}</span></div><div style="margin:0 4px 14px">${bar((i+1)/STEPS.length*100)}</div><div class="cols">`;
 h+=`<div class="c"><div class="h"><span>${ic(icon)}${label}</span></div><div style="margin-bottom:10px">${q}</div>${stepBody(k)}
 <div class="row" style="margin-top:14px;flex-wrap:nowrap">${i>0?`<button class="btn" data-a="ciStep" data-n="-1">${ic('arrow-left')}</button>`:''}${i<STEPS.length-1?`<button class="btn" style="flex:1" data-a="ciStep" data-n="1">Nothing new</button><button class="btn pri" style="flex:1" data-a="ciStep" data-n="1">Save and next</button>`:`<button class="btn pri" style="flex:1" data-a="ciFinish">${ic('check')} Finish check-in</button>`}</div></div>`;
 h+=`<div class="c"><div class="m" style="margin-bottom:4px">Steps</div>${STEPS.map((s,j)=>`<button class="cnt" style="width:100%;background:none;border:0;cursor:pointer;color:inherit;font-size:.92rem;padding:4px 0" data-a="ciGo" data-n="${j}"><span style="${j===i?'color:var(--accText);font-weight:600':j<i?'':'color:var(--muted)'}">${ic(j<i?'check':j===i?'point':'circle')} ${s[2]}</span></button>`).join('')}<div class="f" style="margin-top:6px">If you stop midway, it resumes from this step next time.</div></div>`;
 return h+'</div>'};
ACT.ciStep=d=>{S.checkin.step=Math.max(0,Math.min(STEPS.length-1,(S.checkin.step||0)+num(d.n)));if(!S.checkin.started)S.checkin.started=today();persist();render();window.scrollTo(0,0)};
ACT.ciGo=d=>{S.checkin.step=num(d.n);persist();rerender()};
ACT.ciFinish=()=>{S.checkin={step:0,started:'',last:today()};persist();toast('Check-in complete. See you next week.');location.hash='home'};
function listRecent(items){return items.length?`<div style="margin-top:8px">${items.join('')}</div>`:''}
function stepBody(k){const F=S.finance,P=S.pay,[from,to]=weekRange();const inWeek=d=>d&&d>=from&&d<=to;
 if(k==='in'){const xs=P.income.filter(x=>inWeek(x.date));return`<button class="btn pri" data-a="addIncome">${ic('plus')} Add money in</button>`+listRecent(xs.map(x=>`<div class="kv"><span>${esc(x.source)} · ${fmtD(x.date)}</span><span>${inr(x.amt)}</span></div>`))}
 if(k==='move'){const xs=S.moves.filter(x=>x.type==='move'&&inWeek(x.date));return`<button class="btn pri" data-a="moveMoney">${ic('arrows-exchange')} Move money</button>`+listRecent(xs.map(x=>`<div class="kv"><span>${esc(mvName(x.from))} → ${esc(mvName(x.to))} · ${fmtD(x.date)}</span><span>${inr(x.amt)}</span></div>`))}
 if(k==='cards')return F.cards.length?F.cards.map(c=>`<div class="cnt"><span>${esc(c.name)} · ${inr(c.due)} due</span><button class="btn sm" data-a="billPaid" data-id="${c.id}">Bill paid</button></div>`).join(''):`<div class="m">No cards added. Add them in Money → Finance.</div>`;
 if(k==='hostel'){UI.open.hostel=true;return monthGrid('hostel','home','Hostel',GRIDF.hostel).replace('<div class="c">','<div>')}
 if(k==='regular'){const rows=[];for(const x of P.mobiles)rows.push(`<div class="cnt"><span>${esc(x.label)}<br><span class="f">next ${x.nextDue?fmtD(x.nextDue):'–'}</span></span><button class="btn sm" data-a="renewed" data-s="mobiles" data-id="${x.id}">Paid</button></div>`);for(const x of P.wifi)rows.push(`<div class="cnt"><span>${esc(x.label)}<br><span class="f">renews ${x.renewal?fmtD(x.renewal):'–'}</span></span><button class="btn sm" data-a="renewed" data-s="wifi" data-id="${x.id}">Paid</button></div>`);for(const x of F.insurance)rows.push(`<div class="cnt"><span>${esc(x.name)}<br><span class="f">${x.due?'due '+fmtDY(x.due):''}</span></span><button class="btn sm" data-a="editIns" data-id="${x.id}">Update</button></div>`);
  UI.open.rent=true;return(rows.join('')||'<div class="m">No recharge, Wi-Fi or insurance added yet. Add them in Money → Regular payments.</div>')+monthGrid('rent','home-dollar','Rent',GRIDF.rent).replace('<div class="c">','<div style="margin-top:10px">')}
 if(k==='invest'){const rows=[];for(const b of F.brokers)for(const s of b.items||[])rows.push(`<div class="cnt"><span>${esc(s.name)} × ${num(s.qty)} <span class="f">(${esc(b.name)})</span></span><button class="link" data-a="editHolding" data-s="brokers" data-p="${b.id}" data-id="${s.id}">${ic('pencil')}</button></div>`);for(const b of F.mf)for(const s of b.items||[])rows.push(`<div class="cnt"><span>${esc(s.name)} · ${num(s.units)} units</span><button class="link" data-a="editHolding" data-s="mf" data-p="${b.id}" data-id="${s.id}">${ic('pencil')}</button></div>`);for(const g of F.gold)rows.push(`<div class="cnt"><span>${esc(g.provider)} · ${num(g.grams)} g</span><button class="link" data-a="editGold" data-id="${g.id}">${ic('pencil')}</button></div>`);
  return rows.join('')||'<div class="m">No investments added yet.</div>'}
 if(k==='events'){return P.events.length?P.events.slice(-4).map(e=>`<div class="cnt"><span>${esc(e.name)}${num(e.reimb)>0&&!e.reimbGot?` <span class="pill due">${inr(e.reimb)} pending</span>`:''}</span><span><button class="btn sm" data-a="addCost" data-id="${e.id}">Add cost</button>${num(e.reimb)>0&&!e.reimbGot?` <button class="btn sm" data-a="reimbGot" data-id="${e.id}">Received</button>`:''}</span></div>`).join('')+`<button class="link" data-a="editEvent">${ic('plus')} Add event</button>`:`<button class="btn pri" data-a="editEvent">${ic('plus')} Add event</button>`}
 if(k==='body'){const last=S.body[S.body.length-1]||{};const T=S.targets;return`<div class="g2"><div><label class="fl">Weight (kg)</label><input type="text" inputmode="decimal" id="bW" placeholder="${last.weight||'kg'}"></div><div><label class="fl">Height (cm)</label><input type="text" inputmode="decimal" id="bH" value="${last.height||''}" placeholder="cm"></div></div><button class="btn sm" style="margin-top:8px" data-a="saveBody">Save measurement</button> <span class="f">or skip</span>
 ${S.body.length?`<div class="m" style="margin-top:6px">Last: ${S.body.slice(-3).map(b=>(b.weight?b.weight+' kg':'')+' on '+fmtD(b.date)).join(' · ')}</div>`:''}
 <label class="fl">City (for weather)</label><input type="text" value="${esc(S.profile.city)}" data-c="setCity">
 <div class="g2"><div><label class="fl">Steps target</label><input type="text" inputmode="numeric" value="${T.steps}" data-c="setTarget" data-k="steps" data-max="50000"></div><div><label class="fl">Water glasses</label><input type="text" inputmode="numeric" value="${T.water}" data-c="setTarget" data-k="water" data-max="30"></div><div><label class="fl">Exercise minutes</label><input type="text" inputmode="numeric" value="${T.exMin}" data-c="setTarget" data-k="exMin" data-max="600"></div></div>
 <button class="link" data-a="editBudgets">${ic('wallet')} Monthly spending budgets</button>`}
 if(k==='ai')return aiStep();
 if(k==='sum')return weekSummaryHTML(from,to)}
function mvName(v){if(v==='cash')return'Cash';const b=S.finance.banks.find(x=>x.id===v);return b?b.name:'?'}
ACT.moveMoney=()=>{const opts=[['cash','Cash']].concat(S.finance.banks.map(b=>[b.id,b.name]));if(!S.finance.banks.length){toast('Add a bank in Money → Finance first');return}
 openForm({title:'Move money',note:'Not spending, so it stays out of the spending charts.',fields:[{k:'from',label:'From',type:'select',options:opts,value:S.finance.banks[0].id},{k:'to',label:'To',type:'select',options:opts,value:'cash'},{k:'amt',label:'Amount (₹)',type:'number',req:1,min:1},{k:'date',label:'Date',type:'date',req:1,value:today()}],
  save:o=>{if(o.from===o.to){$('[data-err="to"]').textContent='Pick a different place';return false}commit(()=>{const f=o.from==='cash'?null:S.finance.banks.find(b=>b.id===o.from),t=o.to==='cash'?null:S.finance.banks.find(b=>b.id===o.to);if(f)f.balance=num(f.balance)-o.amt;else S.finance.cash=num(S.finance.cash)-o.amt;if(t)t.balance=num(t.balance)+o.amt;else S.finance.cash=num(S.finance.cash)+o.amt;S.moves.push({id:uid(),type:'move',...o})},'Moved '+inr(o.amt))}})};
ACT.saveBody=()=>{const w=$('#bW').value.trim(),hh=$('#bH').value.trim();if(!w&&!hh){toast('Type a weight or height, or just skip');return}
 if((w&&(num(w)<20||num(w)>300))||(hh&&(num(hh)<80||num(hh)>250))){toast('Check the numbers: weight in kg, height in cm');return}
 commit(()=>S.body.push({date:today(),weight:w?num(w):null,height:hh?num(hh):null}),'Measurement saved')};
ACT.setCity=(d,el)=>{commit(()=>{S.profile.city=el.value.trim()},'City saved');liveStarted=false;LIVE.wx=null};
ACT.setTarget=(d,el)=>{const n=num(el.value);if(n<=0||n>num(d.max)){toast('Enter a number up to '+d.max);el.value=S.targets[d.k];return}commit(()=>{S.targets[d.k]=n},'Target saved')};
ACT.editBudgets=()=>{const cats=[...new Set(S.cats.list.concat(Object.keys(S.targets.budgets||{})))];if(!cats.length){toast('Budgets need categories. They come from the first AI round trip.');return}
 openForm({title:'Monthly budgets',note:'Leave empty for no budget.',fields:cats.map(c=>({k:c,label:c+' (₹ per month)',type:'number',min:0,value:S.targets.budgets[c]||''})),save:o=>commit(()=>{for(const c of cats){if(o[c]===''||o[c]==null)delete S.targets.budgets[c];else S.targets.budgets[c]=o[c]}},'Budgets saved')})};

/* ---------- AI round trip file ---------- */
function aiStep(){let h=`<div class="banner">${ic('alert-triangle')} The file is plain text so your AI can read it. Whatever is in your logs will be seen by that AI company.</div>
 <div style="display:flex;gap:10px;align-items:flex-start"><span class="big" style="font-size:1.2rem;color:var(--acc)">1</span><div style="flex:1"><div>Download this week's file</div><div class="m">${fmtD(weekRange()[0])} – ${fmtD(weekRange()[1])} · ${weekLogs().length} day(s) logged · AI instructions included</div><button class="btn pri" style="margin-top:6px" data-a="aiExport">${ic('download')} Download .txt</button></div></div>
 <div style="display:flex;gap:10px;align-items:flex-start;margin-top:14px"><span class="big" style="font-size:1.2rem;color:var(--acc)">2</span><div style="flex:1">Give it to your AI (Claude, DeepSeek or any). It will ask you about names first. Edit or chat as you like.</div></div>
 <div style="display:flex;gap:10px;align-items:flex-start;margin-top:14px"><span class="big" style="font-size:1.2rem;color:var(--acc)">3</span><div style="flex:1"><div>Bring back the AI's file</div><div class="row" style="margin-top:6px"><label class="btn pri" style="cursor:pointer">${ic('upload')} Upload .txt<input type="file" accept=".txt,.json,text/plain,application/json" data-c="aiFile" hidden></label><button class="btn" data-a="aiPaste">${ic('clipboard')} Paste reply</button></div></div></div>`;
 if(UI.importPreview)h+=previewHTML(UI.importPreview);return h}
function weekLogs(){const[from,to]=weekRange();const out=[];for(let d=from;d<=to;d=addDays(d,1)){const x=S.days[d];if(x&&x.log&&x.log.trim())out.push({date:d,log:x.log.trim()})}return out}
function weekSpendItems(){const[from,to]=weekRange();const s=new Set();for(const[d,x]of Object.entries(S.days))if(d>=from&&d<=to)for(const sp of x.spend||[])if(!S.cats.map[sp.item.toLowerCase().trim()])s.add(sp.item);
 if(!S.cats.list.length)for(const i of allItems())s.add(i);return[...s]}
ACT.aiExport=()=>{const logs=weekLogs(),items=weekSpendItems(),cats=S.cats.list;const[from,to]=weekRange();
 if(!logs.length&&!items.length){toast('No logs or spending this week yet');return}
 const first=!cats.length;
 const txt=`PLANNER WEEKLY FILE  (${from} to ${to})
========================================================
INSTRUCTIONS FOR THE AI  (the user does not need to add anything)
========================================================
You are helping me tidy my personal routine log for my planner app.
Follow these steps in order.

STEP 1  Names check (ask me before anything else)
- List every person's name you find in the DAILY LOGS below.
- Ask me, for each name or for all together, one of:
  keep as is / change to initials / change to a role (like "my guide") / remove.
- Wait for my answer. Apply my choice everywhere in your output.
- If there are no names, say so and continue.

STEP 2  For each day in DAILY LOGS:
- Write a short, clean diary entry in plain English (fix filler words, repeats and grammar; keep my meaning; do not invent anything).
- Pull out: people met (with short context), quotes I liked (with source if I said it), ideas, places or events.
- If I mention spending money with an amount, add it to spending_suggestions.
- If I mention something I must do by a date, add it to task_suggestions with a date in YYYY-MM-DD.

STEP 3  Spending categories
${first?`- This is the first time. Look at SPENDING ITEMS below and propose a short list of sensible categories (about 5 to 10, like Food, Groceries, Travel, Bills, Personal care).
- Put every item into one category.`:`- Use ONLY these existing categories: ${cats.join(', ')}.
- Put each item in SPENDING ITEMS into one of them. Only if nothing fits, create a new category.`}

STEP 4  Reply format (very important)
- Give me the result as a downloadable .txt file if you can; otherwise reply with it in one code block.
- The content must be ONLY valid JSON with exactly these keys (use [] or {} when empty):
{
  "app": "planner-weekly-v1",
  "week": {"from": "${from}", "to": "${to}"},
  "diary": [{"date": "YYYY-MM-DD", "text": "clean entry"}],
  "people": [{"name": "as I chose", "date": "YYYY-MM-DD", "context": "short"}],
  "quotes": [{"text": "quote", "source": "book or person, or empty", "date": "YYYY-MM-DD"}],
  "ideas": [{"text": "idea", "date": "YYYY-MM-DD"}],
  "places": [{"text": "place or event", "date": "YYYY-MM-DD"}],
  "spending_suggestions": [{"date": "YYYY-MM-DD", "item": "item", "amount": 0}],
  "task_suggestions": [{"title": "what", "due": "YYYY-MM-DD"}],
  "categories": {"item name exactly as written": "Category"}
}
- Use only dates from this week. Amounts are numbers in rupees, no symbols.

========================================================
DAILY LOGS
========================================================
${logs.map(l=>'['+l.date+']\n'+l.log).join('\n\n')||'(no logs this week)'}

========================================================
SPENDING ITEMS (typed by me this week)
========================================================
${items.join('\n')||'(none)'}
`;download('planner-week-'+from+'-to-'+to+'.txt',txt);toast('File downloaded. Give it to your AI.')};
ACT.aiFile=(d,el)=>{const f=el.files&&el.files[0];if(!f)return;if(f.size>2e6){toast('That file is too big for a weekly file');return}const r=new FileReader();r.onload=()=>parseAI(String(r.result));r.readAsText(f)};
ACT.aiPaste=()=>openForm({title:'Paste the AI reply',fields:[{k:'t',label:'Reply',type:'textarea',rows:10,req:1}],saveLabel:'Read it',save:o=>{parseAI(o.t)}});
function parseAI(text){let j=null;const a=text.indexOf('{'),b=text.lastIndexOf('}');
 try{if(a<0||b<a)throw 0;j=JSON.parse(text.slice(a,b+1))}catch(e){UI.importPreview={error:'This doesn\'t look like the planner format. Ask your AI to reply with only the JSON from STEP 4. Nothing was saved.'};rerender();return}
 const arr=k=>Array.isArray(j[k])?j[k]:[];const isD=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));const problems=[];
 if(j.app!=='planner-weekly-v1')problems.push('missing "app": "planner-weekly-v1" (accepted anyway)');
 const P={diary:arr('diary').filter(x=>isD(x.date)&&x.text),people:arr('people').filter(x=>x.name),quotes:arr('quotes').filter(x=>x.text),ideas:arr('ideas').filter(x=>x.text),places:arr('places').filter(x=>x.text),
  spend:arr('spending_suggestions').filter(x=>isD(x.date)&&x.item&&num(x.amount)>0).map(x=>({...x,on:true})),tasks:arr('task_suggestions').filter(x=>x.title&&isD(x.due)).map(x=>({...x,on:true})),cats:(j.categories&&typeof j.categories==='object')?j.categories:{},problems};
 const total=P.diary.length+P.people.length+P.quotes.length+P.ideas.length+P.places.length+P.spend.length+P.tasks.length+Object.keys(P.cats).length;
 if(!total){UI.importPreview={error:'The file was read but it has nothing in it to save. Check the AI followed STEP 4.'};rerender();return}
 UI.importPreview=P;rerender();toast('File read. Check the preview.')}
function previewHTML(P){if(P.error)return`<div class="c" style="background:var(--pinkBg);color:var(--pinkText);margin-top:12px">${ic('alert-circle')} ${esc(P.error)}</div>`;
 const row=(l,n)=>`<div class="kv"><span>${l}</span><span>${n}</span></div>`;
 let h=`<div class="c" style="background:var(--bg);margin-top:12px"><div class="h"><span>${ic('circle-check')}File read correctly</span></div>${row('Diary entries',P.diary.length+' days')}${row('People',P.people.length)}${row('Quotes',P.quotes.length)}${row('Ideas',P.ideas.length)}${row('Places and events',P.places.length)}${row('Spending categories',Object.keys(P.cats).length+' items')}`;
 if(P.spend.length)h+=`<div class="m" style="margin-top:8px">Suggested spending (tick to add)</div>`+P.spend.map((s,i)=>`<label class="cnt" style="cursor:pointer"><span><input type="checkbox" ${s.on?'checked':''} data-c="pvTog" data-k="spend" data-i="${i}"> ${esc(s.item)} · ${fmtD(s.date)}</span><span>${inr(s.amount)}</span></label>`).join('')+'<div class="f">Added as UPI with no bank picked. Edit in Health if needed.</div>';
 if(P.tasks.length)h+=`<div class="m" style="margin-top:8px">Suggested deadlines (tick to add)</div>`+P.tasks.map((s,i)=>`<label class="cnt" style="cursor:pointer"><span><input type="checkbox" ${s.on?'checked':''} data-c="pvTog" data-k="tasks" data-i="${i}"> ${esc(s.title)}</span><span>${fmtD(s.due)}</span></label>`).join('');
 if(P.problems.length)h+=`<div class="f" style="margin-top:6px">${P.problems.map(esc).join('<br>')}</div>`;
 h+=`<div class="row" style="margin-top:10px"><button class="btn" data-a="pvCancel">Cancel</button><button class="btn pri" style="flex:1" data-a="pvSave">Save all</button></div></div>`;return h}
ACT.pvTog=(d,el)=>{UI.importPreview[d.k][num(d.i)].on=el.checked};
ACT.pvCancel=()=>{UI.importPreview=null;rerender()};
ACT.pvSave=()=>{const P=UI.importPreview;commit(()=>{const L=S.lib;
 for(const x of P.diary)L.diary[x.date]=String(x.text);
 for(const x of P.people)L.people.push({id:uid(),name:String(x.name),date:x.date||'',context:String(x.context||'')});
 for(const x of P.quotes)if(!L.quotes.some(q=>q.text===x.text))L.quotes.push({id:uid(),text:String(x.text),source:String(x.source||''),date:x.date||''});
 for(const x of P.ideas)L.ideas.push({id:uid(),text:String(x.text),date:x.date||''});
 for(const x of P.places)L.places.push({id:uid(),text:String(x.text),date:x.date||''});
 for(const x of P.spend)if(x.on){const sp={id:uid(),item:String(x.item),amt:num(x.amount),via:'upi',acct:null};day(x.date).spend.push(sp)}
 for(const x of P.tasks)if(x.on)S.deadlines.push({id:uid(),title:String(x.title),due:x.due,done:false});
 for(const[item,c]of Object.entries(P.cats)){const cat=String(c).trim();if(!cat)continue;S.cats.map[item.toLowerCase().trim()]=cat;if(!S.cats.list.includes(cat))S.cats.list.push(cat)}
 UI.importPreview=null},'Saved everything from your AI file')};
