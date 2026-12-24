import {DAYS,SHORT_DAYS,iso,addDays,dateLabel,makeId} from "./store.js";

export function renderCalendar(state, selectedDate, weekStart){
 const agenda=document.querySelector("#day-agenda"), grid=document.querySelector("#week-grid");
 const events=state.events.filter(e=>eventCoversDate(e,iso(selectedDate))).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
 document.querySelector("#selected-date-title").textContent=iso(selectedDate)===iso(new Date(new Date().setHours(0,0,0,0)))?"Današnje aktivnosti":`${DAYS[selectedDate.getDay()]}, ${dateLabel(selectedDate)}`;
 document.querySelector("#selected-date-subtitle").textContent=events.length?`${events.length} ${events.length===1?"aktivnost":"aktivnosti"} na urniku`:"Za ta dan še ni vpisanih aktivnosti.";
 agenda.innerHTML=events.length?events.map(e=>{const m=state.members.find(x=>x.id===e.memberId);return `<article class="event-row" style="--event-color:${e.color||m?.color||"#4778f5"}"><div class="event-time">${e.allDay?"Cel dan":(e.time||"—")}${!e.allDay&&e.endTime?`<br><small>do ${e.endTime}</small>`:""}</div><div class="event-color"></div><div class="event-person">${avatar(m)}<div><div class="event-title">${esc(e.title)}${e.seriesId?` <small title="Tedenska ponovitev">↻</small>`:""}</div><div class="event-meta">${esc(m?.name||"Vsi")}${e.note?" · "+esc(e.note):""}</div></div></div><div class="row-actions"><button class="mini-button" data-edit-event="${e.id}">Uredi</button><button class="mini-button" data-delete-event="${e.id}">Izbriši</button></div></article>`}).join(""):`<div class="empty-state">Za ta dan ni aktivnosti. Dodaj prvo aktivnost.</div>`;
 const start=weekStart||new Date(new Date().setHours(0,0,0,0));
 const days=Array.from({length:7},(_,i)=>addDays(start,i));
 document.querySelector("#week-label").textContent=`${dateLabel(days[0])} – ${dateLabel(days[6])}`;
 grid.innerHTML=days.map(d=>{const list=state.events.filter(e=>eventCoversDate(e,iso(d))).sort((a,b)=>(a.time||"").localeCompare(b.time||""));return `<button class="day-card ${iso(d)===iso(selectedDate)?"selected":""} ${iso(d)===iso(new Date())?"today":""}" data-select-date="${iso(d)}"><div class="day-name">${iso(d)===iso(new Date())?"DANES":SHORT_DAYS[(d.getDay()+6)%7]}</div><div class="day-number">${d.getDate()}</div>${list.slice(0,2).map(e=>{const m=state.members.find(x=>x.id===e.memberId);return `<div class="day-event"><span class="tiny-avatar">${avatar(m)}</span><span>${e.allDay?"Cel dan":esc(e.time||"")} ${esc(e.title)}</span></div>`}).join("")}${list.length>2?`<div class="event-meta">+${list.length-2} več</div>`:""}</button>`}).join("");
}

export function renderMonth(state,monthDate){
 const grid=document.querySelector('#month-grid');
 if(!grid)return;
 const first=new Date(monthDate.getFullYear(),monthDate.getMonth(),1);
 const start=new Date(first);
 start.setDate(first.getDate()-((first.getDay()+6)%7));
 const days=Array.from({length:42},(_,i)=>addDays(start,i));
 document.querySelector('#month-label').textContent=monthDate.toLocaleDateString('sl-SI',{month:'long',year:'numeric'});
 grid.innerHTML=['Pon','Tor','Sre','Čet','Pet','Sob','Ned'].map(x=>`<div class="month-weekday">${x}</div>`).join('')+days.map(d=>{const n=state.events.filter(e=>eventCoversDate(e,iso(d)));return `<button class="month-day ${d.getMonth()!==monthDate.getMonth()?'outside':''} ${iso(d)===iso(new Date())?'today':''}" data-select-date="${iso(d)}"><b>${d.getDate()}</b>${n.length?`<small>${n.length} akt.</small>`:''}</button>`}).join('');
}

