/* ---------- live data: weather + horoscope (cached per day, outside main data) ---------- */
const LIVE={wx:null,hs:null};
const WX={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Snow',73:'Snow',75:'Snow',80:'Showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm',99:'Thunderstorm'};
function cacheGet(k){try{const o=JSON.parse(localStorage.getItem('app2_cache_'+k)||'null');return o&&o.day===today()?o:null}catch(e){return null}}
function cacheSet(k,o){try{o.day=today();localStorage.setItem('app2_cache_'+k,JSON.stringify(o))}catch(e){}}
async function loadWeather(force){const city=S.profile.city;if(!city)return;
 const c=cacheGet('wx');if(c&&c.city===city&&!force){LIVE.wx=c;return}
 try{const g=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(city))).json();
  if(!g.results||!g.results.length){LIVE.wx={err:'City not found'};return}
  const p=g.results[0];const w=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code&daily=precipitation_probability_max&forecast_days=1&timezone=auto`)).json();
  LIVE.wx={city,name:p.name,t:Math.round(w.current.temperature_2m),code:w.current.weather_code,rain:w.daily&&w.daily.precipitation_probability_max?w.daily.precipitation_probability_max[0]:null,at:new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})};cacheSet('wx',LIVE.wx)}
 catch(e){LIVE.wx={err:'Weather unavailable offline'}}}
async function loadHoroscope(){const s=S.profile.sign;if(!s)return;const c=cacheGet('hs');if(c&&c.sign===s){LIVE.hs=c;return}
 const urls=[`https://freehoroscopeapi.com/api/v1/get-horoscope/daily?sign=${s.toLowerCase()}`];
 for(const u of urls){try{const r=await fetch(u);if(!r.ok)continue;const j=await r.json();const txt=(j.data&&(j.data.horoscope_data||j.data.horoscope||j.data.text))||j.horoscope||'';if(txt){LIVE.hs={sign:s,text:String(txt)};cacheSet('hs',LIVE.hs);return}}catch(e){}}
 LIVE.hs={sign:s,hide:true}}
let liveStarted=false;
function startLive(){if(liveStarted)return;liveStarted=true;Promise.all([loadWeather(),loadHoroscope()]).then(()=>{if(route().name==='home'||route().name==='')rerender()})}

/* ---------- Today list ---------- */
function allTasks(){const out=[];for(const p of S.projects){if(p.archived)continue;for(const m of p.milestones||[])for(const t of m.tasks||[])out.push({...t,pid:p.id,mid:m.id,pname:p.name})}
 for(const d of S.deadlines)out.push({...d,name:d.title,pname:'Deadline',standalone:true});return out}
function todayItems(){const t=today(),items=[];
 for(const k of allTasks()){if(k.done||!k.due)continue;const n=diffDays(k.due,t);if(n<=7)items.push({sort:n,icon:n<=2?'alarm':'square',hot:n<=2,text:k.name,right:relDue(k.due),tag:k.pname,act:k.standalone?`data-a="dlDone" data-id="${k.id}"`:`data-a="taskTick" data-p="${k.pid}" data-m="${k.mid}" data-t="${k.id}"`})}
 const P=S.pay,F=S.finance;
 for(const x of P.docs){if(!x.validUntil)continue;const n=diffDays(x.validUntil,t);if(n<=30)items.push({sort:n+0.5,icon:'id',hot:n<=7,text:x.name+' renewal',right:relDue(x.validUntil)})}
 for(const x of P.mobiles.concat(P.wifi)){const dd=x.nextDue||x.renewal;if(!dd)continue;const n=diffDays(dd,t);if(n<=7)items.push({sort:n+0.5,icon:x.renewal!==undefined?'wifi':'device-mobile',hot:n<=2,text:x.label+(x.amount?' '+inr(x.amount):''),right:relDue(dd)})}
 for(const x of F.fds){if(!x.maturity)continue;const n=diffDays(x.maturity,t);if(n>=0&&n<=30)items.push({sort:n+0.6,icon:'pig-money',hot:n<=7,text:x.bank+' FD matures',right:relDue(x.maturity)})}
 for(const x of F.insurance){if(!x.due)continue;const n=diffDays(x.due,t);if(n<=30)items.push({sort:n+0.6,icon:'shield-heart',hot:n<=7,text:x.name+' premium',right:relDue(x.due)})}
 for(const x of F.cards){if(num(x.due)>0&&x.billDate){const n=diffDays(x.billDate,t);if(n<=7)items.push({sort:n+0.6,icon:'credit-card',hot:n<=2,text:x.name+' bill '+inr(x.due),right:relDue(x.billDate)})}}
 const hd=hostelDue();if(hd>0)items.push({sort:50,icon:'home',text:'Hostel dues '+inr(hd),right:'pending'});
 items.sort((a,b)=>a.sort-b.sort);
 items.push({sort:99,icon:'bell',text:'Nightly entry',right:'10:00 pm',act:'data-a="go" data-h="health"'});
 if(new Date().getDay()===0)items.push({sort:100,icon:'calendar-check',text:'Weekly check-in',right:'today',act:'data-a="go" data-h="checkin"'});
 return items}
