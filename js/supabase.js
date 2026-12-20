/*
 * Sinhronizacija je pripravljena kot ločen modul, vendar ni aktivirana.
 * Ne vpisuj Supabase service_role ključa v javne datoteke.
 * Za delovanje brez prijave na uporabniški strani je priporočljiv Supabase
 * Edge Function posrednik s skrivnostjo na strežniku. To nastavitev dodamo
 * v naslednji fazi, ko potrdiš način dostopa.
 */
export const syncConfig = { enabled:false, endpoint:"" };
export async function syncStatus(){return {enabled:syncConfig.enabled,message:"Lokalno shranjevanje je aktivno; oddaljena sinhronizacija še ni nastavljena."};}
