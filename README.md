# Družina Borovnica v2

Večdatotečna začetna različica družinskega organizatorja.

## Datoteke
- `index.html` – struktura aplikacije
- `style.css` – dizajn in mobilni prikaz
- `js/app.js` – povezovanje modulov in dogodki
- `js/store.js` – lokalni podatki in datum
- `js/calendar.js` – dnevni/tedenski koledar
- `js/school.js` – urnika in šolska obvestila
- `js/tasks.js` – naloge in nakupi
- `js/family.js` – družinski člani in fotografije
- `js/supabase.js` – pripravljalni modul za prihodnjo sinhronizacijo
- `manifest.json`, `sw.js`, `icons/icon.svg` – PWA osnova

## Objavljanje
Naloži celotno vsebino ZIP-a v koren obstoječega GitHub repozitorija. `index.html` mora biti v korenu, skupaj z mapama `js` in `icons`. Ne naloži samo HTML datoteke.

GitHub Pages mora biti nastavljen na `main` in `/ (root)`.

## Trenutne omejitve
- Vmesnik nima prijave.
- Trenutno se podatki shranjujejo lokalno v brskalniku (localStorage). Različni telefoni še ne sinhronizirajo podatkov.
- Izvoz/uvoz JSON omogoča ročno prenašanje varnostne kopije.
- Šolska priponka v tej različici shrani samo ime datoteke, ne same vsebine.
- Oddaljena sinhronizacija bo dodana prek varnega strežniškega posrednika/Edge Function. V javno kodo ne vpisuj Supabase `service_role` ključa. Ne uporabljaj odprtih pravil baze za osebne družinske podatke.
- Fotografije se zmanjšajo in shranijo v brskalnik. Za velike zbirke fotografij je potreben oddaljen storage.

## Lokalno testiranje
ES module je treba odpreti prek spletnega strežnika (npr. GitHub Pages/Netlify), ne kot `file://` iz aplikacije Datoteke.


Posodobitev v3: svetlo moder videz, profili s fotografijami ob aktivnostih, drseči pregled danes + naslednjih 6 dni in mesečni pregled.
