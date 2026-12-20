/* ---------- Daily log ---------- */
let REC=null;
ROUTES.log=()=>{const d=UI.date,x=peekDay(d),log=x.log||'';const words=log.trim()?log.trim().split(/\s+/).length:0;
 const speechOK=!!(DICT||(!ART&&(window.SpeechRecognition||window.webkitSpeechRecognition)));
 let h=`<div class="top"><div><div class="title">Daily log</div><div class="m">${fmtD(d)}</div></div><button class="iconbtn" data-a="go" data-h="library" aria-label="Log library">${ic('books')}</button></div>${dateBar()}<div class="cols">`;
 h+=`<div class="c"><textarea id="logText" rows="8" placeholder="What happened today? Wake time, where you went, what you read, quotes you liked…" data-c="logSave">${esc(log)}</textarea>
 <div class="r" style="margin-top:10px"><span class="m"><span id="wc">${words}</span> words · saves when you leave the box</span><div style="text-align:center"><button class="mic ${UI.rec?'rec':''}" data-a="mic" aria-label="${UI.rec?'Stop listening':'Tap to speak'}">${ic(UI.rec?'player-stop':'microphone')}</button><div class="f">${UI.rec?'Listening… tap to stop':speechOK?'Tap to speak':ART?'Use keyboard mic':'Voice needs Chrome'}</div></div></div><div id="interim" class="m" style="margin-top:4px"></div></div>`;
 const projs=S.projects.filter(p=>!p.archived);
 h+=`<div class="c"><div class="h"><span>${ic('alarm')}Add deadline</span><span class="m">saved instantly</span></div><button class="btn pri full" data-a="addDeadline">${ic('plus')} Add deadline</button>`;
 const upcoming=allTasks().filter(k=>!k.done&&k.due&&diffDays(k.due,today())>=-3).sort((a,b)=>a.due<b.due?-1:1).slice(0,5);
 if(upcoming.length)h+=`<div style="margin-top:10px">`+upcoming.map(k=>`<div class="cnt" style="font-size:.9rem"><span>${esc(k.name)} <span class="f">· ${esc(k.pname)}</span></span><span class="pill ${diffDays(k.due,today())<=2?'due':''}">${relDue(k.due)}</span></div>`).join('')+'</div>';
 h+='</div>';
 const t=today();h+=`<div class="c"><div class="m" style="margin-bottom:6px">This week</div><div class="week">`;
 for(let i=6;i>=0;i--){const dd=addDays(t,-i);const has=!!(S.days[dd]&&S.days[dd].log);h+=`<button style="background:none;border:0;cursor:pointer;color:inherit" data-a="setDate" data-d="${dd}"><div class="m">${DOW[new Date(dd+'T12:00:00').getDay()]}</div>${ic(dd===UI.date?'pencil':has?'circle-check':'circle')}</button>`}
 h+=`</div></div>`;
 h+=`<div class="c"><div class="h"><span>${ic('search')}Search my logs</span></div><input type="search" id="logQ" placeholder="guide, book, quote…" value="${esc(UI.logQ||'')}" data-c="logSearch">`;
 if(UI.logQ){const q=UI.logQ.toLowerCase();const hits=Object.entries(S.days).filter(([,v])=>v.log&&v.log.toLowerCase().includes(q)).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,20);
  h+=hits.length?hits.map(([dd,v])=>{const i=v.log.toLowerCase().indexOf(q);const s=v.log.slice(Math.max(0,i-40),i+80);return`<button class="c" style="width:100%;text-align:left;border:1px solid var(--line);margin:8px 0 0;cursor:pointer" data-a="setDate" data-d="${dd}"><div class="m">${fmtD(dd)}</div><div style="font-size:.9rem">…${esc(s)}…</div></button>`}).join(''):`<div class="m" style="margin-top:8px">No log mentions "${esc(UI.logQ)}"</div>`}
 h+='</div></div>';return h};
AFTER.log=()=>{const ta=$('#logText');if(ta)ta.addEventListener('input',()=>{const w=ta.value.trim();$('#wc').textContent=w?w.split(/\s+/).length:0})};
ACT.logSave=(d,el)=>{const v=el.value;const x=peekDay(UI.date);if((x.log||'')===v)return;day(UI.date).log=v;persist();toast('Log saved')};
ACT.logSearch=(d,el)=>{UI.logQ=el.value.trim();rerender()};
ACT.mic=()=>{if(DICT)return dictMic();if(ART){toast('Voice is not available in this view. Use your keyboard\'s mic button.');return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('Voice typing needs Chrome. You can also use your keyboard mic.');return}
 if(UI.rec&&REC){REC.stop();return}
 const ta=$('#logText');if(ta){day(UI.date).log=ta.value;persist()}
 REC=new SR();REC.lang='en-IN';REC.continuous=true;REC.interimResults=true;
 REC.onresult=e=>{let fin='',int='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else int+=r[0].transcript}
  if(fin){const x=day(UI.date);x.log=((x.log||'').trim()+' '+fin.trim()).trim();persist();const t=$('#logText');if(t){t.value=x.log;$('#wc').textContent=x.log.split(/\s+/).length}}
  const ii=$('#interim');if(ii)ii.textContent=int};
 REC.onerror=e=>{toast(e.error==='not-allowed'?'Microphone permission was blocked':'Voice stopped: '+e.error)};
 REC.onend=()=>{UI.rec=false;REC=null;rerender()};
 try{REC.start();UI.rec=true;rerender()}catch(e){toast('Could not start voice typing here')}};
