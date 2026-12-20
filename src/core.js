'use strict';
/* ---------- store ---------- */
const KEY='app2_planner_v1';
function blank(){return{v:1,
 profile:{nick:'',city:'',sign:'',theme:'day',fs:17},
 targets:{steps:10000,water:8,exMin:30,budgets:{}},
 days:{},
 finance:{cash:0,banks:[],brokers:[],mf:[],gold:[],fds:[],rds:[],cards:[],mandates:[],insurance:[]},
 moves:[],
 pay:{docs:[],mobiles:[],wifi:[],rent:{},hostel:{},income:[],fees:[],events:[]},
 projects:[],deadlines:[],
 lib:{quotes:[],people:[],ideas:[],places:[],diary:{},books:[]},
 cats:{map:{},list:[]},
 body:[],
 checkin:{step:0,started:''},
 reports:[]}}
let S;
function normalize(j){const s=Object.assign(blank(),j);const b=blank();for(const k of Object.keys(b)){if(typeof b[k]==='object'&&!Array.isArray(b[k])&&s[k]&&typeof s[k]==='object')s[k]=Object.assign(b[k],s[k])}return s}
function load(){try{const raw=localStorage.getItem(KEY);S=raw?normalize(JSON.parse(raw)):blank()}catch(e){S=blank()}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Could not save. Storage may be full or blocked.')}}
let undoStack=null;
function commit(fn,msg){const prev=JSON.stringify(S);fn();persist();render();if(msg)toast(msg,()=>{S=JSON.parse(prev);persist();render();toast('Undone')})}

/* ---------- utils ---------- */
const $=(s,r=document)=>r.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(String(v).replace(/,/g,''));return isFinite(n)?n:0};
const inr=n=>'₹ '+Math.round(num(n)).toLocaleString('en-IN');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const diffDays=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtD=s=>{if(!s)return'';const d=new Date(s+'T12:00:00');return DOW[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]};
const fmtDY=s=>{if(!s)return'';const d=new Date(s+'T12:00:00');return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()};
const relDue=s=>{const n=diffDays(s,today());if(n<0)return Math.abs(n)+' day'+(n===-1?'':'s')+' overdue';if(n===0)return'today';if(n===1)return'tomorrow';if(n<7)return DOW[new Date(s+'T12:00:00').getDay()];return'in '+n+' days'};
const monthsLeft=s=>{const n=diffDays(s,today());if(n<0)return'overdue';const m=Math.floor(n/30.4);return m>=1?m+' month'+(m>1?'s':'')+' left':n+' days left'};
function day(d){if(!S.days[d])S.days[d]={meals:{},un:{},bowel:{},spend:[],water:0,fruits:0,juice:0,milk:0};const x=S.days[d];x.meals=x.meals||{};x.un=x.un||{};x.bowel=x.bowel||{};x.spend=x.spend||[];return x}
function peekDay(d){return S.days[d]||{meals:{},un:{},bowel:{},spend:[]}}
function download(name,text,type='text/plain'){if(ART){if(DL){DL.save({filename:name,data:text}).then(()=>toast('Saved '+name),()=>showText(name,text))}else showText(name,text);return}const blob=new Blob([text],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function copyText(t){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>fallbackCopy(t))}else fallbackCopy(t)}
function fallbackCopy(t){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Copied')}catch(e){toast('Copy not allowed here')}ta.remove()}
function bar(p,cls=''){p=Math.max(0,Math.min(100,p||0));return`<div class="b ${cls}"><div style="width:${p}%"></div></div>`}
function ic(n){return`<i class="ti ti-${n}" aria-hidden="true"></i>`}

/* ---------- toast ---------- */
let toastT;
function toast(msg,undo){let t=$('.toast');if(t)t.remove();t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${esc(msg)}</span>`+(undo?'<button>Undo</button>':'');document.body.appendChild(t);if(undo)t.querySelector('button').onclick=()=>{t.remove();undo()};clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),undo?5000:2200)}

/* ---------- form sheet ---------- */
// fields: {k,label,type:text|number|date|time|select|textarea|chips,options:[[v,l]],value,ph,req,min,max,list}
function openForm({title,fields,save,del,saveLabel='Save',note}){
 closeSheet();const bg=document.createElement('div');bg.className='sheetbg';
 let html=`<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="r" style="margin-bottom:6px"><div class="title" style="font-size:1.2rem">${esc(title)}</div><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>`;
 if(note)html+=`<div class="m" style="margin-bottom:6px">${note}</div>`;
 html+='<form novalidate>';
 for(const f of fields){const v=f.value??'';const id='f_'+f.k;
  html+=`<label class="fl" for="${id}">${esc(f.label)}${f.req?'':' <span class="f">(optional)</span>'}</label>`;
  if(f.type==='select'){html+=`<select id="${id}" name="${f.k}">`+f.options.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`).join('')+'</select>'}
  else if(f.type==='textarea'){html+=`<textarea id="${id}" name="${f.k}" rows="${f.rows||4}" placeholder="${esc(f.ph||'')}">${esc(v)}</textarea>`}
  else if(f.type==='chips'){html+=`<div data-chips="${f.k}">`+f.options.map(([a,b])=>`<button type="button" class="chip ${String(a)===String(v)?'on':''}" data-v="${esc(a)}">${esc(b)}</button>`).join('')+`</div><input type="hidden" name="${f.k}" value="${esc(v)}">`}
  else{const t=f.type==='number'?'text':f.type||'text';html+=`<input id="${id}" name="${f.k}" type="${t}" ${f.type==='number'?'inputmode="decimal"':''} value="${esc(v)}" placeholder="${esc(f.ph||'')}" ${f.list?`list="dl_${f.k}"`:''}>`;if(f.list)html+=`<datalist id="dl_${f.k}">${f.list.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`}
  html+=`<div class="err" data-err="${f.k}"></div>`}
 html+=`<div class="row" style="margin-top:16px">${del?'<button type="button" class="btn danger" data-del>'+ic('trash')+' Delete</button>':''}<button type="submit" class="btn pri" style="flex:1">${esc(saveLabel)}</button></div></form></div>`;
 bg.innerHTML=html;document.body.appendChild(bg);
 bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-x]'))closeSheet();const ch=e.target.closest('[data-chips] .chip');if(ch){const w=ch.parentElement;w.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));ch.classList.add('on');w.nextElementSibling.value=ch.dataset.v}});
 const form=bg.querySelector('form');
 form.addEventListener('input',e=>{const n=e.target.name;if(n){const er=form.querySelector(`[data-err="${n}"]`);if(er)er.textContent=''}});
 if(del)bg.querySelector('[data-del]').onclick=()=>{const b=bg.querySelector('[data-del]');if(b.dataset.sure){closeSheet();del()}else{b.dataset.sure=1;b.innerHTML=ic('trash')+' Tap again to delete'}};
 form.onsubmit=e=>{e.preventDefault();const out={};let ok=true;
  for(const f of fields){let v=(form.elements[f.k]||{}).value??'';v=String(v).trim();const er=form.querySelector(`[data-err="${f.k}"]`);
   if(f.req&&v===''){er.textContent='Enter '+f.label.toLowerCase()+' first';ok=false;continue}
   if(f.type==='number'&&v!==''){const n=num(v);if(!/^-?[\d,]*\.?\d+$/.test(v.replace(/\s/g,''))){er.textContent='Numbers only';ok=false;continue}if(f.min!=null&&n<f.min){er.textContent='Must be at least '+f.min;ok=false;continue}if(f.max!=null&&n>f.max){er.textContent='Must be at most '+f.max;ok=false;continue}v=n}
   out[f.k]=v}
  if(!ok)return;const res=save(out);if(res===false)return;closeSheet()};
 setTimeout(()=>{const first=form.querySelector('input:not([type=hidden]),textarea,select');if(first&&window.innerWidth>900)first.focus()},50)}
