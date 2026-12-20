/* ---------- money movement helpers ---------- */
function acctName(via,id){if(via==='cash')return'Cash';if(via==='upi'){const b=S.finance.banks.find(x=>x.id===id);return b?'UPI · '+b.name:'UPI'}if(via==='card'){const c=S.finance.cards.find(x=>x.id===id);return(c?c.name:'Card')}return''}
function applySpend(sp,sign){const a=num(sp.amt)*sign;
 if(sp.via==='cash')S.finance.cash=num(S.finance.cash)-a;
 else if(sp.via==='upi'){const b=S.finance.banks.find(x=>x.id===sp.acct);if(b)b.balance=num(b.balance)-a}
 else if(sp.via==='card'){const c=S.finance.cards.find(x=>x.id===sp.acct);if(c)c.due=num(c.due)+a}}
function catOf(item){return S.cats.map[(item||'').toLowerCase().trim()]||'Uncategorised'}
function allItems(){const s=new Set();for(const d of Object.values(S.days))for(const x of d.spend||[])if(x.item)s.add(x.item);return[...s].sort()}
function monthSpendByCat(ym){const out={};for(const[d,x]of Object.entries(S.days))if(d.startsWith(ym))for(const s of x.spend||[]){const c=catOf(s.item);out[c]=(out[c]||0)+num(s.amt)}return out}

/* ---------- health completeness ---------- */
function healthDone(d){const x=peekDay(d);let n=0;
 if(num(x.steps)>0)n++;if(num(x.exMin)>0)n++;if(num(x.water)>=num(S.targets.water))n++;
 if(num(x.fruits)+num(x.juice)+num(x.milk)>0)n++;if(Object.values(x.meals||{}).filter(Boolean).length>=3)n++;
 if(x.bed&&x.wake)n++;if(x.bowel&&x.bowel.went!=null)n++;if((x.spend||[]).length||x.noSpend)n++;return n}
function sleepMins(x){if(!x.bed||!x.wake)return 0;const[a,b]=x.bed.split(':').map(Number),[c,d]=x.wake.split(':').map(Number);let m=(c*60+d)-(a*60+b);if(m<=0)m+=1440;return m}
const hm=m=>Math.floor(m/60)+' h '+pad(m%60)+' m';
const t12=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+pad(m)+' '+ap};

