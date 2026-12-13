export const COLORS = ["#4778f5","#e58b56","#36a58b","#9772d5","#4c9fd6"];
export const DAYS = ["Nedelja","Ponedeljek","Torek","Sreda","Četrtek","Petek","Sobota"];
export const SHORT_DAYS = ["Pon","Tor","Sre","Čet","Pet","Sob","Ned"];
const KEY = "family-hub-v2";
const today = new Date(); today.setHours(0,0,0,0);
export const iso = d => { const x = new Date(d.getTime()-d.getTimezoneOffset()*60000); return x.toISOString().slice(0,10); };
export const parseDate = s => new Date(s+"T00:00:00");
export const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
export const mondayOf = d => { const x=new Date(d); x.setDate(x.getDate()-((x.getDay()+6)%7)); x.setHours(0,0,0,0); return x; };
export const dateLabel = d => d.toLocaleDateString("sl-SI",{day:"numeric",month:"long"});
export const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random()));
export function defaults(){return {members:[{id:"m1",name:"Odrasli 1",role:"Odrasli",color:COLORS[0],photo:""},{id:"m2",name:"Odrasli 2",role:"Odrasli",color:COLORS[1],photo:""},{id:"m5",name:"Odrasli 3",role:"Odrasli",color:COLORS[4],photo:""},{id:"m3",name:"Otrok 1",role:"Otrok",color:COLORS[2],photo:""},{id:"m4",name:"Otrok 2",role:"Otrok",color:COLORS[3],photo:""}],events:[],tasks:[],shopping:[],notices:[],timetables:[{},{}]};}
export function loadState(){
  const base=defaults();
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||"null");
    const state=saved&&typeof saved==="object"?{...base,...saved}:base;
    state.members=Array.isArray(state.members)?state.members:base.members;
    // Keep existing profile names/photos, while ensuring the requested 3 adults + 2 children.
    let adults=state.members.filter(m=>m.role==="Odrasli");
    let children=state.members.filter(m=>m.role==="Otrok");
    while(adults.length<3){const n=adults.length+1;const m={id:`adult-${n}`,name:`Odrasli ${n}`,role:"Odrasli",color:COLORS[(n-1)%COLORS.length],photo:""};state.members.push(m);adults.push(m);}
    while(children.length<2){const n=children.length+1;const m={id:`child-${n}`,name:`Otrok ${n}`,role:"Otrok",color:COLORS[(n+1)%COLORS.length],photo:""};state.members.push(m);children.push(m);}
    state.events=Array.isArray(state.events)?state.events:[];
    state.tasks=Array.isArray(state.tasks)?state.tasks:[];
    state.shopping=Array.isArray(state.shopping)?state.shopping:[];
    state.notices=Array.isArray(state.notices)?state.notices:[];
    // Accept both the current two-element array and older object-shaped timetable data.
    const raw=state.timetables;
    if(Array.isArray(raw)) state.timetables=[raw[0]&&typeof raw[0]==="object"?raw[0]:{},raw[1]&&typeof raw[1]==="object"?raw[1]:{}];
    else if(raw&&typeof raw==="object") state.timetables=children.slice(0,2).map((m,i)=>raw[i]||raw[m.id]||raw[`child${i+1}`]||{});
    else state.timetables=[{},{}];
    return state;
  } catch { return base; }
}
export function saveState(state){localStorage.setItem(KEY,JSON.stringify(state));}