function closeSheet(){document.querySelectorAll('.sheetbg').forEach(x=>x.remove())}
function ask(msg,yes,onYes,danger){closeSheet();const bg=document.createElement('div');bg.className='sheetbg';bg.innerHTML=`<div class="sheet" role="alertdialog"><div style="font-size:1.05rem;margin-bottom:14px">${esc(msg)}</div><div class="row"><button class="btn" data-no style="flex:1">Cancel</button><button class="btn ${danger?'danger':'pri'}" data-yes style="flex:1">${esc(yes)}</button></div></div>`;document.body.appendChild(bg);bg.onclick=e=>{if(e.target===bg||e.target.closest('[data-no]'))closeSheet();if(e.target.closest('[data-yes]')){closeSheet();onYes()}}}
const ART=!!(window.claude&&typeof window.claude.use==='function');
let DL=null,DICT=null;
if(ART){try{window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{});window.claude.use('dictation').then(x=>{DICT=x;if(route().name==='log')rerender()}).catch(()=>{})}catch(e){}}
function showText(name,text){openForm({title:'Copy this file',note:'Downloads are not available here. Copy the text and paste it where you need it (your AI, or a notes file named '+esc(name)+').',fields:[{k:'t',label:name,type:'textarea',rows:12,value:text}],saveLabel:'Copy text',save:()=>{copyText(text);return false}})}

