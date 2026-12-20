/* ---------- Summaries ---------- */
function rangeFor(preset){const t=today(),d=new Date();
 if(preset==='lastweek')return[addDays(t,-6),t];
 if(preset==='lastmonth'){const a=new Date(d.getFullYear(),d.getMonth()-1,1),b=new Date(d.getFullYear(),d.getMonth(),0);return[iso(a),iso(b)]}
 if(preset==='thismonth')return[t.slice(0,8)+'01',t];
 if(preset==='year')return[t.slice(0,4)+'-01-01',t];
 return[UI.sumFrom||addDays(t,-6),UI.sumTo||t]}
function stats(from,to){const days=[];for(let d=from;d<=to;d=addDays(d,1))days.push(d);const n=days.length;
 let steps=0,stepDays=0,sleep=0,sleepDays=0,waterHit=0,exMin=0,logged=0,spend=0,meals=0,bowelDays=0;const cat={},via={cash:0,upi:0,card:0};const stepSeries=[];
 for(const d of days){const x=S.days[d];stepSeries.push(x?num(x.steps):0);if(!x)continue;if(num(x.steps)>0){steps+=num(x.steps);stepDays++}const sm=sleepMins(x);if(sm){sleep+=sm;sleepDays++}if(num(x.water)>=num(S.targets.water))waterHit++;exMin+=num(x.exMin);if(x.log&&x.log.trim())logged++;meals+=Object.values(x.meals||{}).filter(Boolean).length;if(x.bowel&&x.bowel.went!=null)bowelDays++;
  for(const s of x.spend||[]){spend+=num(s.amt);const c=catOf(s.item);cat[c]=(cat[c]||0)+num(s.amt);via[s.via]=(via[s.via]||0)+num(s.amt)}}
 let tasksDone=0;for(const p of S.projects)for(const m of p.milestones)for(const k of m.tasks)if(k.done&&k.doneAt&&k.doneAt>=from&&k.doneAt<=to)tasksDone++;
 for(const k of S.deadlines)if(k.done)0;
 const inn=S.pay.income.filter(x=>x.date>=from&&x.date<=to).reduce((a,x)=>a+num(x.amt),0);
 const fees=S.pay.fees.filter(x=>x.date>=from&&x.date<=to).reduce((a,x)=>a+num(x.amt),0);
 let hostelPaid=0;for(const v of Object.values(S.pay.hostel))if(v.paid&&v.paidOn>=from&&v.paidOn<=to)hostelPaid+=num(v.hostel)+num(v.mess);
 const ev=S.pay.events.filter(e=>(e.date||'')>=from&&(e.date||'')<=to).map(e=>({name:e.name,tot:(e.lines||[]).reduce((a,l)=>a+num(l.amt),0),reimb:num(e.reimb),got:e.reimbGot}));
 const bodyIn=S.body.filter(b=>b.date>=from&&b.date<=to&&b.weight);
 let un={vomit:0,fever:0,pain:0,release:0};for(const d of days){const x=S.days[d];if(x&&x.un)for(const k in un)if(x.un[k])un[k]++}
 return{n,from,to,stepsAvg:stepDays?Math.round(steps/stepDays):0,stepDays,sleepAvg:sleepDays?Math.round(sleep/sleepDays):0,waterHit,exMin,logged,spend,cat,via,tasksDone,inn,fees,hostelPaid,ev,meals,bowelDays,bodyIn,stepSeries,days,un}}
