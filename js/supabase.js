// Varna povezava z družinskim Supabase Edge Function posrednikom.
const ENDPOINT = "https://koiccqkxossiueqgwaiu.supabase.co/functions/v1/family-sync";
const PUBLISHABLE_KEY = "sb_publishable_zaR9wY0ya2Q7_2AGCe98og_-mIiItXs";
const TOKEN_KEY = "family-hub-device-token-v1";
let inFlight = false;
async function call(action, payload = {}, token = localStorage.getItem(TOKEN_KEY)) {
  const headers = {"Content-Type":"application/json", "apikey":PUBLISHABLE_KEY};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(ENDPOINT, {method:"POST", headers, body:JSON.stringify({action,...payload})});
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Napaka povezave (${response.status}).`);
  return result;
}
export function isDeviceActivated(){ return Boolean(localStorage.getItem(TOKEN_KEY)); }
export async function activateDevice(code, deviceName){
  const result = await call("activate", {code,deviceName}, null);
  if (!result.token) throw new Error("Strežnik ni vrnil aktivacijskega žetona.");
  localStorage.setItem(TOKEN_KEY,result.token);
}
export async function pullRemote(){ if(!isDeviceActivated()) return null; return await call("get"); }
export async function pushRemote(state){
  if(!isDeviceActivated()) return null;
  if(inFlight) return null;
  inFlight=true;
  try { return await call("save",{data:state}); } finally { inFlight=false; }
}
