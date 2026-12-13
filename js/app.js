import {loadState,saveState,iso,parseDate,addDays} from "./store.js";
import {renderCalendar,renderMonth,eventForm,newEvent} from "./calendar.js";
import {renderSchool,timetableForm,saveTimetable,noticeForm,newNotice} from "./school.js";
import {renderTasks,renderShopping,taskForm,shoppingForm,newTask,newShopping} from "./tasks.js";
import {renderFamily,memberForm,saveMember} from "./family.js";
import {isDeviceActivated,activateDevice,syncNow,saveRemoteState} from "./supabase.js";
let state=loadState();let syncTimer=null;const today=new Date();today.setHours(0,0,0,0);let selectedDate=new Date(today),monthDate=new Date(today),activeView="calendar";const $=s=>document.querySelector(s);
const toast=msg=>{const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);};
function setSyncStatus(message){const el=$("#sync-status");if(el)el.textContent=message;}
function persist(message="Shranjeno"){saveState(state);renderAll();toast(message);if(isDeviceActivated()){clearTimeout(syncTimer);syncTimer=setTimeout(()=>saveRemoteState(state,setSyncStatus),700);}}
function renderAll(){renderCalendar(state,selectedDate);renderSchool(state);renderTasks(state);renderShopping(state);renderFamily(state);renderMonth(state,monthDate);}
function navigate(view){activeView=view;document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+view));document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));$("#page-title").textContent=({calendar:"Družina Borovnica",school:"Šola",tasks:"Naloge",shopping:"Nakupovalni seznam",family:"Družina"})[view];}
function openModal(title,html,onSubmit){$("#modal-title").textContent=title;$("#modal-form").innerHTML=html;$("#modal-backdrop").classList.add("open");$("#modal-backdrop").setAttribute("aria-hidden","false");$("#modal-form").onsubmit=async e=>{e.preventDefault();try{await onSubmit(e.target);closeModal();persist();}catch(err){toast(err.message||"Pri shranjevanju je prišlo do napake.");}};}
function closeModal(){$("#modal-backdrop").classList.remove("open");$("#modal-backdrop").setAttribute("aria-hidden","true");$("#modal-form").onsubmit=null;}
function addOrEditEvent(existing=null,preset=null){
 openModal(existing?"Uredi aktivnost":"Nova aktivnost",eventForm(state,existing,preset),form=>{
  const item=newEvent(state,form,existing);
  if(existing)state.events=state.events.map(e=>e.id===existing.id?item:e);
  else {
   state.events.push(item);
   if(item.weekly){
    const until=parseDate(item.recurrenceUntil), next=parseDate(item.date); next.setDate(next.getDate()+7);
    while(next<=until){state.events.push({...item,id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,date:iso(next)});next.setDate(next.getDate()+7);}
   }
  }
  selectedDate=parseDate(item.date);
 });
}
function addTask(){openModal("Nova naloga",taskForm(state),form=>state.tasks.push(newTask(state,form)));}function addShopping(){openModal("Dodaj izdelek",shoppingForm(),form=>state.shopping.push(newShopping(form)));}function addSchoolNotice(){openModal("Novo šolsko obvestilo",noticeForm(state),form=>state.notices.push(newNotice(state,form)));}
function editTimetable(index){const child=state.members.filter(m=>m.role==="Otrok")[index];openModal("Urnik – "+(child?.name||"Otrok "+(index+1)),timetableForm(state,index),form=>saveTimetable(state,index,form));}function editMember(id=null){const member=state.members.find(m=>m.id===id)||null;openModal(member?"Uredi profil":"Dodaj družinskega člana",memberForm(member),form=>saveMember(state,form,member));}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="druzina-borovnica-backup.json";a.click();URL.revokeObjectURL(url);toast("Varnostna kopija je pripravljena.");}
async function importData(file){if(!file)return;try{const obj=JSON.parse(await file.text());if(!obj.members||!obj.events||!obj.tasks)throw new Error();state={...state,...obj};persist("Podatki so uvoženi.");}catch{toast("Datoteka ni veljavna varnostna kopija.");}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.view)navigate(b.dataset.view);
 if(b.id==="today-button"){selectedDate=new Date(today);renderAll();}
 if(b.id==="add-day-event")addOrEditEvent(null,selectedDate);
 if(b.dataset.selectDate){selectedDate=parseDate(b.dataset.selectDate);renderAll();}
 if(b.dataset.editEvent){const event=state.events.find(x=>x.id===b.dataset.editEvent);if(event)addOrEditEvent(event);}
 if(b.dataset.deleteEvent){
  const target=state.events.find(x=>x.id===b.dataset.deleteEvent);
  if(target?.seriesId){
   const wholeSeries=confirm("Ta aktivnost se ponavlja tedensko.

V redu = izbriši celotno ponavljanje in vse prihodnje termine.
Prekliči = izbriši samo ta termin.");
   state.events=state.events.filter(x=>wholeSeries?x.seriesId!==target.seriesId:x.id!==target.id);
  }else state.events=state.events.filter(x=>x.id!==b.dataset.deleteEvent);
  persist("Aktivnost izbrisana.");
 }
 if(b.id==="add-task")addTask();if(b.id==="add-shopping")addShopping();if(b.id==="add-notice")addSchoolNotice();if(b.dataset.editTimetable!==undefined)editTimetable(Number(b.dataset.editTimetable));
 if(b.dataset.deleteNotice){state.notices=state.notices.filter(x=>x.id!==b.dataset.deleteNotice);persist("Obvestilo izbrisano.");}if(b.dataset.deleteTask){state.tasks=state.tasks.filter(x=>x.id!==b.dataset.deleteTask);persist("Naloga izbrisana.");}if(b.dataset.deleteShopping){state.shopping=state.shopping.filter(x=>x.id!==b.dataset.deleteShopping);persist("Izdelek odstranjen.");}
 if(b.id==="add-member")editMember();if(b.dataset.editMember)editMember(b.dataset.editMember);if(b.dataset.closeModal!==undefined||b.id==="close-modal")closeModal();if(b.id==="export-data")exportData();
 if(b.id==="sync-device")handleSyncSetup();
 if(b.id==="month-toggle"){const v=$("#month-view");v.hidden=!v.hidden;b.textContent=v.hidden?"Mesečni pregled":"Skrij mesečni pregled";b.setAttribute("aria-expanded",String(!v.hidden));if(!v.hidden)v.scrollIntoView({behavior:"smooth",block:"start"});}
 if(b.id==="prev-month"){monthDate=new Date(monthDate.getFullYear(),monthDate.getMonth()-1,1);renderMonth(state,monthDate);}if(b.id==="next-month"){monthDate=new Date(monthDate.getFullYear(),monthDate.getMonth()+1,1);renderMonth(state,monthDate);}
});