ACT.addDeadline=()=>{const projs=S.projects.filter(p=>!p.archived);const opts=[['','No project (standalone)']];for(const p of projs)for(const m of p.milestones)opts.push([p.id+'|'+m.id,p.name+' → '+m.name]);
 openForm({title:'Add deadline',fields:[{k:'title',label:'What is due',req:1,ph:'Send proposal draft to Lab A'},{k:'due',label:'Due date',type:'date',req:1,value:addDays(today(),3)},{k:'link',label:'Project and milestone',type:'select',options:opts,value:''}],
  note:'Reminder: the day before and on the morning of the day (in the final app).',
  save:o=>{if(o.due<today())setTimeout(()=>toast('Note: that date is already past'),2400);
   commit(()=>{if(o.link){const[pid,mid]=o.link.split('|');const m=S.projects.find(p=>p.id===pid).milestones.find(m=>m.id===mid);m.tasks.push({id:uid(),name:o.title,due:o.due,done:false})}else S.deadlines.push({id:uid(),title:o.title,due:o.due,done:false})},'Deadline added for '+fmtD(o.due))}})};
ACT.dlDone=d=>{const x=S.deadlines.find(k=>k.id===d.id);if(!x)return;const will=!x.done;commit(()=>{x.done=will},will?'Marked done':'Marked not done')};

/* ---------- Library (quotes, people, ideas, diary, reading) ---------- */
ROUTES.library=()=>{const L=S.lib,tab=UI.libTab;const tabs=[['quotes','Quotes'],['people','People'],['ideas','Ideas'],['places','Places'],['diary','Diary'],['reading','Reading']];
 let h=`<div class="top"><div><div class="title">Log library</div><div class="m">Filed from your weekly AI round trip</div></div><button class="iconbtn" data-a="go" data-h="log" aria-label="Back to log">${ic('arrow-left')}</button></div>
 <div class="tabs">${tabs.map(([k,l])=>`<button class="chip ${tab===k?'on':''}" data-a="libTab" data-t="${k}">${l}</button>`).join('')}</div>
 <div style="margin:0 4px 10px"><input type="search" placeholder="Search ${tab}" value="${esc(UI.libQ||'')}" data-c="libSearch"></div><div class="cols">`;
 const q=(UI.libQ||'').toLowerCase();const m=s=>!q||String(s).toLowerCase().includes(q);
 const empty=(t)=>`<div class="c empty">${ic('books')}${t}</div>`;
 if(tab==='quotes'){const xs=L.quotes.filter(x=>m(x.text+' '+(x.source||''))).slice().reverse();h+=`<button class="add" data-a="addQuote"><span>${ic('quote')} Add a quote</span>${ic('plus')}</button>`;
  h+=xs.length?xs.map(x=>`<div class="c"><div class="quote">"${esc(x.text)}"</div><div class="r" style="margin-top:6px"><span class="m">${esc(x.source||'From your log')}${x.date?' · '+fmtD(x.date):''}</span><span><button class="link" data-a="copyQ" data-id="${x.id}" aria-label="Copy quote">${ic('copy')}</button><button class="link" data-a="delLib" data-k="quotes" data-id="${x.id}" aria-label="Delete">${ic('trash')}</button></span></div></div>`).join(''):empty('Quotes from your logs and books will appear here')}
 if(tab==='people'){const xs=L.people.filter(x=>m(x.name+' '+x.context)).slice().reverse();h+=xs.length?xs.map(x=>`<div class="c"><div class="r"><b style="font-weight:600">${esc(x.name)}</b><span class="m">${fmtD(x.date)}</span></div><div class="m">${esc(x.context||'')}</div><button class="link" data-a="delLib" data-k="people" data-id="${x.id}">${ic('trash')} Remove</button></div>`).join(''):empty('People you mention (as you chose in the AI step) appear here')}
 if(tab==='ideas'){const xs=L.ideas.filter(x=>m(x.text)).slice().reverse();h+=`<button class="add" data-a="addIdea"><span>${ic('bulb')} Add an idea</span>${ic('plus')}</button>`;h+=xs.length?xs.map(x=>`<div class="c"><div>${esc(x.text)}</div><div class="r"><span class="m">${fmtD(x.date)}</span><button class="link" data-a="delLib" data-k="ideas" data-id="${x.id}">${ic('trash')}</button></div></div>`).join(''):empty('Ideas will appear here')}
 if(tab==='places'){const xs=L.places.filter(x=>m(x.text)).slice().reverse();h+=xs.length?xs.map(x=>`<div class="c"><div>${esc(x.text)}</div><div class="r"><span class="m">${fmtD(x.date)}</span><button class="link" data-a="delLib" data-k="places" data-id="${x.id}">${ic('trash')}</button></div></div>`).join(''):empty('Places and events will appear here')}
 if(tab==='diary'){const xs=Object.entries(L.diary).filter(([d,t])=>m(t)).sort((a,b)=>a[0]<b[0]?1:-1);h+=xs.length?xs.map(([d,t])=>`<div class="c"><div class="m">${fmtD(d)}</div><div style="white-space:pre-wrap">${esc(t)}</div></div>`).join(''):empty('Clean diary entries from the AI appear here. Your raw logs stay in Daily log.')}
 if(tab==='reading'){const xs=L.books.filter(x=>m(x.title+' '+x.author+' '+x.takeaways)).slice().reverse();h+=`<button class="add" data-a="addBook"><span>${ic('book')} Add a book</span>${ic('plus')}</button>`;
  h+=xs.length?xs.map(x=>`<div class="c"><div class="r"><b style="font-weight:600">${ic('book')} ${esc(x.title)}</b><span class="m">${x.finished?'finished '+fmtD(x.finished):'reading'}</span></div>${x.author?`<div class="m">${esc(x.author)}</div>`:''}${x.takeaways?`<div style="white-space:pre-wrap;margin-top:6px;font-size:.92rem">${esc(x.takeaways)}</div>`:''}<button class="link" data-a="editBook" data-id="${x.id}">${ic('pencil')} Edit</button></div>`).join(''):empty('Add books with take-home messages. Quotes go into Quotes.')}
 h+='</div>';return h};
