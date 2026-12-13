import {DAYS,SHORT_DAYS,iso,addDays,dateLabel,makeId} from "./store.js";
export function renderCalendar(state, selectedDate){
 const agenda=document.querySelector("#day-agenda"), grid=document.querySelector("#week-grid");
 const events=state.events.filter(e=>e.date===iso(selectedDate)).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
 document.querySelector("#selected-date-title").textContent=iso(selectedDate)===iso(new Date(new Date().setHours(0,0,0,0)))?"Današnje aktivnosti":`${DAYS[selectedDate.getDay()]}, ${dateLabel(selectedDate)}`;
 document.querySelector("#selected-date-subtitle").textContent=events.length?`${events.length} ${events.length===1?"aktivnost":"aktivnosti"} na urniku`:"Za ta dan še ni vpisanih aktivnosti.";
 agenda.innerHTML=events.length?events.map(e=>{const m=state.members.find(x=>x.id===e.memberId);return `<article class="event-row" style="--event-color:${e.color||m?.color||"#4778f5"}"><div class="event-time">${e.time||"—"}${e.endTime?`–${e.endTime}`:""}</div><div class="event-color"></div><div class="event-person">${avatar(m)}<div><div class="event-title">${esc(e.title)}</div><div class="event-meta">${esc(m?.name||"Vsi")}${e.note?" · "+esc(e.note):""}</div></div></div><div class="row-actions"><button class="mini-button" data-edit-event="${e.id}">Uredi</button><button class="mini-button" data-delete-event="${e.id}">Izbriši</button></div></article>`}).join(""):`<div class="empty-state">Za ta dan ni aktivnosti. Dodaj prvo aktivnost.</div>`;
 const days=Array.from({length:7},(_,i)=>addDays(new Date(new Date().setHours(0,0,0,0)),i));
 document.querySelector("#week-label").textContent=`${dateLabel(days[0])} – ${dateLabel(days[6])}`;
 grid.innerHTML=days.map(d=>{const list=state.events.filter(e=>e.date===iso(d)).sort((a,b)=>(a.time||"").localeCompare(b.time||""));return `<button class="day-card ${iso(d)===iso(selectedDate)?"selected":""} ${iso(d)===iso(new Date())?"today":""}" data-select-date="${iso(d)}"><div class="day-name">${iso(d)===iso(new Date())?"DANES":SHORT_DAYS[(d.getDay()+6)%7]}</div><div class="day-number">${d.getDate()}</div>${list.slice(0,2).map(e=>{const m=state.members.find(x=>x.id===e.memberId);return `<div class="day-event"><span class="tiny-avatar">${avatar(m)}</span><span>${esc(e.time||"")}${e.endTime?`–${esc(e.endTime)}`:""} ${esc(e.title)}</span></div>`}).join("")}${list.length>2?`<div class="event-meta">+${list.length-2} več</div>`:""}</button>`}).join("");
 renderMonth(state, new Date());
}
export function renderMonth(state,monthDate){const grid=document.querySelector('#month-grid');if(!grid)return;const first=new Date(monthDate.getFullYear(),monthDate.getMonth(),1);const start=new Date(first);start.setDate(first.getDate()-((first.getDay()+6)%7));const days=Array.from({length:42},(_,i)=>addDays(start,i));document.querySelector('#month-label').textContent=monthDate.toLocaleDateString('sl-SI',{month:'long',year:'numeric'});grid.innerHTML=['Pon','Tor','Sre','Čet','Pet','Sob','Ned'].map(x=>`<div class="month-weekday">${x}</div>`).join('')+days.map(d=>{const n=state.events.filter(e=>e.date===iso(d));return `<button class="month-day ${d.getMonth()!==monthDate.getMonth()?'outside':''} ${iso(d)===iso(new Date())?'today':''}" data-select-date="${iso(d)}"><b>${d.getDate()}</b>${n.length?`<small>${n.length} akt.</small>`:''}</button>`}).join('');}
export function eventForm(state,event=null,presetDate=null){
 const date=event?.date||iso(presetDate||new Date());
 const start=event?.time||"17:00";
 const end=event?.endTime||start;
 const recurring=!!event?.seriesId;
 return `<div class="form-field"><label>Naziv aktivnosti</label><input name="title" required maxlength="90" value="${esc(event?.title||"")}" placeholder="Npr. nogometni trening"></div>
 <div class="form-grid event-time-grid"><div class="form-field"><label>Datum</label><input type="date" name="date" required value="${date}"></div><div class="time-fields"><div class="form-field"><label>Začetek</label><input type="time" name="time" value="${start}"></div><div class="form-field"><label>Konec</label><input type="time" name="endTime" value="${end}"></div></div></div>
 <div class="form-field recurrence-field"><label><input type="checkbox" name="weekly" value="yes" ${recurring?'checked':''}> Ponavljaj vsak teden</label></div>
 <div class="form-field" id="repeat-until-wrap" ${recurring?'':'hidden'}><label>Ponavljaj do vključno</label><input type="date" name="repeatUntil" value="${event?.repeatUntil||event?.recurrenceUntil||date}" ${recurring?'required':''}></div>
 <div class="form-field"><label>Za koga?</label><select name="memberId"><option value="">Vsi</option>${state.members.map(m=>`<option value="${m.id}" ${event?.memberId===m.id?"selected":""}>${esc(m.name)}</option>`).join("")}</select></div>
 <div class="form-field"><label>Opomba</label><textarea name="note">${esc(event?.note||"")}</textarea></div>
 <div class="form-actions"><button type="button" class="button secondary" data-close-modal>Prekliči</button><button class="button primary">Shrani aktivnost</button></div>`;
}
export function newEvent(state,form,existing){
 const data=Object.fromEntries(new FormData(form));
 if(data.time&&data.endTime&&data.endTime<=data.time)throw new Error("Ura konca mora biti poznejša od začetka.");
 const weekly=data.weekly==='yes';
 if(weekly&&(!data.repeatUntil||data.repeatUntil<data.date))throw new Error("Izberi končni datum, ki ni pred začetkom aktivnosti.");
 return {...existing,id:existing?.id||makeId(),title:data.title.trim(),date:data.date,time:data.time,endTime:data.endTime,memberId:data.memberId,note:data.note,color:state.members.find(m=>m.id===data.memberId)?.color||"#4d8ee8",weekly,seriesId:weekly?(existing?.seriesId||makeId()):null,recurrenceUntil:weekly?data.repeatUntil:null};
}
function avatar(m){return m?`<span class="avatar mini-avatar" style="--member-color:${m.color}">${m.photo?`<img src="${m.photo}" alt="${esc(m.name)}">`:esc(m.name.slice(0,1).toUpperCase())}</span>`:`<span class="avatar mini-avatar">D</span>`;}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