/* ---------- router ---------- */
const UI={date:today(),unOpen:false,libTab:'quotes',moneyTab:'finance',open:{},sumFrom:'',sumTo:'',sumPreset:'lastweek',sumInc:{health:1,spending:1,projects:1,payments:1,log:0},hostelYear:new Date().getFullYear(),rec:false,importPreview:null};
const ROUTES={};
function route(){const h=location.hash.replace('#','')||'home';const i=h.indexOf('-');return i<0?{name:h,arg:''}:{name:h.slice(0,i),arg:h.slice(i+1)}}
const NAV=[['home','home','Home'],['health','heart','Health'],['log','notebook','Log'],['projects','target','Projects'],['money','coin-rupee','Money']];
const SIDE=NAV.concat([['checkin','calendar-check','Weekly check-in'],['summary','chart-pie','Summary'],['prefs','settings','Settings']]);
function render(){const {name,arg}=route();const view=ROUTES[name]||ROUTES.home;let html;
 try{html=view(arg)}catch(e){console.error(e);html=`<div class="c"><b>Something went wrong on this screen.</b><div class="m">${esc(e.message)}</div><div class="m">Your data is safe. Try Export backup in Settings.</div></div>`}
 const sy=window.scrollY;const app=$('#app');app.innerHTML=html;
 const top=name.split('/')[0];
 $('#nav').innerHTML=NAV.map(([k,i,l])=>`<a href="#${k}" class="${top===k||(k==='projects'&&top==='project')?'on':''}">${ic(i)}<span>${l}</span></a>`).join('');
 $('#side').innerHTML=`<div class="title" style="font-size:1.2rem;padding:4px 12px 14px">Planner</div>`+SIDE.map(([k,i,l])=>`<a href="#${k}" class="${top===k||(k==='projects'&&top==='project')?'on':''}">${ic(i)}<span>${l}</span></a>`).join('');
 document.documentElement.dataset.theme=S.profile.theme==='night'?'night':'day';
 document.documentElement.style.setProperty('--fs',(S.profile.fs||17)+'px');
 if(render.keepScroll){window.scrollTo(0,sy);render.keepScroll=false}
 if(AFTER[name])AFTER[name]()}
const AFTER={};
let lastRoute='';
window.addEventListener('hashchange',()=>{closeSheet();render();window.scrollTo(0,0)});
// keep scroll for in-page re-renders
const _commit=commit;
commit=function(fn,msg){render.keepScroll=true;_commit(fn,msg)};
function rerender(){render.keepScroll=true;render()}

/* ---------- global click delegation ---------- */
const ACT={};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();f(el.dataset,el,e)}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(!el)return;const f=ACT[el.dataset.c];if(f)f(el.dataset,el,e)});

function dateBar(){const t=today();const opts=[[addDays(t,-1),'Yesterday'],[t,'Today'],[addDays(t,1),'Tomorrow']];
 return`<div class="row" style="margin:0 4px 10px">${opts.map(([d,l])=>`<button class="chip ${UI.date===d?'on':''}" data-a="setDate" data-d="${d}">${l}</button>`).join('')}<input type="date" value="${UI.date}" data-c="pickDate" style="width:auto;flex:1;min-width:140px" aria-label="Pick a date"></div>`}
ACT.setDate=d=>{UI.date=d.d;rerender()};
ACT.pickDate=(d,el)=>{if(el.value){UI.date=el.value;rerender()}};