ROUTES.health=()=>{const d=UI.date,x=peekDay(d),T=S.targets;const done=healthDone(d);
 const sp=x.spend||[];const spTot=sp.reduce((a,s)=>a+num(s.amt),0);
 const ym=d.slice(0,7);const mcat=monthSpendByCat(ym);
 const budgets=Object.entries(T.budgets||{}).filter(([,v])=>num(v)>0);
 const items=allItems();
 const banks=S.finance.banks,cards=S.finance.cards;
 UI.via=UI.via||'upi';
 let h=`<div class="top"><div><div class="title">Daily health</div><div class="m">${fmtD(d)}</div></div><span class="chip on" style="cursor:default">${done} of 8 done</span></div>${dateBar()}<div class="cols">`;
 h+=`<div class="c"><div class="h"><span>${ic('shoe')}Steps</span><span class="m">target ${num(T.steps).toLocaleString('en-IN')}</span></div>
 <div class="r"><input type="text" inputmode="numeric" placeholder="Type steps" value="${x.steps??''}" data-c="hNum" data-k="steps" data-max="100000" style="max-width:170px;font-size:1.3rem;font-weight:600"><span class="m">${x.steps?Math.round(num(x.steps)/num(T.steps)*100)+'%':''}</span></div><div style="margin-top:8px">${bar(num(x.steps)/num(T.steps)*100)}</div></div>`;
 const ex=['Running','Walking','Gym','Yoga','Cycling','Sport','Other'];
 h+=`<div class="c"><div class="h"><span>${ic('run')}Exercise</span><span class="m">target ${T.exMin} min</span></div>
 <div>${ex.map(e=>`<button class="chip ${x.exType===e?'on':''}" data-a="hSet" data-k="exType" data-v="${e}">${e}</button>`).join('')}</div>
 <div class="g2" style="margin-top:8px"><div><label class="fl">Minutes</label><input type="text" inputmode="numeric" value="${x.exMin??''}" data-c="hNum" data-k="exMin" data-max="600"></div><div><label class="fl">Distance km</label><input type="text" inputmode="decimal" value="${x.exKm??''}" data-c="hNum" data-k="exKm" data-max="200"></div></div></div>`;
 const w=num(x.water),wt=num(T.water);
 h+=`<div class="c"><div class="h"><span>${ic('droplet')}Water</span><span class="m">${w} of ${wt} glasses</span></div><div class="row water">`;
 for(let i=1;i<=Math.max(wt,w);i++)h+=`<i class="ti ti-${i<=w?'glass-full':'glass'} ${i<=w?'':'off'}" data-a="water" data-n="${i}" role="button" aria-label="Set water to ${i}"></i>`;
 h+=`<button class="pm" style="border:0;background:none" data-a="hInc" data-k="water" data-n="1" aria-label="Add a glass"><span class="chip">+1</span></button></div></div>`;
 h+=`<div class="c"><div class="h"><span>${ic('apple')}Fruit and drinks</span></div>${[['fruits','Fruits'],['juice','Fruit juice'],['milk','Milk']].map(([k,l])=>`<div class="cnt">${l}<span class="pm"><button data-a="hInc" data-k="${k}" data-n="-1" aria-label="Less ${l}">−</button>${num(x[k])}<button data-a="hInc" data-k="${k}" data-n="1" aria-label="More ${l}">+</button></span></div>`).join('')}</div>`;
 h+=`<div class="c"><div class="h"><span>${ic('tools-kitchen-2')}Meals</span></div>${[['b','Breakfast'],['l','Lunch'],['s','Snacks'],['d','Dinner']].map(([k,l])=>`<button class="chip ${x.meals[k]?'on':''}" data-a="meal" data-k="${k}">${x.meals[k]?ic('check'):''} ${l}</button>`).join('')}</div>`;
 const sm=sleepMins(x);
 h+=`<div class="c"><div class="h"><span>${ic('moon')}Sleep</span><span>${sm?hm(sm):''}</span></div><div class="g2"><div><label class="fl">Bedtime</label><input type="time" value="${x.bed||''}" data-c="hTime" data-k="bed"></div><div><label class="fl">Wake time</label><input type="time" value="${x.wake||''}" data-c="hTime" data-k="wake"></div></div>${sm?`<div class="m" style="margin-top:6px">Bed ${t12(x.bed)} · Wake ${t12(x.wake)}</div>`:''}</div>`;
 const bw=x.bowel||{};
 h+=`<div class="c"><div class="h"><span>${ic('toilet-paper')}Bowel movement</span></div><button class="chip ${bw.went===true?'on':''}" data-a="bowel" data-v="1">Went</button><button class="chip ${bw.went===false?'on':''}" data-a="bowel" data-v="0">Didn't</button>
 ${bw.went===true?`<div style="margin-top:4px">${['Normal','Hard','Loose','Pain'].map(k=>`<button class="chip ${bw.kind===k?'on':''}" data-a="bowelKind" data-v="${k}">${k}</button>`).join('')}</div><input type="text" placeholder="Note (optional)" value="${esc(bw.note||'')}" data-c="bowelNote" style="margin-top:6px">`:''}</div>`;
 const un=x.un||{};const unCount=['vomit','fever','pain','release'].filter(k=>un[k]).length;
 h+=`<div class="c"><button class="r" style="width:100%;background:none;border:0;padding:0;cursor:pointer" data-a="unToggle" aria-expanded="${UI.unOpen}"><span class="h" style="margin:0">${ic('lock')}Unnatural</span><span class="m">${UI.unOpen?ic('chevron-up'):(unCount?unCount+' ':'')+ic('chevron-down')}</span></button>`;
 if(UI.unOpen){h+=`<div style="margin-top:8px">${[['vomit','Vomiting'],['fever','Fever'],['pain','Abnormal pain'],['release','Release']].map(([k,l])=>`<button class="chip ${un[k]?'on':''}" data-a="unSet" data-k="${k}">${l}</button>`).join('')}</div>${un.pain?`<textarea rows="2" placeholder="Describe the issue, like lower back pain since morning" data-c="unNote" style="margin-top:8px">${esc(un.painNote||'')}</textarea>`:''}`}
 h+='</div>';
 h+=`<div class="c" id="spendcard"><div class="h"><span>${ic('wallet')}Spending</span><span>${inr(spTot)}</span></div>
 <div class="row" style="flex-wrap:nowrap"><input type="text" id="spItem" placeholder="Item, like vegetables" list="spList" autocomplete="off" value="${esc(UI.spItem||'')}"><input type="text" id="spAmt" inputmode="decimal" placeholder="₹" style="max-width:96px" value="${esc(UI.spAmt||'')}"></div><datalist id="spList">${items.map(i=>`<option value="${esc(i)}">`).join('')}</datalist>
 <div class="m" style="margin:8px 0 2px">Paid via</div>${[['cash','Cash'],['upi','UPI'],['card','Credit card']].map(([k,l])=>`<button class="chip ${UI.via===k?'on':''}" data-a="via" data-v="${k}">${l}</button>`).join('')}`;
 if(UI.via==='upi'){h+=banks.length?`<div class="m" style="margin:6px 0 2px">Bank</div>`+banks.map(b=>`<button class="chip ${UI.viaAcct===b.id?'on':''}" data-a="viaAcct" data-v="${b.id}">${esc(b.name)}</button>`).join(''):`<div class="f" style="margin-top:4px">Add banks in Money → Finance to pick one. Saved as UPI for now.</div>`}
 if(UI.via==='card'){h+=cards.length?`<div class="m" style="margin:6px 0 2px">Card</div>`+cards.map(b=>`<button class="chip ${UI.viaAcct===b.id?'on':''}" data-a="viaAcct" data-v="${b.id}">${esc(b.name)}</button>`).join(''):`<div class="f" style="margin-top:4px">Add a card in Money → Finance to pick one.</div>`}
 h+=`<div class="err" id="spErr"></div><button class="btn pri full" style="margin-top:8px" data-a="addSpend">${ic('plus')} Add</button>`;
 if(sp.length){h+=`<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:6px">`+sp.map(s=>`<div class="cnt"><span>${esc(s.item)}</span><span class="f" style="flex:1;text-align:right">${esc(acctName(s.via,s.acct))}</span><span style="min-width:72px;text-align:right">${inr(s.amt)}</span><button class="link" data-a="delSpend" data-id="${s.id}" aria-label="Delete ${esc(s.item)}">${ic('x')}</button></div>`).join('')+'</div>'}
 else h+=`<button class="link" data-a="noSpend" style="margin-top:6px">${x.noSpend?ic('check')+' No spending today':'Mark "no spending today"'}</button>`;
 for(const[c,v]of budgets){const used=mcat[c]||0;h+=`<div class="m" style="margin:10px 0 4px">${esc(c)} budget this month: ${inr(used)} of ${inr(v)}${used>=num(v)*0.9?' · <b style="color:var(--pinkText)">near limit</b>':''}</div>${bar(used/num(v)*100,'pink')}`}
 h+='</div></div>';return h};

