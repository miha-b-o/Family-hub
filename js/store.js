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
  try {
    const saved=JSON.parse(localStorage.getItem(KEY));
    const state=saved?{...defaults(),...saved}:defaults();
    state.members=Array.isArray(state.members)?state.members:defaults().members;
    const adultCount=state.members.filter(m=>m.role==="Odrasli").length;
    if(adultCount<3) state.members.push({id:"m5",name:"Odrasli 3",role:"Odrasli",color:COLORS[4],photo:""});
    const childCount=state.members.filter(m=>m.role==="Otrok").length;
    if(childCount<2){
      for(let i=childCount;i<2;i++) state.members.push({id:`child-${i+1}`,name:`Otrok ${i+1}`,role:"Otrok",color:COLORS[(i+2)%COLORS.length],photo:""});
    }
    return state;
  } catch { return defaults(); }
}
export function saveState(state){localStorage.setItem(KEY,JSON.stringify(state));}
