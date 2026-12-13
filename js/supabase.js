// Sinhronizacija prek varne Edge Function. Aktivacijska koda ostane na strežniku.
const ENDPOINT = "https://koiccqkxossiueqgwaiu.supabase.co/functions/v1/family-sync";
const PUBLISHABLE_KEY = "sb_publishable_zaR9wY0ya2Q7_2AGCe98og_-mIiItXs";
const TOKEN_KEY = "family-hub-device-token-v1";
let busy = false;

async function call(action, payload = {}, token = localStorage.getItem(TOKEN_KEY)) {
  const headers = {
    "Content-Type": "application/json",
    "apikey": PUBLISHABLE_KEY
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ action, ...payload })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Napaka povezave (${response.status}).`);
  return result;
}

export function isDeviceActivated() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

export async function activateDevice(code, deviceName) {
  const result = await call("activate", { code, deviceName }, null);
  if (!result.token) throw new Error("Strežnik ni vrnil aktivacijskega žetona.");
  localStorage.setItem(TOKEN_KEY, result.token);
  return true;
}

export async function syncNow({ getLocalState, setRemoteState, saveLocalState, onStatus }) {
  if (busy) return;
  if (!isDeviceActivated()) throw new Error("Ta naprava še ni aktivirana.");
  busy = true;
  try {
    onStatus?.("Sinhroniziram …");
    const remote = await call("get");
    if (remote.data) {
      setRemoteState(remote.data);
      saveLocalState(remote.data);
      onStatus?.("Sinhronizirano · " + new Date(remote.updatedAt).toLocaleString("sl-SI"));
    } else {
      await call("save", { data: getLocalState() });
      onStatus?.("Podatki so prvič shranjeni v oblaku.");
    }
  } catch (error) {
    onStatus?.("Napaka: " + error.message);
    throw error;
  } finally {
    busy = false;
  }
}

export async function saveRemoteState(state, onStatus) {
  if (!isDeviceActivated()) return;
  try {
    await call("save", { data: state });
    onStatus?.("Sinhronizirano.");
  } catch (error) {
    onStatus?.("Lokalno shranjeno · sinhronizacija ni uspela: " + error.message);
  }
}