function setDay(k,v){commit(()=>{day(UI.date)[k]=v})}
ACT.hNum=(d,el)=>{let v=el.value.trim();if(v===''){setDay(d.k,undefined);return}const n=num(v);if(!/^[\d,]*\.?\d+$/.test(v)||n<0||n>num(d.max)){toast('Enter a number between 0 and '+num(d.max).toLocaleString('en-IN'));el.value=peekDay(UI.date)[d.k]??'';return}setDay(d.k,n)};
ACT.hSet=d=>{const x=peekDay(UI.date);setDay(d.k,x[d.k]===d.v?undefined:d.v)};
ACT.hInc=d=>{const x=peekDay(UI.date);setDay(d.k,Math.max(0,Math.min(30,num(x[d.k])+num(d.n))))};
ACT.water=d=>{const x=peekDay(UI.date);const n=num(d.n);setDay('water',num(x.water)===n?n-1:n)};
ACT.meal=d=>commit(()=>{const m=day(UI.date).meals;m[d.k]=!m[d.k]});
ACT.hTime=(d,el)=>setDay(d.k,el.value||undefined);
ACT.bowel=d=>commit(()=>{const b=day(UI.date).bowel;const v=d.v==='1';b.went=b.went===v?null:v;if(!b.went){b.kind='';}});
ACT.bowelKind=d=>commit(()=>{const b=day(UI.date).bowel;b.kind=b.kind===d.v?'':d.v});
ACT.bowelNote=(d,el)=>commit(()=>{day(UI.date).bowel.note=el.value.trim()});
ACT.unToggle=()=>{UI.unOpen=!UI.unOpen;rerender()};
ACT.unSet=d=>commit(()=>{const u=day(UI.date).un;u[d.k]=!u[d.k]});
ACT.unNote=(d,el)=>commit(()=>{day(UI.date).un.painNote=el.value.trim()});
ACT.via=d=>{UI.via=d.v;UI.viaAcct=null;rerender()};
ACT.viaAcct=d=>{UI.viaAcct=d.v;rerender()};
ACT.noSpend=()=>commit(()=>{const x=day(UI.date);x.noSpend=!x.noSpend});
ACT.addSpend=()=>{const item=$('#spItem').value.trim(),a=$('#spAmt').value.trim(),er=$('#spErr');
 if(!item){er.textContent='Enter what you spent on first';return}
 if(!a||!/^[\d,]*\.?\d+$/.test(a)||num(a)<=0){er.textContent='Enter the amount as a number';return}
 if(num(a)>1000000){er.textContent='That amount looks too big. Check it.';return}
 if(UI.via==='card'&&!UI.viaAcct&&S.finance.cards.length){er.textContent='Pick which card';return}
 if(UI.via==='upi'&&!UI.viaAcct&&S.finance.banks.length){er.textContent='Pick which bank';return}
 const sp={id:uid(),item,amt:num(a),via:UI.via,acct:UI.viaAcct||null};
 UI.spItem='';UI.spAmt='';commit(()=>{const x=day(UI.date);x.spend.push(sp);x.noSpend=false;applySpend(sp,1)},'Saved '+item+' '+inr(sp.amt))};
AFTER.health=()=>{const a=$('#spItem'),b=$('#spAmt');if(a)a.addEventListener('input',()=>{UI.spItem=a.value;$('#spErr').textContent=''});if(b)b.addEventListener('input',()=>{UI.spAmt=b.value;$('#spErr').textContent=''})};
ACT.delSpend=d=>{const x=day(UI.date);const sp=x.spend.find(s=>s.id===d.id);if(!sp)return;commit(()=>{x.spend=x.spend.filter(s=>s.id!==d.id);applySpend(sp,-1)},'Deleted '+sp.item)};
