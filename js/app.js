import {loadState,saveState,iso,parseDate,addDays,mondayOf,makeId} from "./store.js";
import {renderCalendar,eventForm,newEvent} from "./calendar.js";
import {renderSchool,timetableForm,saveTimetable,noticeForm,newNotice} from "./school.js";
import {renderTasks,renderShopping,taskForm,shoppingForm,newTask,newShopping} from "./tasks.js";
import {renderFamily,memberForm,saveMember} from "./family.js";

let state=loadState();
const today=new Date();today.setHours(0,0,0,0);
let selectedDate=new Date(today),weekStart=mondayOf(today),activeView="calendar",editingEventId=null,editingMemberId=null;
const $=s=>document.querySelector(s);
const toast=msg=>{const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);};
function persist(message="Shranjeno"){saveState(state);renderAll();toast(message);}
function renderAll(){renderCalendar(state,selectedDate,weekStart);renderSchool(state);renderTasks(state);renderShopping(state);renderFamily(state);}
function navigate(view){activeView=view;document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+view));document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));$("#page-title").textContent=({calendar:"Družinski koledar",school:"Šola",tasks:"Naloge",shopping:"Nakupovalni seznam",family:"Družina"})[view];$("#quick-add").hidden=view!=="calendar";}
function openModal(title,html,onSubmit){$("#modal-title").textContent=title;$("#modal-form").innerHTML=html;$("#modal-backdrop").classList.add("open");$("#modal-backdrop").setAttribute("aria-hidden","false");$("#modal-form").onsubmit=async e=>{e.preventDefault();try{await onSubmit(e.target);closeModal();persist();}catch(err){toast(err.message||"Pri shranjevanju je prišlo do napake.");}};}
function closeModal(){$("#modal-backdrop").classList.remove("open");$("#modal-backdrop").setAttribute("aria-hidden","true");$("#modal-form").onsubmit=null;}
function addOrEditEvent(existing=null,preset=null){editingEventId=existing?.id||null;openModal(existing?"Uredi aktivnost":"Nova aktivnost",eventForm(state,existing,preset),form=>{const item=newEvent(state,form,existing);if(existing)state.events=state.events.map(e=>e.id===existing.id?item:e);else state.events.push(item);selectedDate=parseDate(item.date);weekStart=mondayOf(selectedDate);});}
function addTask(){openModal("Nova naloga",taskForm(state),form=>state.tasks.push(newTask(state,form)));}
function addShopping(){openModal("Dodaj izdelek",shoppingForm(),form=>state.shopping.push(newShopping(form)));}
function addSchoolNotice(){openModal("Novo šolsko obvestilo",noticeForm(state),form=>state.notices.push(newNotice(state,form)));}
function editTimetable(index){openModal("Urnik – "+state.members[index+2]?.name,timetableForm(state,index),form=>saveTimetable(state,index,form));}
function editMember(id=null){const member=state.members.find(m=>m.id===id)||null;openModal(member?"Uredi profil":"Dodaj družinskega člana",memberForm(member),async form=>{await saveMember(state,form,member);});}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="family-hub-backup.json";a.click();URL.revokeObjectURL(url);toast("Varnostna kopija je pripravljena.");}
async function importData(file){if(!file)return;try{const obj=JSON.parse(await file.text());if(!obj.members||!obj.events||!obj.tasks)throw new Error();state={...state,...obj};persist("Podatki so uvoženi.");}catch{toast("Datoteka ni veljavna varnostna kopija Family Hub.");}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.view)navigate(b.dataset.view);
 if(b.id==="today-button"){selectedDate=new Date(today);weekStart=mondayOf(today);renderAll();}
 if(b.id==="quick-add"||b.id==="add-day-event")addOrEditEvent(null,selectedDate);
 if(b.id==="prev-week"){weekStart=addDays(weekStart,-7);renderAll();}
 if(b.id==="next-week"){weekStart=addDays(weekStart,7);renderAll();}
 if(b.dataset.selectDate){selectedDate=parseDate(b.dataset.selectDate);renderAll();}
 if(b.dataset.editEvent){const event=state.events.find(x=>x.id===b.dataset.editEvent);if(event)addOrEditEvent(event);}
 if(b.dataset.deleteEvent){state.events=state.events.filter(x=>x.id!==b.dataset.deleteEvent);persist("Aktivnost izbrisana.");}
 if(b.id==="add-task")addTask();if(b.id==="add-shopping")addShopping();if(b.id==="add-notice")addSchoolNotice();if(b.dataset.editTimetable!==undefined)editTimetable(Number(b.dataset.editTimetable));
 if(b.dataset.deleteNotice){state.notices=state.notices.filter(x=>x.id!==b.dataset.deleteNotice);persist("Obvestilo izbrisano.");}
 if(b.dataset.deleteTask){state.tasks=state.tasks.filter(x=>x.id!==b.dataset.deleteTask);persist("Naloga izbrisana.");}
 if(b.dataset.deleteShopping){state.shopping=state.shopping.filter(x=>x.id!==b.dataset.deleteShopping);persist("Izdelek odstranjen.");}
 if(b.id==="add-member")editMember();if(b.dataset.editMember)editMember(b.dataset.editMember);
 if(b.dataset.closeModal!==undefined||b.id==="close-modal")closeModal();
 if(b.id==="export-data")exportData();
});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.toggleTask){const x=state.tasks.find(a=>a.id===t.dataset.toggleTask);if(x){x.done=t.checked;persist();}}if(t.dataset.toggleShopping){const x=state.shopping.find(a=>a.id===t.dataset.toggleShopping);if(x){x.done=t.checked;persist();}}if(t.id==="import-data")importData(t.files[0]);});
$("#modal-backdrop").addEventListener("click",e=>{if(e.target.id==="modal-backdrop")closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("#today-button").addEventListener("click",()=>{selectedDate=new Date(today);weekStart=mondayOf(today);renderAll();});
$("#quick-add").addEventListener("click",()=>addOrEditEvent(null,selectedDate));
$("#add-day-event").addEventListener("click",()=>addOrEditEvent(null,selectedDate));
$("#prev-week").addEventListener("click",()=>{weekStart=addDays(weekStart,-7);renderAll();});
$("#next-week").addEventListener("click",()=>{weekStart=addDays(weekStart,7);renderAll();});
$("#add-task").addEventListener("click",addTask);$("#add-shopping").addEventListener("click",addShopping);$("#add-notice").addEventListener("click",addSchoolNotice);$("#add-member").addEventListener("click",()=>editMember());
$("#export-data").addEventListener("click",exportData);$("#import-data").addEventListener("change",e=>importData(e.target.files[0]));
renderAll();navigate("calendar");
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