function hostelDue(){let s=0;for(const v of Object.values(S.pay.hostel))if(!v.paid)s+=num(v.hostel)+num(v.mess);return s}
ACT.go=d=>{location.hash=d.h};

ROUTES.home=()=>{startLive();const t=today(),x=peekDay(t),T=S.targets,nick=S.profile.nick;const hr=new Date().getHours();
 const greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 let h=`<div class="top"><div><div class="m">${greet}${nick?', '+esc(nick):''}</div><div class="title">${fmtD(t).replace(',', ',')} </div></div><div class="row" style="flex-wrap:nowrap"><button class="iconbtn" data-a="go" data-h="checkin" aria-label="Weekly check-in">${ic('calendar-check')}</button><button class="iconbtn" data-a="go" data-h="summary" aria-label="Summary">${ic('chart-pie')}</button><button class="iconbtn" data-a="go" data-h="prefs" aria-label="Settings">${ic('settings')}</button></div></div>`;
 const w=LIVE.wx,hs=LIVE.hs;
 h+=`<div class="g2" style="margin-bottom:10px">`;
 if(!S.profile.city)h+=`<button class="c t" style="margin:0;background:var(--card);color:var(--text)" data-a="go" data-h="prefs"><div class="m">${ic('cloud')} Weather</div><div style="font-size:.9rem;margin-top:4px">Add your city in Settings</div></button>`;
 else if(!w)h+=`<div class="c" style="margin:0"><div class="m">${ic('cloud')} ${esc(S.profile.city)}</div><div class="m" style="margin-top:6px">Loading weather…</div></div>`;
 else if(w.err)h+=`<div class="c" style="margin:0"><div class="m">${ic('cloud-off')} ${esc(S.profile.city)}</div><div class="m" style="margin-top:6px">${esc(w.err)}</div></div>`;
 else h+=`<div class="c" style="margin:0"><div class="m">${ic('cloud')} ${esc(w.name)}</div><div class="big">${w.t}°</div><div class="m">${WX[w.code]||''}${w.rain!=null?' · rain '+w.rain+'%':''}</div></div>`;
 if(!S.profile.sign)h+=`<button class="c t" style="margin:0;background:var(--card);color:var(--text)" data-a="go" data-h="prefs"><div class="m">${ic('stars')} Your day</div><div style="font-size:.9rem;margin-top:4px">Pick your sign in Settings</div></button>`;
 else if(!hs)h+=`<div class="c" style="margin:0"><div class="m">${ic('stars')} ${esc(S.profile.sign)}</div><div class="m" style="margin-top:6px">Loading…</div></div>`;
 else if(hs.hide)h+=`<div class="c" style="margin:0"><div class="m">${ic('stars')} ${esc(S.profile.sign)}</div><div class="m" style="margin-top:6px">Horoscope not reachable in this test version</div></div>`;
 else h+=`<div class="c" style="margin:0"><div class="m">${ic('stars')} ${esc(hs.sign)} · for fun</div><div style="font-size:.85rem;line-height:1.4;margin-top:4px;max-height:6.5em;overflow:hidden">${esc(hs.text)}</div></div>`;
 h+='</div><div class="cols">';
 const items=todayItems();
 h+=`<div class="c"><div class="h"><span>${ic('list-check')}Today</span><span class="m">${items.length} item${items.length===1?'':'s'}</span></div>`+items.map(i=>`<div class="cnt" style="font-size:.92rem;${i.act?'cursor:pointer':''}" ${i.act||''} ${i.act?'role="button"':''}><span>${ic(i.icon)} <span style="${i.hot?'color:var(--pinkText)':''}">${esc(i.text)}</span></span><span class="m" style="white-space:nowrap">${esc(i.right)}</span></div>`).join('')+'</div>';
 const sm=sleepMins(x),spT=(x.spend||[]).reduce((a,s)=>a+num(s.amt),0);
 h+=`<div class="c" data-a="go" data-h="health" role="button" style="cursor:pointer"><div class="h"><span>${ic('heart')}Daily health</span><span class="m">${healthDone(t)} of 8 done ${ic('chevron-right')}</span></div><div class="g2" style="font-size:.85rem">
 <div>Steps ${num(x.steps).toLocaleString('en-IN')}${bar(num(x.steps)/num(T.steps)*100)}</div><div>Water ${num(x.water)} of ${num(T.water)}${bar(num(x.water)/num(T.water)*100)}</div>
 <div>Sleep ${sm?hm(sm):'–'}${bar(sm/480*100)}</div><div>Spent ${inr(spT)}${bar(Math.min(100,spT/10),'pink')}</div></div></div>`;
 const act=S.projects.filter(p=>!p.archived);let tt=0,td=0;for(const p of act)for(const m of p.milestones)for(const k of m.tasks){tt++;if(k.done)td++}
 h+=`<div class="g2">`;
 h+=`<div class="c" style="margin:0;cursor:pointer" data-a="go" data-h="projects" role="button"><div class="h" style="font-size:.95rem"><span>${ic('target')}Projects</span></div><div class="m">${act.length} active</div><div style="margin-top:6px">${bar(tt?td/tt*100:0)}</div></div>`;
 h+=`<div class="c" style="margin:0;cursor:pointer" data-a="goMoney" data-t="finance" role="button"><div class="h" style="font-size:.95rem"><span>${ic('coin-rupee')}Finance</span></div><div class="m">${inr(netWorth().total)}</div>${(()=>{const f=S.finance.fds.filter(x=>x.maturity&&diffDays(x.maturity,t)>=0).sort((a,b)=>a.maturity<b.maturity?-1:1)[0];return f?`<div class="m" style="color:var(--pinkText)">FD ${relDue(f.maturity)}</div>`:''})()}</div>`;
 h+=`<div class="c" style="margin:0;cursor:pointer" data-a="goMoney" data-t="payments" role="button"><div class="h" style="font-size:.95rem"><span>${ic('receipt')}Payments</span></div><div class="m">Hostel due ${inr(hostelDue())}</div>${(()=>{const d=S.pay.docs.filter(x=>x.validUntil).sort((a,b)=>a.validUntil<b.validUntil?-1:1)[0];return d?`<div class="m">${esc(d.name)}: ${monthsLeft(d.validUntil)}</div>`:''})()}</div>`;
 const logged=!!(S.days[t]&&S.days[t].log);
 h+=`<div class="c" style="margin:0;cursor:pointer" data-a="go" data-h="log" role="button"><div class="h" style="font-size:.95rem"><span>${ic('notebook')}Daily log</span></div><div class="m">${logged?'Written today':'Not written today'}</div><div class="m" style="color:var(--accText);margin-top:2px">${ic('microphone')} ${logged?'Add more':'Speak now'}</div></div>`;
 h+='</div></div>';return h};
ACT.goMoney=d=>{UI.moneyTab=d.t;location.hash='money'};
