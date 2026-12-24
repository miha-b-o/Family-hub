import {loadState,saveState,iso,parseDate,addDays,mondayOf} from "./store.js";
import {renderCalendar,renderMonth,eventForm,newEvent,makeEventSeries} from "./calendar.js";
import {renderSchool,timetableForm,saveTimetable,noticeForm,newNotice} from "./school.js";
import {renderTasks,renderShopping,taskForm,shoppingForm,newTask,newShopping} from "./tasks.js";
import {renderFamily,memberForm,saveMember} from "./family.js";
import {isDeviceActivated,activateDevice,pullRemote,pushRemote} from "./supabase.js";
let state=loadState();let syncTimer=null,syncPolling=false,applyingRemote=false,lastRemoteUpdated=null;const today=new Date();today.setHours(0,0,0,0);let selectedDate=new Date(today),weekStart=mondayOf(today),monthDate=new Date(today),activeView="calendar";const $=s=>document.querySelector(s);
const toast=msg=>{const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);};
function setSyncStatus(message){const el=$("#sync-status");if(el)el.textContent=message;}
function persist(message="Shranjeno",options={}){saveState(state);renderAll();toast(message);if(isDeviceActivated()&&!applyingRemote){clearTimeout(syncTimer);syncTimer=setTimeout(async()=>{try{const result=await pushRemote(state,options);if(result?.blocked){state=result.data;lastRemoteUpdated=result.updatedAt||lastRemoteUpdated;saveState(state);renderAll();setSyncStatus("Varnostna zaščita: prazna vsebina ni prepisala družinskega koledarja.");toast("Koledar je zaščiten pred nenamernim izbrisom.");return;}if(result?.updatedAt)lastRemoteUpdated=result.updatedAt;setSyncStatus("Sinhronizirano.");}catch(error){setSyncStatus("Ni povezave – sprememba je shranjena na tej napravi.");}},450);}}
function renderAll(){renderCalendar(state,selectedDate,weekStart);renderSchool(state);renderTasks(state);renderShopping(state);renderFamily(state);renderMonth(state,monthDate);}
function navigate(view){activeView=view;document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+view));document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));$("#page-title").textContent=({calendar:"Družina Borovnica",school:"Šola",tasks:"Naloge",shopping:"Nakupovalni seznam",family:"Družina"})[view];const quickAdd=$("#quick-add");if(quickAdd)quickAdd.hidden=view!=="calendar";}
function openModal(title,html,onSubmit){$("#modal-title").textContent=title;$("#modal-form").innerHTML=html;const startInput=$("#event-start-time"),endInput=$("#event-end-time"),repeat=$("#modal-form [name=repeatWeekly]"),untilWrap=$("#repeat-until-wrap"),dateInput=$("#modal-form [name=date]"),untilInput=$("#modal-form [name=repeatUntil]");const reminder=$("#modal-form [name=reminderEnabled]"),reminderOptions=$("#reminder-options");if(reminder&&reminderOptions)reminder.addEventListener("change",()=>reminderOptions.hidden=!reminder.checked);if(startInput&&endInput){const initiallySame=endInput.value===startInput.value;startInput.addEventListener("change",()=>{if(initiallySame&&!endInput.dataset.touched)endInput.value=startInput.value;});endInput.addEventListener("change",()=>endInput.dataset.touched="1");}if(repeat&&untilWrap){repeat.addEventListener("change",()=>{untilWrap.hidden=!repeat.checked;if(repeat.checked&&!untilInput.value)untilInput.value=dateInput.value;});dateInput.addEventListener("change",()=>{untilInput.min=dateInput.value;if(untilInput.value<dateInput.value)untilInput.value=dateInput.value;});}$("#modal-backdrop").classList.add("open");$("#modal-backdrop").setAttribute("aria-hidden","false");$("#modal-form").onsubmit=async e=>{e.preventDefault();try{await onSubmit(e.target);closeModal();persist();}catch(err){toast(err.message||"Pri shranjevanju je prišlo do napake.");}};}
function closeModal(){$("#modal-backdrop").classList.remove("open");$("#modal-backdrop").setAttribute("aria-hidden","true");$("#modal-form").onsubmit=null;}
function addOrEditEvent(existing=null,preset=null){openModal(existing?"Uredi aktivnost":"Nova aktivnost",eventForm(state,existing,preset),form=>{const item=newEvent(state,form,existing);if(existing)state.events=state.events.map(e=>e.id===existing.id?{...item,createdByDevice:existing.createdByDevice||item.createdByDevice}:item);else{item.createdByDevice=localStorage.getItem("family-hub-device-name-v1")||"Ta naprava";state.events.push(...makeEventSeries(item));}selectedDate=parseDate(item.date);weekStart=mondayOf(selectedDate);});}
function addTask(){openModal("Nova naloga",taskForm(state),form=>state.tasks.push(newTask(state,form)));}function addShopping(){openModal("Dodaj izdelek",shoppingForm(),form=>state.shopping.push(newShopping(form)));}function addSchoolNotice(){openModal("Novo šolsko obvestilo",noticeForm(state),form=>state.notices.push(newNotice(state,form)));}
function editTimetable(index){const child=state.members.filter(m=>m.role==="Otrok")[index];openModal("Urnik – "+(child?.name||"Otrok "+(index+1)),timetableForm(state,index),form=>saveTimetable(state,index,form));}function editMember(id=null){const member=state.members.find(m=>m.id===id)||null;openModal(member?"Uredi profil":"Dodaj družinskega člana",memberForm(member),form=>saveMember(state,form,member));}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="druzina-borovnica-backup.json";a.click();URL.revokeObjectURL(url);toast("Varnostna kopija je pripravljena.");}
async function importData(file){if(!file)return;try{const obj=JSON.parse(await file.text());if(!obj.members||!obj.events||!obj.tasks)throw new Error();state={...state,...obj};persist("Podatki so uvoženi.");}catch{toast("Datoteka ni veljavna varnostna kopija.");}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.view)navigate(b.dataset.view);
 if(b.id==="today-button"){selectedDate=new Date(today);weekStart=mondayOf(today);renderAll();}
 if(b.id==="quick-add"||b.id==="quick-add-top"||b.id==="add-day-event")addOrEditEvent(null,selectedDate);
 if(b.dataset.selectDate){selectedDate=parseDate(b.dataset.selectDate);renderAll();}
 if(b.dataset.editEvent){const event=state.events.find(x=>x.id===b.dataset.editEvent);if(event)addOrEditEvent(event);}
 if(b.dataset.deleteEvent){const target=state.events.find(x=>x.id===b.dataset.deleteEvent);if(target?.seriesId){const all=window.confirm("Ali želiš izbrisati CELOTNO tedensko ponavljanje?\n\nV redu = celotno ponavljanje\nPrekliči = samo ta termin");if(all)state.events=state.events.filter(x=>x.seriesId!==target.seriesId);else state.events=state.events.filter(x=>x.id!==target.id);}else state.events=state.events.filter(x=>x.id!==b.dataset.deleteEvent);const allowEmptyEvents=state.events.length===0&&window.confirm("To je zadnja aktivnost v koledarju. Ali jo res želiš izbrisati?");if(state.events.length===0&&!allowEmptyEvents){toast("Brisanje zadnje aktivnosti je preklicano.");return;}persist("Aktivnost izbrisana.",{allowEmptyEvents});}
 if(b.id==="add-task")addTask();if(b.id==="add-shopping")addShopping();if(b.id==="add-notice")addSchoolNotice();if(b.dataset.editTimetable!==undefined)editTimetable(Number(b.dataset.editTimetable));
 if(b.dataset.deleteNotice){state.notices=state.notices.filter(x=>x.id!==b.dataset.deleteNotice);persist("Obvestilo izbrisano.");}if(b.dataset.deleteTask){state.tasks=state.tasks.filter(x=>x.id!==b.dataset.deleteTask);persist("Naloga izbrisana.");}if(b.dataset.deleteShopping){state.shopping=state.shopping.filter(x=>x.id!==b.dataset.deleteShopping);persist("Izdelek odstranjen.");}
 if(b.id==="delete-selected-shopping"){const ids=[...document.querySelectorAll("[data-select-shopping]:checked")].map(x=>x.dataset.selectShopping);if(ids.length&&confirm("Izbrišem "+ids.length+" označenih izdelkov?")){state.shopping=state.shopping.filter(x=>!ids.includes(String(x.id)));persist("Označeni izdelki so izbrisani.");}}
 if(b.id==="delete-selected-tasks"){const ids=[...document.querySelectorAll("[data-select-task]:checked")].map(x=>x.dataset.selectTask);if(ids.length&&confirm("Izbrišem "+ids.length+" označenih nalog?")){state.tasks=state.tasks.filter(x=>!ids.includes(String(x.id)));persist("Označene naloge so izbrisane.");}}
 if(b.id==="add-member")editMember();if(b.dataset.editMember)editMember(b.dataset.editMember);if(b.dataset.closeModal!==undefined||b.id==="close-modal")closeModal();if(b.id==="export-data")exportData();if(b.id==="sync-device"||b.id==="sync-now")connectOrSyncDevice();
 if(b.id==="month-toggle"){const v=$("#month-view");v.hidden=!v.hidden;b.textContent=v.hidden?"Mesečni pregled":"Skrij mesečni pregled";b.setAttribute("aria-expanded",String(!v.hidden));if(!v.hidden)v.scrollIntoView({behavior:"smooth",block:"start"});}
 if(b.id==="prev-week"){weekStart=addDays(weekStart,-7);selectedDate=new Date(weekStart);renderAll();}
 if(b.id==="next-week"){weekStart=addDays(weekStart,7);selectedDate=new Date(weekStart);renderAll();}
 if(b.id==="prev-month"){monthDate=new Date(monthDate.getFullYear(),monthDate.getMonth()-1,1);renderMonth(state,monthDate);}if(b.id==="next-month"){monthDate=new Date(monthDate.getFullYear(),monthDate.getMonth()+1,1);renderMonth(state,monthDate);}
});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.toggleTask){const x=state.tasks.find(a=>a.id===t.dataset.toggleTask);if(x){x.done=t.checked;persist();}}if(t.dataset.toggleShopping){const x=state.shopping.find(a=>a.id===t.dataset.toggleShopping);if(x){x.done=t.checked;persist();}}if(t.id==="import-data")importData(t.files[0]);});
$("#modal-backdrop").addEventListener("click",e=>{if(e.target.id==="modal-backdrop")closeModal();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
async function connectOrSyncDevice(){
 try{
  if(!isDeviceActivated()){
   const code=prompt("Vnesi družinsko aktivacijsko kodo. To narediš samo enkrat na vsaki napravi:");
   if(!code)return;
   const deviceName=prompt("Ime naprave (npr. Mamin iPhone):","Družinska naprava")||"Družinska naprava";
   setSyncStatus("Povezujem napravo …");await activateDevice(code,deviceName);
  }
  const remote=await pullRemote();
  if(remote?.data){lastRemoteUpdated=remote.updatedAt;applyingRemote=true;state=remote.data;saveState(state);renderAll();applyingRemote=false;setSyncStatus("Povezano in sinhronizirano.");}
  else{const result=await pushRemote(state);lastRemoteUpdated=result?.updatedAt||null;setSyncStatus("Začetni podatki so shranjeni v skupnem oblaku.");}
  toast("Naprava je povezana.");
 }catch(error){applyingRemote=false;setSyncStatus(error.message||"Povezava ni uspela.");}
}
async function checkRemoteChanges(){
 if(!isDeviceActivated()||syncPolling||document.hidden)return;
 syncPolling=true;
 try{const remote=await pullRemote();if(remote?.data&&remote.updatedAt&&remote.updatedAt!==lastRemoteUpdated){lastRemoteUpdated=remote.updatedAt;applyingRemote=true;state=remote.data;saveState(state);renderAll();applyingRemote=false;setSyncStatus("Posodobljeno iz druge naprave.");}}
 catch(error){setSyncStatus("Povezava prekinjena – ponovno poskušam.");}
 finally{syncPolling=false;}
}
async function initializeSync(){
 if(!isDeviceActivated())return;
 try{const remote=await pullRemote();if(remote?.data){lastRemoteUpdated=remote.updatedAt;applyingRemote=true;state=remote.data;saveState(state);renderAll();applyingRemote=false;setSyncStatus("Sinhronizirano.");}else{const result=await pushRemote(state);lastRemoteUpdated=result?.updatedAt||null;setSyncStatus("Podatki so shranjeni v oblaku.");}}
 catch(error){setSyncStatus("Sinhronizacija ni uspela: "+error.message);}
}
renderAll();navigate("calendar");initializeSync();window.setInterval(checkRemoteChanges,3000);if("serviceWorker" in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}));