function pie(cat){const e=Object.entries(cat).sort((a,b)=>b[1]-a[1]);const tot=e.reduce((a,x)=>a+x[1],0);if(!tot)return'<div class="m">No spending in this period</div>';
 const cols=['#7C6CD8','#E58FB0','#5DCAA5','#EF9F27','#378ADD','#A99CF0','#D85A30','#97C459','#878787'];let a=0,paths='';
 e.forEach(([c,v],i)=>{const f=v/tot;if(f>=0.9999){paths+=`<circle cx="60" cy="60" r="56" fill="${cols[i%9]}"/>`;return}const a2=a+f*2*Math.PI;const x1=60+56*Math.sin(a),y1=60-56*Math.cos(a),x2=60+56*Math.sin(a2),y2=60-56*Math.cos(a2);paths+=`<path d="M60 60 L${x1.toFixed(2)} ${y1.toFixed(2)} A56 56 0 ${f>0.5?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${cols[i%9]}"/>`;a=a2});
 return`<div class="row" style="align-items:center;flex-wrap:nowrap"><svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Spending by category">${paths}</svg><div style="flex:1;font-size:.85rem">${e.map(([c,v],i)=>`<div class="kv" style="padding:2px 0"><span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${cols[i%9]};margin-right:6px"></span>${esc(c)}</span><span>${inr(v)} · ${Math.round(v/tot*100)}%</span></div>`).join('')}</div></div>`}
function stepBars(series,days){const max=Math.max(...series,num(S.targets.steps),1);const w=Math.max(4,Math.floor(300/series.length)-2);
 return`<svg viewBox="0 0 ${series.length*(w+2)} 80" width="100%" height="80" preserveAspectRatio="none" role="img" aria-label="Steps per day">${series.map((v,i)=>`<rect x="${i*(w+2)}" y="${80-v/max*76}" width="${w}" height="${v/max*76}" rx="2" fill="${v>=num(S.targets.steps)?'#7C6CD8':'#B9AFEE'}"/>`).join('')}<line x1="0" x2="${series.length*(w+2)}" y1="${80-num(S.targets.steps)/max*76}" y2="${80-num(S.targets.steps)/max*76}" stroke="#E58FB0" stroke-dasharray="3 3"/></svg>`}
function tile(l,v,cls='tp'){return`<div class="t ${cls}" style="cursor:default">${l}<br><b style="font-size:1.1rem;font-weight:600">${v}</b></div>`}
function summaryBody(s,inc){const prevTo=addDays(s.from,-1),prevFrom=addDays(prevTo,-(s.n-1));const p=stats(prevFrom,prevTo);
 const pct=(a,b)=>b?Math.round((a-b)/b*100):null;const cmp=[];const ps=pct(s.stepsAvg,p.stepsAvg),pp=pct(s.spend,p.spend);if(ps!=null)cmp.push('steps '+(ps>=0?'+':'')+ps+'%');if(pp!=null)cmp.push('spending '+(pp>=0?'+':'')+pp+'%');
 let h='';
 if(inc.health){h+=`<div class="c"><div class="h"><span>${ic('heart')}Health</span></div><div class="g2">${tile('Steps avg',s.stepsAvg.toLocaleString('en-IN'))}${tile('Sleep avg',s.sleepAvg?hm(s.sleepAvg):'–')}${tile('Water target hit',s.waterHit+' of '+s.n+' days')}${tile('Exercise',s.exMin+' min')}${tile('Meals logged',s.meals)}${tile('Bowel tracked',s.bowelDays+' days')}</div><div class="m" style="margin:10px 0 4px">Steps per day</div>${stepBars(s.stepSeries,s.days)}${s.bodyIn.length?`<div class="m" style="margin-top:6px">Weight: ${s.bodyIn.map(b=>b.weight+' kg ('+fmtD(b.date)+')').join(' → ')}</div>`:''}</div>`}
 if(inc.spending){h+=`<div class="c"><div class="h"><span>${ic('wallet')}Spending</span><span>${inr(s.spend)}</span></div>${pie(s.cat)}<div class="m" style="margin-top:8px">Cash ${inr(s.via.cash)} · UPI ${inr(s.via.upi)} · Card ${inr(s.via.card)}</div>${cmp.length?`<div class="m" style="margin-top:4px">vs previous ${s.n} days: ${cmp.join(', ')}</div>`:''}</div>`}
 if(inc.projects){h+=`<div class="c"><div class="h"><span>${ic('target')}Projects</span><span>${s.tasksDone} tasks done</span></div>${S.projects.filter(x=>!x.archived).map(pr=>{const st=projStats(pr);return`<div class="kv"><span>${esc(pr.name)}</span><span>${st.p}%</span></div>`}).join('')||'<div class="m">No projects</div>'}</div>`}
 if(inc.payments){h+=`<div class="c"><div class="h"><span>${ic('receipt')}Money in and big payments</span></div><div class="kv"><span>Money in</span><span>${inr(s.inn)}</span></div><div class="kv"><span>Hostel paid</span><span>${inr(s.hostelPaid)}</span></div><div class="kv"><span>Fees paid</span><span>${inr(s.fees)}</span></div>${s.ev.map(e=>`<div class="kv"><span>${esc(e.name)}</span><span>${inr(e.tot)}${e.reimb?' · '+inr(e.reimb)+(e.got?' back':' pending'):''}</span></div>`).join('')}<div class="kv"><span>Total worth now</span><span>${inr(netWorth().total)}</span></div></div>`}
 if(inc.log){h+=`<div class="c"><div class="h"><span>${ic('notebook')}Daily log</span><span>${s.logged} of ${s.n} days</span></div>${s.days.filter(d=>S.lib.diary[d]||(S.days[d]&&S.days[d].log)).slice(-14).map(d=>`<div style="margin-bottom:6px"><div class="m">${fmtD(d)}</div><div style="font-size:.88rem">${esc((S.lib.diary[d]||S.days[d].log).slice(0,400))}</div></div>`).join('')}</div>`}
 if(inc.private){const u=s.un;h+=`<div class="c"><div class="h"><span>${ic('lock')}Private (Unnatural)</span></div><div class="kv"><span>Vomiting</span><span>${u.vomit} days</span></div><div class="kv"><span>Fever</span><span>${u.fever} days</span></div><div class="kv"><span>Abnormal pain</span><span>${u.pain} days</span></div><div class="kv"><span>Release</span><span>${u.release} days</span></div></div>`}
 return h}
ROUTES.summary=()=>{const[from,to]=rangeFor(UI.sumPreset);const s=stats(from,to);const inc=UI.sumInc;
 let h=`<div class="top"><div><div class="title">Summary</div><div class="m">Make a report for any period</div></div></div><div class="cols"><div class="c"><div class="m" style="margin-bottom:4px">Period</div>${[['lastweek','Last 7 days'],['lastmonth','Last month'],['thismonth','This month'],['year','This year'],['custom','Custom dates']].map(([k,l])=>`<button class="chip ${UI.sumPreset===k?'on':''}" data-a="sumP" data-k="${k}">${l}</button>`).join('')}
 <div class="g2" style="margin-top:8px"><input type="date" value="${from}" data-c="sumFrom" aria-label="From"><input type="date" value="${to}" data-c="sumTo" aria-label="To"></div>
 <div class="m" style="margin:10px 0 4px">Include</div>${[['health','Health'],['spending','Spending'],['projects','Projects'],['payments','Payments'],['log','Daily log'],['private','Private']].map(([k,l])=>`<button class="chip ${inc[k]?'on':''}" data-a="sumInc" data-k="${k}">${inc[k]?ic('check'):''} ${l}</button>`).join('')}
 <button class="btn pri full" style="margin-top:12px" data-a="makePdf">${ic('file-type-pdf')} Make PDF</button><div class="f" style="margin-top:4px">Opens your browser's print window. Choose "Save as PDF".</div></div>`;
 h+=`<div class="m" style="margin:4px 4px 8px">Preview · ${fmtD(from)} – ${fmtD(to)}</div>`+summaryBody(s,inc);
 if(S.reports.length)h+=`<div class="c"><div class="h"><span>${ic('history')}Past reports</span></div>${S.reports.slice(-8).reverse().map(r=>`<button class="cnt" style="width:100%;background:none;border:0;color:inherit;cursor:pointer" data-a="sumOpen" data-f="${r.from}" data-t="${r.to}"><span>${fmtD(r.from)} – ${fmtD(r.to)}</span><span class="m">made ${fmtD(r.made)} ${ic('chevron-right')}</span></button>`).join('')}</div>`;
 return h+'</div>'};
ACT.sumP=d=>{UI.sumPreset=d.k;if(d.k==='custom'){const[f,t]=rangeFor('lastweek');UI.sumFrom=UI.sumFrom||f;UI.sumTo=UI.sumTo||t}rerender()};
ACT.sumFrom=(d,el)=>{UI.sumPreset='custom';UI.sumFrom=el.value;if(UI.sumTo&&UI.sumFrom>UI.sumTo)UI.sumTo=UI.sumFrom;rerender()};
ACT.sumTo=(d,el)=>{UI.sumPreset='custom';UI.sumTo=el.value;if(UI.sumFrom&&UI.sumTo<UI.sumFrom)UI.sumFrom=UI.sumTo;rerender()};
ACT.sumInc=d=>{UI.sumInc[d.k]=!UI.sumInc[d.k];rerender()};
ACT.sumOpen=d=>{UI.sumPreset='custom';UI.sumFrom=d.f;UI.sumTo=d.t;rerender();window.scrollTo(0,0)};
ACT.makePdf=()=>{const[from,to]=rangeFor(UI.sumPreset);const s=stats(from,to);const pr=$('#print');
 pr.innerHTML=`<h1 style="font-size:20px;margin:0 0 4px">Planner summary</h1><div style="color:#555;margin-bottom:12px">${fmtDY(from)} – ${fmtDY(to)} · made ${fmtDY(today())}${S.profile.nick?' · '+esc(S.profile.nick):''}</div>`+summaryBody(s,UI.sumInc);
 if(!S.reports.some(r=>r.from===from&&r.to===to)){S.reports.push({from,to,made:today()});persist()}
 if(ART){toast('PDF works in the desktop HTML file. This preview shows the same report.');return}setTimeout(()=>{window.print()},100)};

function weekSummaryHTML(from,to){const s=stats(from,to);let tasks=0;return`<div class="g2">${tile('Steps avg',s.stepsAvg.toLocaleString('en-IN'))}${tile('Sleep avg',s.sleepAvg?hm(s.sleepAvg):'–')}${tile('Water target hit',s.waterHit+' of 7 days')}${tile('Spent',inr(s.spend),'td')}${tile('Tasks done',s.tasksDone)}${tile('Days logged',s.logged+' of 7')}</div><div style="margin-top:10px">${pie(s.cat)}</div><button class="link" data-a="go" data-h="summary">${ic('file-type-pdf')} Make a PDF of this week</button>`}