ACT.libTab=d=>{UI.libTab=d.t;UI.libQ='';rerender()};
ACT.libSearch=(d,el)=>{UI.libQ=el.value.trim();rerender()};
ACT.copyQ=d=>{const x=S.lib.quotes.find(q=>q.id===d.id);if(x)copyText('"'+x.text+'"'+(x.source?' — '+x.source:''))};
ACT.delLib=d=>commit(()=>{S.lib[d.k]=S.lib[d.k].filter(x=>x.id!==d.id)},'Removed');
ACT.addQuote=()=>openForm({title:'Add a quote',fields:[{k:'text',label:'Quote',type:'textarea',rows:3,req:1},{k:'source',label:'Source (book, author)'}],save:o=>commit(()=>S.lib.quotes.push({id:uid(),text:o.text,source:o.source,date:today()}),'Quote saved')});
ACT.addIdea=()=>openForm({title:'Add an idea',fields:[{k:'text',label:'Idea',type:'textarea',rows:3,req:1}],save:o=>commit(()=>S.lib.ideas.push({id:uid(),text:o.text,date:today()}),'Idea saved')});
function bookForm(b){openForm({title:b?'Edit book':'Add a book',fields:[{k:'title',label:'Book title',req:1,value:b&&b.title},{k:'author',label:'Author',value:b&&b.author},{k:'finished',label:'Date finished',type:'date',value:b&&b.finished},{k:'takeaways',label:'Take-home messages',type:'textarea',rows:5,value:b&&b.takeaways},{k:'quote',label:'Add a quote from this book'}],
 del:b?()=>commit(()=>{S.lib.books=S.lib.books.filter(x=>x.id!==b.id)},'Book removed'):null,
 save:o=>commit(()=>{let x=b?S.lib.books.find(y=>y.id===b.id):null;if(!x){x={id:uid()};S.lib.books.push(x)}Object.assign(x,{title:o.title,author:o.author,finished:o.finished,takeaways:o.takeaways});if(o.quote)S.lib.quotes.push({id:uid(),text:o.quote,source:o.title+(o.author?', '+o.author:''),date:today()})},'Book saved')})}
ACT.addBook=()=>bookForm(null);
ACT.editBook=d=>bookForm(S.lib.books.find(x=>x.id===d.id));

let DICT_ON=false;
function dictMic(){if(UI.rec){DICT.stop().catch(()=>{});return}
 const ta=$('#logText');if(ta){day(UI.date).log=ta.value;persist()}
 if(!DICT_ON){DICT_ON=true;DICT.onPartial(({text})=>{const ii=$('#interim');if(ii)ii.textContent=text});
  DICT.onFinal(({text})=>{const x=day(UI.date);x.log=((x.log||'').trim()+' '+String(text).trim()).trim();persist();const t=$('#logText');if(t){t.value=x.log;$('#wc').textContent=x.log.split(/\s+/).length}const ii=$('#interim');if(ii)ii.textContent=''});
  DICT.onState(({state})=>{const was=UI.rec;UI.rec=state==='listening';if(was!==UI.rec)rerender()})}
 DICT.start().catch(e=>{UI.rec=false;rerender();toast(String(e&&e.code||e).includes('not_granted')?'Microphone not allowed. You can type instead.':'Voice could not start')})}