export function eventForm(state,event=null,presetDate=null){
 const date=event?.date||iso(presetDate||new Date());
 const dateTo=event?.dateTo||date;
 const start=event?.time||"17:00";
 return `<div class="form-field"><label>Naziv aktivnosti</label><input name="title" required maxlength="90" value="${esc(event?.title||"")}" placeholder="Npr. nogometni trening"></div>
 <div class="form-grid">
 <div class="form-field"><label>Datum od</label><input type="date" name="date" required value="${date}" aria-label="Datum od"></div>
 <div class="form-field"><label>Datum do</label><input type="date" name="dateTo" required value="${dateTo}" min="${date}" aria-label="Datum do"></div>
 </div>
 <div class="form-field all-day-toggle"><label><input type="checkbox" name="allDay" ${event?.allDay?"checked":""}> Celodnevna aktivnost (npr. dopust)</label></div>
 <div class="form-grid" id="event-time-fields" ${event?.allDay?"hidden":""}>
 <div class="form-field"><label>Ura začetka</label><input type="time" name="time" id="event-start-time" value="${start}"></div>
 <div class="form-field"><label>Ura konca</label><input type="time" name="endTime" id="event-end-time" value="${event?.endTime||start}"></div>
 </div>
 <div class="form-field"><label><input type="checkbox" name="repeatWeekly" ${event?.seriesId?"checked":""}> Ponavljaj vsak teden</label></div>
 <div class="form-field" id="repeat-until-wrap" ${event?.seriesId?"":"hidden"}><label>Ponavljaj do vključno</label><input type="date" name="repeatUntil" value="${event?.repeatUntil||date}" min="${date}"></div>
 <div class="form-field"><label>Za koga?</label><select name="memberId"><option value="">Vsi</option>${state.members.map(m=>`<option value="${m.id}" ${event?.memberId===m.id?"selected":""}>${esc(m.name)}</option>`).join('')}</select></div>
 <section class="reminder-panel">
 <div class="form-field reminder-switch"><label><input type="checkbox" name="reminderEnabled" ${event?.reminderEnabled?"checked":""}> Pošlji opomnik družinskim članom</label></div>
 <div id="reminder-options" ${event?.reminderEnabled?"":"hidden"}>
 <div class="form-field"><label>Prejemniki opomnika</label><div class="reminder-recipients">${state.members.map(m=>'<label class="recipient-option"><input type="checkbox" name="reminderRecipients" value="'+m.id+'" '+((event?.reminderRecipients||[]).includes(m.id)?"checked":"")+'><span>'+esc(m.name)+'</span></label>').join("")}</div></div>
 <div class="form-field"><label>Kdaj naj opomni?</label><select name="reminderBefore"><option value="10m" ${(event?.reminderBefore||"30m")==="10m"?"selected":""}>10 minut prej</option><option value="30m" ${(event?.reminderBefore||"30m")==="30m"?"selected":""}>30 minut prej</option><option value="1h" ${(event?.reminderBefore||"30m")==="1h"?"selected":""}>1 uro prej</option><option value="1d" ${(event?.reminderBefore||"30m")==="1d"?"selected":""}>1 dan prej</option></select></div>
 </div><p class="reminder-note">Izbira se shrani v aktivnost; samodejno pošiljanje obvestil še ni povezano.</p></section>
 <div class="form-field"><label>Opomba</label><textarea name="note">${esc(event?.note||"")}</textarea></div>
 <div class="form-actions"><button type="button" class="button secondary" data-close-modal>Prekliči</button><button class="button primary">Shrani aktivnost</button></div>`;
}

export function newEvent(state,form,existing){
 const fd=new FormData(form),data=Object.fromEntries(fd);data.reminderRecipients=fd.getAll("reminderRecipients");
 if(data.dateTo&&data.dateTo<data.date)throw new Error("Datum do ne sme biti pred datumom od.");
 if(data.reminderEnabled&&data.reminderRecipients.length===0)throw new Error("Izberi vsaj enega prejemnika opomnika.");
 return {...existing,id:existing?.id||makeId(),title:data.title.trim(),date:data.date,dateTo:data.dateTo||data.date,time:data.time,endTime:data.endTime||data.time,allDay:!!data.allDay,reminderEnabled:!!data.reminderEnabled,reminderRecipients:data.reminderRecipients||[],reminderBefore:data.reminderBefore||"30m",memberId:data.memberId,note:data.note,color:state.members.find(m=>m.id===data.memberId)?.color||"#4d8ee8",repeatWeekly:!fd.has("allDay")&&fd.has("repeatWeekly"),repeatUntil:!fd.has("allDay")&&fd.has("repeatWeekly")?data.repeatUntil:data.dateTo||data.date,seriesId:!fd.has("allDay")&&fd.has("repeatWeekly")?(existing?.seriesId||null):null};
}

export function makeEventSeries(item,existing=null){
 if(existing?.seriesId){
  return [{...item,id:existing.id,seriesId:existing.seriesId}];
 }
 // A normal or all-day multi-day event is exactly one record. Only an explicitly checked weekly repeat expands into a series.
 if(item.repeatWeekly!==true||!item.repeatUntil||item.repeatUntil<=item.date)return [{...item,seriesId:null}];
 const out=[],seriesId=makeId();
 let d=new Date(item.date+"T00:00:00"),last=new Date(item.repeatUntil+"T00:00:00"),endOffset=Math.max(0,Math.round((new Date((item.dateTo||item.date)+"T00:00:00")-d)/86400000));
 while(d<=last&&out.length<105){
  const end=new Date(d);
  end.setDate(end.getDate()+endOffset);
  out.push({...item,id:out.length===0?item.id:makeId(),date:iso(d),dateTo:iso(end),seriesId});
  d.setDate(d.getDate()+7);
 }
 return out;
}

function eventCoversDate(event,date){
 return date>=(event.date||date)&&date<=(event.dateTo||event.date||date);
}

function avatar(m){
 return m?`<span class="avatar mini-avatar" style="--member-color:${m.color}">${m.photo?`<img src="${m.photo}" alt="${esc(m.name)}">`:esc(m.name.slice(0,1).toUpperCase())}</span>`:`<span class="avatar mini-avatar">D</span>`;
}

function esc(v=""){
 return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}