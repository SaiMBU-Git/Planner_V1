/* ---------- Settings ---------- */
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
ROUTES.prefs=()=>{const P=S.profile,T=S.targets;const used=(()=>{try{return Math.round((localStorage.getItem(KEY)||'').length/1024)}catch(e){return 0}})();
 let h=`<div class="top"><div class="title">Settings</div></div><div class="cols">`;
 h+=`<div class="c"><div class="h"><span>${ic('user')}Profile</span></div><div class="f">Nickname only. No real name, date of birth or ID numbers are stored.</div>
 <label class="fl">Nickname</label><input type="text" value="${esc(P.nick)}" data-c="prof" data-k="nick" placeholder="What should the app call you?">
 <label class="fl">City (for weather)</label><input type="text" value="${esc(P.city)}" data-c="prof" data-k="city" placeholder="Bengaluru">
 <label class="fl">Zodiac sign (for the daily horoscope, just for fun)</label><select data-c="prof" data-k="sign"><option value="">None</option>${SIGNS.map(s=>`<option ${P.sign===s?'selected':''}>${s}</option>`).join('')}</select></div>`;
 h+=`<div class="c"><div class="h"><span>${ic('palette')}Look</span></div><div class="m">Theme</div><button class="chip ${P.theme!=='night'?'on':''}" data-a="theme" data-v="day">${ic('sun')} Day</button><button class="chip ${P.theme==='night'?'on':''}" data-a="theme" data-v="night">${ic('moon')} Night</button>
 <div class="m" style="margin-top:10px">Text size</div>${[[15,'Small'],[17,'Normal'],[19,'Large'],[21,'Extra large']].map(([v,l])=>`<button class="chip ${num(P.fs||17)===v?'on':''}" data-a="fs" data-v="${v}">${l}</button>`).join('')}</div>`;
 h+=`<div class="c"><div class="h"><span>${ic('target-arrow')}Targets</span></div><div class="f">You can also change these in the weekly check-in.</div><div class="g2"><div><label class="fl">Steps</label><input type="text" inputmode="numeric" value="${T.steps}" data-c="setTarget" data-k="steps" data-max="50000"></div><div><label class="fl">Water glasses</label><input type="text" inputmode="numeric" value="${T.water}" data-c="setTarget" data-k="water" data-max="30"></div><div><label class="fl">Exercise minutes</label><input type="text" inputmode="numeric" value="${T.exMin}" data-c="setTarget" data-k="exMin" data-max="600"></div></div><button class="link" data-a="editBudgets">${ic('wallet')} Monthly spending budgets</button>${S.cats.list.length?`<div class="m" style="margin-top:6px">Categories: ${S.cats.list.map(esc).join(', ')}</div>`:''}</div>`;
 h+=`<div class="c"><div class="h"><span>${ic('database')}Your data</span></div><div class="banner">This version saves data only in this browser on this device (${used} KB). Clearing browser data deletes it. Export a backup often.</div>
 <button class="btn pri full" data-a="exportAll">${ic('download')} Export backup (.json)</button>
 <label class="btn full" style="margin-top:8px;cursor:pointer">${ic('upload')} Import backup<input type="file" accept=".json,application/json" data-c="importAll" hidden></label>
 <button class="btn full" style="margin-top:8px" data-a="exportCsv">${ic('table')} Export trackers as spreadsheet (.csv)</button>
 <button class="btn danger full" style="margin-top:16px" data-a="wipe">${ic('trash')} Delete all data</button></div>`;
 h+=`<div class="c"><div class="h"><span>${ic('info-circle')}About this version</span></div><div class="m">Planner v0.1 · build ${BUILD}. Local-only: no login, no sync, no notifications yet. Stock, fund and gold prices are typed in by hand. Insurance unlock is a simple confirm (fingerprint comes later). Voice typing needs Chrome.</div></div>`;
 return h+'</div>'};
ACT.prof=(d,el)=>{commit(()=>{S.profile[d.k]=el.value.trim()},'Saved');if(d.k==='city'){liveStarted=false;LIVE.wx=null}if(d.k==='sign'){liveStarted=false;LIVE.hs=null}};
ACT.theme=d=>commit(()=>{S.profile.theme=d.v});
ACT.fs=d=>commit(()=>{S.profile.fs=num(d.v)});
ACT.exportAll=()=>{download('planner-backup-'+today()+'.json',JSON.stringify(S,null,1),'application/json');toast('Backup downloaded')};
ACT.importAll=(d,el)=>{const f=el.files&&el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(String(r.result));if(!j||typeof j!=='object'||!j.days||!j.finance)throw 0;
 ask('Replace everything here with the backup from this file?','Replace',()=>{const prev=JSON.stringify(S);S=normalize(j);persist();render();toast('Backup restored',()=>{S=JSON.parse(prev);persist();render()})})}catch(e){toast('That is not a planner backup file')}};r.readAsText(f)};
ACT.exportCsv=()=>{const rows=[['date','steps','exercise_type','exercise_min','exercise_km','water','fruits','juice','milk','breakfast','lunch','snacks','dinner','bed','wake','sleep_hours','bowel','bowel_kind','spent_total','logged']];
 for(const d of Object.keys(S.days).sort()){const x=S.days[d];rows.push([d,x.steps??'',x.exType||'',x.exMin??'',x.exKm??'',x.water||0,x.fruits||0,x.juice||0,x.milk||0,x.meals.b?1:0,x.meals.l?1:0,x.meals.s?1:0,x.meals.d?1:0,x.bed||'',x.wake||'',sleepMins(x)?(sleepMins(x)/60).toFixed(2):'',x.bowel.went==null?'':x.bowel.went?'went':'no',x.bowel.kind||'',(x.spend||[]).reduce((a,s)=>a+num(s.amt),0),x.log?1:0])}
 const sp=[['date','item','category','amount','paid_via']];for(const d of Object.keys(S.days).sort())for(const s of S.days[d].spend||[])sp.push([d,s.item,catOf(s.item),s.amt,acctName(s.via,s.acct)]);
 const csv=a=>a.map(r=>r.map(v=>{v=String(v);return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n');
 download('planner-health-'+today()+'.csv',csv(rows),'text/csv');setTimeout(()=>download('planner-spending-'+today()+'.csv',csv(sp),'text/csv'),400);toast('Two spreadsheets downloaded')};
ACT.wipe=()=>ask('Delete ALL planner data here? Export a backup first if you want to keep it.','Continue',()=>setTimeout(()=>ask('Really delete everything? This cannot be undone.','Delete everything',()=>{S=blank();persist();UI.date=today();render();toast('All data deleted')},1),150),1);

/* ---------- start ---------- */
load();
if(!location.hash)location.hash='home';
render();
// keep "today" fresh if the app stays open past midnight
let _lastDay=today();setInterval(()=>{if(today()!==_lastDay){if(UI.date===_lastDay)UI.date=today();_lastDay=today();rerender()}},60000);