document.addEventListener("change",e=>{if(e.target.name==="weekly"){const wrap=$("#repeat-until-wrap"),field=wrap?.querySelector('input[name="repeatUntil"]');if(wrap){wrap.hidden=!e.target.checked;if(field){field.required=e.target.checked;if(e.target.checked&&!field.value)field.value=$("#modal-form input[name=\"date\"]")?.value||iso(new Date());}}}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.toggleTask){const x=state.tasks.find(a=>a.id===t.dataset.toggleTask);if(x){x.done=t.checked;persist();}}if(t.dataset.toggleShopping){const x=state.shopping.find(a=>a.id===t.dataset.toggleShopping);if(x){x.done=t.checked;persist();}}if(t.id==="import-data")importData(t.files[0]);});
$("#modal-backdrop").addEventListener("click",e=>{if(e.target.id==="modal-backdrop")closeModal();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
renderAll();navigate("calendar");
async function handleSyncSetup(){
 try{
  if(!isDeviceActivated()){
   const code=prompt("Vnesi družinsko aktivacijsko kodo. Vneseš jo samo enkrat na tej napravi:");
   if(!code)return;
   const deviceName=prompt("Ime te naprave (npr. Mamin iPhone):","Družinski telefon")||"Družinski telefon";
   setSyncStatus("Aktiviram napravo …");
   await activateDevice(code,deviceName);
  }
  await syncNow({getLocalState:()=>state,setRemoteState:data=>{state=data;renderAll();},saveLocalState:saveState,onStatus:setSyncStatus});
  toast("Sinhronizacija je urejena.");
 }catch(error){setSyncStatus(error.message);toast(error.message);}
}
if(isDeviceActivated())syncNow({getLocalState:()=>state,setRemoteState:data=>{state=data;renderAll();},saveLocalState:saveState,onStatus:setSyncStatus}).catch(()=>{});
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}));
